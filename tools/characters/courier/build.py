"""Build the playable, skinned GLB from the approved delivery-santa-v2-source.zip."""
import argparse
import json
from pathlib import Path
import struct
from zipfile import ZipFile

import numpy as np


def make_courier(source, target):
    with ZipFile(source) as archive:
        parts = json.loads(archive.read('work/output/courier.json'))
        raw = archive.read('work/output/courier.bin')
        image = archive.read('work/output/courier-atlas.jpg')

    # The terminal stays rigid in the left hand. Leg pivots are in metres,
    # measured on the approved standing mesh, facing +Z.
    joints = [('Pelvis', None, [0, .84, 0]), ('Chest', 'Pelvis', [0, 1.25, 0]),
              ('Head', 'Chest', [0, 1.49, 0])]
    for side, sign in [('L', 1), ('R', -1)]:
        joints.extend([
            ('Thigh_'+side, 'Pelvis', [sign*.10, .83, 0]),
            ('Shin_'+side, 'Thigh_'+side, [sign*.125, .50, .015]),
            ('UpperArm_'+side, 'Chest', [sign*.155, 1.36, -.015]),
            ('Forearm_'+side, 'UpperArm_'+side, [sign*.225, 1.055 if sign == 1 else 1.10, -.015]),
        ])
    names = [j[0] for j in joints]
    points = np.asarray([j[2] for j in joints], dtype='<f4')
    nodes = []
    for i, (name, parent, _) in enumerate(joints):
        parent_index = names.index(parent) if parent else None
        pos = points[i] - (points[parent_index] if parent else 0)
        nodes.append(dict(name=name, translation=pos.tolist()))
        if parent_index is not None:
            nodes[parent_index].setdefault('children', []).append(i)

    verts, norms, texcoords, indices, bone_ids, weights = [], [], [], [], [], []
    offset = 0
    for part in parts:
        def read(key, dtype, width):
            start, length = part[key]
            return np.frombuffer(raw, dtype=dtype, offset=start, count=length).copy().reshape(-1, width)
        p = read('position', '<f4', 3)
        uv = read('uv', '<f4', 2)
        uv[:, 1] = 1 - uv[:, 1]
        tri = read('index', '<u4', 3)
        norm = np.zeros_like(p)
        a, b, c = p[tri].transpose(1, 0, 2)
        face = np.cross(b-a, c-a)
        for col in tri.T:
            np.add.at(norm, col, face)
        norm /= np.maximum(np.linalg.norm(norm, axis=1, keepdims=True), 1e-12)
        group, y = part['group'], p[:, 1]
        side = '_L' if part['name'].startswith('Left') else '_R'
        first = second = 'Pelvis'
        blend = np.zeros(len(p))
        if group == 'head':
            first = second = 'Head'
        elif group == 'coat':
            second = 'Chest'
            blend = np.clip((y-1.0)/.21, 0, 1)
        elif group in ('trousers', 'boots'):
            first, second = 'Thigh'+side, 'Shin'+side
            blend = np.clip((.56-y)/.12, 0, 1)
        elif group.startswith('arm'):
            first, second = 'UpperArm'+side, 'Forearm'+side
            blend = (np.clip((1.16-y)/.12, 0, 1) if 'forearm' not in part['name']
                     else np.ones(len(p)))
        elif group.startswith('glove') or group == 'terminal':
            first = second = 'Forearm'+('_L' if group in ('glove_L', 'terminal') else '_R')
        ids = np.zeros((len(p), 4), dtype='u1')
        ids[:, :2] = [names.index(first), names.index(second)]
        influence = np.zeros((len(p), 4), dtype='<f4')
        influence[:, 0], influence[:, 1] = 1-blend, blend
        verts.append(p); norms.append(norm); texcoords.append(uv)
        indices.append(tri+offset); bone_ids.append(ids); weights.append(influence)
        offset += len(p)

    buf, views, accessors = bytearray(), [], []
    def view(data):
        buf.extend(bytes(-len(buf) % 4))
        views.append(dict(buffer=0, byteOffset=len(buf), byteLength=len(data)))
        buf.extend(data)
        return len(views)-1

    def attribute(data, gl_type, shape, bounds=False):
        accessor = dict(bufferView=view(data.tobytes()), componentType=gl_type,
                        count=len(data), type=shape)
        if bounds:
            accessor.update(min=data.min(axis=0).tolist(), max=data.max(axis=0).tolist())
        accessors.append(accessor)
        return len(accessors)-1

    attrs = {
        'POSITION': attribute(np.concatenate(verts), 5126, 'VEC3', True),
        'NORMAL': attribute(np.concatenate(norms), 5126, 'VEC3'),
        'TEXCOORD_0': attribute(np.concatenate(texcoords), 5126, 'VEC2'),
        'JOINTS_0': attribute(np.concatenate(bone_ids), 5121, 'VEC4'),
        'WEIGHTS_0': attribute(np.concatenate(weights), 5126, 'VEC4'),
    }
    index = attribute(np.concatenate(indices).ravel().astype('<u2' if offset <= 65535 else '<u4'),
                      5123 if offset <= 65535 else 5125, 'SCALAR')
    inverse = np.tile(np.eye(4, dtype='<f4'), (len(joints), 1, 1))
    inverse[:, 3, :3] = -points  # Column-major inverse bind matrices.
    skin = dict(inverseBindMatrices=attribute(inverse, 5126, 'MAT4'),
                skeleton=0, joints=list(range(len(joints))))
    mesh_node = len(nodes)
    nodes.append(dict(name='CourierBody', mesh=0, skin=0))
    nodes.append(dict(name='DeliveryCourier', children=[0, mesh_node]))
    doc = dict(asset=dict(version='2.0', generator='Delivery Santa v2 game rig'),
               scene=0, scenes=[dict(nodes=[len(nodes)-1])], nodes=nodes,
               meshes=[dict(primitives=[dict(attributes=attrs, indices=index, material=0)])],
               skins=[skin], images=[dict(bufferView=view(image), mimeType='image/jpeg')],
               textures=[dict(source=0)], materials=[dict(pbrMetallicRoughness=dict(
                   baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=1))],
               buffers=[dict(byteLength=len(buf))], bufferViews=views, accessors=accessors)
    header = json.dumps(doc, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    buf.extend(bytes(-len(buf) % 4))
    target.write_bytes(struct.pack('<4sII', b'glTF', 2, 28+len(header)+len(buf)) +
                       struct.pack('<I4s', len(header), b'JSON') + header +
                       struct.pack('<I4s', len(buf), b'BIN\0') + buf)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source', type=Path)
    cli.add_argument('target', type=Path)
    args = cli.parse_args()
    make_courier(args.source, args.target)
