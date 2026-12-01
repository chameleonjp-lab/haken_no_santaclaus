"""Export the approved reference mesh as a self-contained, +Z-forward GLB. Requires NumPy."""
import json
import struct
from pathlib import Path
import numpy as np
from rig import UNIT, build_rig

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parents[2] / 'public/models/reindeer-teal-harness.glb'


def glb_point(points, floor):
    q = np.asarray(points)[..., [2, 1, 0]].copy()
    q[..., 1] -= floor
    q[..., 2] *= -1
    return q


def export():
    geo = np.load(HERE / 'surface.npz')
    bones, owners, joint_indices, weights = build_rig(geo)
    source = geo['positions']
    floor = float(source[:, 1].min())
    positions = glb_point(source, floor)
    triangles = geo['triangles']
    tri = positions[triangles].astype(float)
    face_normals = np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0])
    normals = np.zeros_like(positions, dtype=float)
    for i in range(3):
        np.add.at(normals, triangles[:, i], face_normals)
    lengths = np.linalg.norm(normals, axis=1)
    normals[lengths == 0] = [0, 1, 0]
    normals /= np.linalg.norm(normals, axis=1)[:, None]
    buffer = bytearray()
    views, accessors = [], []

    def view(data, target=None):
        buffer.extend(bytes((-len(buffer)) % 4))
        item = dict(buffer=0, byteOffset=len(buffer), byteLength=len(data))
        if target:
            item['target'] = target
        views.append(item)
        buffer.extend(data)
        return len(views)-1

    def accessor(array, form, target=None, normalized=False, bounds=False):
        a = np.ascontiguousarray(array)
        types = {'f':5126,'B':5121,'H':5123,'I':5125}
        acc = dict(bufferView=view(a.tobytes(),target), componentType=types[a.dtype.char],
                   count=len(a), type=form)
        if normalized:
            acc['normalized'] = True
        if bounds:
            flat = a.reshape(len(a),-1)
            acc.update(min=flat.min(axis=0).tolist(),max=flat.max(axis=0).tolist())
        accessors.append(acc)
        return len(accessors)-1

    # RGBA keeps byte vertex attributes aligned to four bytes per vertex.
    colors = np.column_stack([geo['colors'], np.full(len(positions),255,dtype=np.uint8)])
    attrs = {
        'POSITION':accessor(positions,'VEC3',34962,bounds=True),
        'NORMAL':accessor(normals.astype('<f4'),'VEC3',34962),
        'TEXCOORD_0':accessor(geo['texcoords'],'VEC2',34962,normalized=True),
        'COLOR_0':accessor(colors,'VEC4',34962,normalized=True),
        'JOINTS_0':accessor(joint_indices,'VEC4',34962),
        'WEIGHTS_0':accessor(weights,'VEC4',34962),
    }
    primitive = dict(attributes=attrs,indices=accessor(triangles.ravel(),'SCALAR',34963),material=0)
    names = [bone[0] for bone in bones]
    centres = glb_point(np.array([bone[2] for bone in bones])*UNIT, floor)
    nodes = [dict(name='HarnessedReindeer', mesh=0, skin=0, children=[1], extras={'sourceFloorM':floor})]
    for i,(name,parent,_) in enumerate(bones):
        t = centres[i].copy()
        if parent is not None:
            pid = names.index(parent)
            t -= centres[pid]
            nodes[pid+1].setdefault('children',[]).append(i+1)
        nodes.append(dict(name=name,translation=t.tolist(),extras={'sourcePart':owners[name]}))
    inv = np.repeat(np.eye(4)[None], len(bones), axis=0)
    inv[:,3,:3] = -centres  # glTF matrix storage is column-major.
    skin = dict(name='ReindeerArmature',joints=list(range(1,len(nodes))),skeleton=1,
                inverseBindMatrices=accessor(inv.reshape(-1,16).astype('<f4'),'MAT4'))
    times = np.linspace(0,.8,25,dtype='<f4')
    clock = accessor(times,'SCALAR',bounds=True)
    channels, samplers = [], []
    phase = np.linspace(0,2*np.pi,len(times))

    def rotate(name, axis, radians):
        angle = np.asarray(radians).copy()
        angle[-1] = angle[0]
        q = np.zeros((len(times),4),dtype='<f4')
        q[:,axis] = np.sin(angle/2)
        q[:,3] = np.cos(angle/2)
        channels.append(dict(sampler=len(samplers),target=dict(node=names.index(name)+1,path='rotation')))
        samplers.append(dict(input=clock,output=accessor(q,'VEC4'),interpolation='LINEAR'))

    for side, flip in [('L',0),('R',np.pi)]:
        for limb, offset, chain in [
            ('Fore',0,[('Scapula',-.06),('Shoulder',-.29),('Elbow',.21),('Carpus',.26),('Fetlock',-.12),('Hoof',-.07)]),
            ('Hind',np.pi,[('Hip',-.34),('Stifle',.35),('Hock',-.29),('Fetlock',.12),('Hoof',-.05)]),
        ]:
            stride = np.sin(phase+flip+offset)
            lifted = np.maximum(0,np.cos(phase+flip+offset))
            for j,(joint,amplitude) in enumerate(chain):
                wave = stride if j < (2 if limb=='Fore' else 1) else lifted
                rotate(limb+joint+side,0,amplitude*wave)
    rotate('NeckBase',0,.024*np.sin(2*phase))
    rotate('Head',0,-.025*np.sin(2*phase+.2))
    rotate('TailBase',2,.065*np.sin(phase))
    image_view = view((HERE/'coat.jpg').read_bytes())
    g = dict(asset={'version':'2.0','generator':'Haken no Santaclaus / teal harness reindeer'},
             extensionsUsed=['KHR_materials_unlit'],scene=0,scenes=[{'nodes':[0]}],nodes=nodes,
             meshes=[{'name':'TealHarnessReindeer','primitives':[primitive]}],skins=[skin],
             animations=[dict(name='Trot',channels=channels,samplers=samplers)],
             images=[dict(bufferView=image_view,mimeType='image/jpeg')],textures=[dict(source=0)],
             materials=[dict(name='ApprovedCoat',doubleSided=True,extensions={'KHR_materials_unlit':{}},
                         pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=1))],
             accessors=accessors,bufferViews=views,buffers=[dict(byteLength=len(buffer))])
    js = json.dumps(g, separators=(',',':'),allow_nan=False).encode('utf-8')
    js += b' '*((-len(js))%4)
    buffer.extend(bytes((-len(buffer))%4))
    binary = struct.pack('<4sII',b'glTF',2,28+len(js)+len(buffer))
    binary += struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buffer),b'BIN\0')+buffer
    OUTPUT.write_bytes(binary)
    print(f'{len(positions)} vertices; {len(triangles)} triangles; {len(bones)} joints; {len(binary)} bytes')


if __name__ == '__main__':
    export()
