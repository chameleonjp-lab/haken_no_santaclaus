"""Check the serialized GLB against the approved geometry and the closed anatomical shells."""
import hashlib
import json
import struct
import sys
from pathlib import Path
import numpy as np
from build import HERE, OUTPUT, glb_point

PARTS = {
    'Pelvis':'Body', 'SpineRear':'Body','SpineMid':'Body','Chest':'Body',
    'NeckBase':'Ruff','NeckMid':'Ruff','Head':'Head','TailBase':'Tail','TailTip':'Tail',
}
for side in 'LR':
    PARTS['Ear'+side] = 'Ear'+side
    for limb,chain in [('Fore',['Scapula','Shoulder','Elbow','Carpus','Fetlock','Hoof']),
                       ('Hind',['Hip','Stifle','Hock','Fetlock','Hoof'])]:
        for name in chain:
            PARTS[limb+name+side] = limb+side


def ray_votes(origin, triangles):
    e1 = triangles[:,1]-triangles[:,0]
    e2 = triangles[:,2]-triangles[:,0]
    start = origin-triangles[:,0]
    q = np.cross(start,e1)
    count = 0
    for d in [[1,.012,.031],[-1,.007,.018],[.005,1,.028],[.004,-1,.014],[.013,.008,1],[.009,.004,-1]]:
        vec = np.cross(d,e2)
        det = np.einsum('ij,ij->i',e1,vec)
        good = np.abs(det)>1e-13
        denom = np.where(good,det,1.)
        u = np.einsum('ij,ij->i',start,vec)/denom
        v = (q@d)/denom
        t = np.einsum('ij,ij->i',e2,q)/denom
        hits = np.sort(t[good & (u>=0) & (v>=0) & (u+v<=1) & (t>1e-8)])
        crossings = 0 if not len(hits) else 1+np.count_nonzero(np.diff(hits)>1e-7)
        count += crossings%2
    return int(count)


def inspect():
    raw = OUTPUT.read_bytes()
    magic,version,size,jlen,tag = struct.unpack_from('<4sIII4s',raw)
    assert (magic,version,size,tag) == (b'glTF',2,len(raw),b'JSON')
    doc = json.loads(raw[20:20+jlen])
    blob = memoryview(raw)[28+jlen:]
    def read(idx):
        acc=doc['accessors'][idx]
        v=doc['bufferViews'][acc['bufferView']]
        dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[acc['componentType']]
        columns={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[acc['type']]
        return np.frombuffer(blob[v['byteOffset']:v['byteOffset']+v['byteLength']],dtype).reshape(acc['count'],columns)

    geo=np.load(HERE/'surface.npz')
    primitive=doc['meshes'][0]['primitives'][0]
    attrs=primitive['attributes']
    p=read(attrs['POSITION'])
    f=read(primitive['indices']).reshape(-1,3)
    expected=glb_point(geo['positions'],geo['positions'][:,1].min())
    assert np.array_equal(p,expected) and np.array_equal(f,geo['triangles'])
    assert np.array_equal(read(attrs['COLOR_0'])[:,:3],geo['colors'])
    assert np.array_equal(read(attrs['TEXCOORD_0']),geo['texcoords'])
    img=doc['bufferViews'][doc['images'][0]['bufferView']]
    assert blob[img['byteOffset']:img['byteOffset']+img['byteLength']].tobytes()==(HERE/'coat.jpg').read_bytes()
    si=read(attrs['JOINTS_0']);sw=read(attrs['WEIGHTS_0'])
    skin=doc['skins'][0];nodes=doc['nodes'];joints=skin['joints']
    assert np.isfinite(sw).all() and sw.min()>=0 and si.max()<len(joints)
    assert np.max(np.abs(sw.sum(1)-1))<1e-6
    parent={ch:i for i,n in enumerate(nodes) for ch in n.get('children',[])}
    def global_position(i):
        pos=np.zeros(3)
        while i in parent:
            pos+=nodes[i].get('translation',[0,0,0])
            i=parent[i]
        return pos
    assert set(PARTS)=={nodes[i]['name'] for i in joints}
    inverses=read(skin['inverseBindMatrices']).reshape(-1,4,4)
    report=[]
    for j,node in enumerate(joints):
        name=nodes[node]['name'];part=PARTS[name];point=global_position(node)
        assert np.max(np.abs(point+inverses[j,3,:3]))<1e-6
        triangles=p[f[geo['parts'][f[:,0]]==geo['names'].tolist().index(part)]].astype(float)
        votes=ray_votes(point,triangles)
        assigned=int(((si==j)&(sw>0)).any(1).sum())
        if votes!=6 or assigned==0:raise ValueError((name,part,votes,assigned,point))
        report.append(dict(joint=name,part=part,insideDirections=votes,influencedVertices=assigned))
    head=joints.index(next(i for i in joints if nodes[i]['name']=='Head'))
    for side in 'LR':
        mask=geo['parts']==geo['names'].tolist().index('Antler'+side+'0')
        assert np.all((sw*(si==head))[mask].sum(1)==1)
    return dict(vertices=len(p),triangles=len(f),jointCount=len(joints),byteSize=len(raw),
                sha256=hashlib.sha256(raw).hexdigest(),serializedSurfaceMatches=True,joints=report)


if __name__=='__main__':
    result=inspect()
    if len(sys.argv)>1: Path(sys.argv[1]).write_text(json.dumps(result,indent=2)+'\n')
    print(result['jointCount'],'joint centres inside their intended parts from all six tested directions')
