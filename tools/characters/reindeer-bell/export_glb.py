"""Build a self-contained glTF 2.0 binary from the reviewed Three.js geometry."""
import argparse
import json
from pathlib import Path
import struct
import numpy as np
from rig import skeleton, skin
from gait import walk


def export(model, output):
    def read(name, dtype, columns):
        return np.fromfile(model / (name + '.bin'), dtype).reshape(-1, columns)

    points = read('position', '<f4', 3)
    faces = read('index', '<u4', 3)
    parts = json.loads((model / 'parts.json').read_text())
    joints = skeleton(points.astype(float), faces, parts)
    ids, weights = skin(points, parts, joints)
    times, tracks = walk(joints, points, parts)
    by_name = {joint.name: i for i, joint in enumerate(joints)}
    binary = bytearray()
    doc = dict(asset=dict(version='2.0', generator='Reindeer bell harness exporter'),
               scene=0, scenes=[dict(nodes=[0, 1])], bufferViews=[], accessors=[])

    def view(data, target=None):
        binary.extend(bytes(-len(binary) % 4))
        item = dict(buffer=0, byteOffset=len(binary), byteLength=len(data))
        if target is not None:
            item['target'] = target
        binary.extend(data)
        doc['bufferViews'].append(item)
        return len(doc['bufferViews']) - 1

    def accessor(values, kind, component=5126, target=None, bounds=False):
        data = np.asarray(values, dtype={5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[component])
        item = dict(bufferView=view(data.tobytes(), target), type=kind,
                    componentType=component, count=len(data))
        if bounds:
            item.update(min=data.reshape(len(data), -1).min(axis=0).tolist(),
                        max=data.reshape(len(data), -1).max(axis=0).tolist())
        doc['accessors'].append(item)
        return len(doc['accessors']) - 1

    uv = read('uv', '<f4', 2)
    uv[:, 1] = 1 - uv[:, 1]  # glTF image coordinates start at the top left.
    attributes = dict(POSITION=accessor(points, 'VEC3', target=34962, bounds=True),
                      NORMAL=accessor(read('normal', '<f4', 3), 'VEC3', target=34962),
                      TEXCOORD_0=accessor(uv, 'VEC2', target=34962),
                      JOINTS_0=accessor(ids, 'VEC4', 5121, 34962),
                      WEIGHTS_0=accessor(weights, 'VEC4', target=34962))
    primitive = dict(attributes=attributes, material=0, indices=accessor(
        faces.ravel(), 'SCALAR', 5123 if faces.max() <= 65534 else 5125, 34963))
    doc['meshes'] = [dict(name='ReindeerBellHarness', primitives=[primitive], extras=dict(parts=parts))]
    doc['materials'] = [dict(name='CoatAndHarness', doubleSided=True,
                             pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),
                                                       metallicFactor=0, roughnessFactor=.95))]
    doc['textures'] = [dict(source=0, sampler=0)]
    doc['samplers'] = [dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)]
    doc['images'] = [dict(mimeType='image/jpeg', bufferView=view((model / 'coat.jpg').read_bytes()))]
    nodes = [dict(name='ReindeerBellMesh', mesh=0, skin=0)]
    inverse = np.tile(np.eye(4), (len(joints), 1, 1))
    for i, joint in enumerate(joints):
        local = joint.point.copy()
        if joint.parent is not None:
            parent = by_name[joint.parent]
            local -= joints[parent].point
            nodes[parent + 1].setdefault('children', []).append(i + 1)
        nodes.append(dict(name=joint.name, translation=local.tolist(),
                          extras=dict(expectedPart=joint.part)))
        inverse[i, 3, :3] = -joint.point  # glTF matrices use column-major order.
    doc['nodes'] = nodes
    doc['skins'] = [dict(name='ReindeerSkeleton', skeleton=1, joints=list(range(1, len(nodes))),
                         inverseBindMatrices=accessor(inverse, 'MAT4'))]
    time = accessor(times, 'SCALAR', bounds=True)
    samplers, channels = [], []
    for (name, path), values in tracks.items():
        channels.append(dict(sampler=len(samplers), target=dict(node=1 + by_name[name], path=path)))
        samplers.append(dict(input=time, output=accessor(values, 'VEC4' if path == 'rotation' else 'VEC3'),
                             interpolation='LINEAR'))
    doc['animations'] = [dict(name='Walk', channels=channels, samplers=samplers)]
    doc['buffers'] = [dict(byteLength=len(binary))]
    metadata = json.dumps(doc, separators=(',', ':'), allow_nan=False).encode()
    metadata += b' ' * (-len(metadata) % 4)
    binary.extend(bytes(-len(binary) % 4))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(metadata) + len(binary))
                       + struct.pack('<I4s', len(metadata), b'JSON') + metadata
                       + struct.pack('<I4s', len(binary), b'BIN\0') + binary)
    print(f'{len(points)} vertices, {len(faces)} triangles, {len(joints)} bones, {output.stat().st_size} bytes')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('model', type=Path)
    cli.add_argument('output', type=Path)
    args = cli.parse_args()
    export(args.model, args.output)
