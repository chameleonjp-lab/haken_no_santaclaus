"""Validate the delivery mesh and distinguish visible part masks from crop scores."""
import csv,json,hashlib
from PIL import Image
import numpy as np
from common import *
from parts import trace_masks
from compare import VIEWS
def validate():
    root=WORK/'model';tags=json.loads((root/'parts.json').read_text())
    P=np.fromfile(root/'position.bin','<f4').reshape(-1,3);F=np.fromfile(root/'index.bin','<u4').reshape(-1,3)
    N=np.fromfile(root/'normal.bin','<f4').reshape(-1,3);U=np.fromfile(root/'uv.bin','<f4').reshape(-1,2)
    assert np.isfinite(P).all() and np.isfinite(N).all() and np.isfinite(U).all() and F.max()<len(P)
    assert np.array_equal(np.unique(F),np.arange(len(P))) and len(N)==len(P)==len(U)
    assert (U>=0).all() and (U<=1).all()
    triToPart=np.zeros(len(F),int)
    for i,t in enumerate(tags):triToPart[t['first']:t['first']+t['count']]=i
    C=np.array(json.loads((root/'cameras.json').read_text()));photos,masks=source()
    trueParts={};maskRasterAgreement=[]
    for v,(c,m) in enumerate(zip(C,masks)):
        _,ids,_=render(project(P/.005,c),F);coverage=ids>=0
        actual=np.array(Image.open(WORK/f'view{v}.png'))[:,:,3]>=128
        maskRasterAgreement.append(round(100*(coverage&actual).sum()/(coverage|actual).sum(),3))
        partids=np.where(coverage,triToPart[np.maximum(ids,0)],-1)
        vals={}
        for name,target in trace_masks(v,m).items():
            ix=[i for i,t in enumerate(tags) if t['name']==name or (name=='Antlers' and t['name'].startswith('Antler'))]
            predicted=np.isin(partids,ix)
            vals[name]=round(100*(target&predicted).sum()/max(1,(target|predicted).sum()),2)
        trueParts[VIEWS[v]]=vals
    (WORK/'visible-parts.json').write_text(json.dumps(trueParts,ensure_ascii=False,indent=2))
    rows=json.loads((WORK/'measurements.json').read_text())
    with open(WORK/'measurements.csv','w',encoding='utf-8-sig',newline='') as stream:
        w=csv.writer(stream,lineterminator="\n");w.writerow(['向き','比較範囲','輪郭の重なり（%）','色の近さ（%）','明暗構造（%）'])
        for v,measures in rows.items():
            for part,a in measures.items():w.writerow([v,part,a['outline'],a['appearance'],a['structure']])
    checks=dict(vertices=len(P),triangles=len(F),namedParts=len(tags),boundsMetres=[P.min(0).tolist(),P.max(0).tolist()],nativeVsCaptureMask=maskRasterAgreement,
                singleTexture=True,referenceSHA256=hashlib.sha256((HERE/'reference.jpg').read_bytes()).hexdigest())
    # Each branch belongs to one closed antler. Confirm both the edge count
    # and graph connectivity after simplifying and fitting the final geometry.
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    closed={}
    for part in tags:
        if part['name'] not in ('AntlerL','AntlerR'):continue
        faces=F[part['first']:part['first']+part['count']].astype(int)-part['vertexStart']
        edges=np.sort(np.concatenate((faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]])),axis=1)
        unique,counts=np.unique(edges,axis=0,return_counts=True)
        graph=coo_matrix((np.ones(len(unique)),(unique[:,0],unique[:,1])),shape=(part['vertexCount'],part['vertexCount']))
        components=connected_components(graph,directed=False,return_labels=False)
        assert components==1 and np.all(counts==2)
        closed[part['name']]=dict(components=int(components),boundaryEdges=int((counts==1).sum()),nonManifoldEdges=int((counts>2).sum()))
    checks['antlerShells']=closed
    (WORK/'model-checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2));print(checks)
if __name__=='__main__':validate()
