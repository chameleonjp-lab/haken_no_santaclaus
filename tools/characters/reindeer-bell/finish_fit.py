"""Small, continuous 3-D corrections shared by adjacent parts, after assembling the tack."""
import numpy as np
from scipy import sparse,ndimage as nd
from scipy.sparse.linalg import lsqr
from scipy.spatial import cKDTree
from common import *
from fit import Grid,edge,xy
def run():
    root=WORK/'model';p=np.fromfile(root/'position.bin','<f4').reshape(-1,3)/.005
    base=p.copy();f=np.fromfile(root/'index.bin','<u4').reshape(-1,3).astype(np.int32)
    c=np.array(json.loads((root/'cameras.json').read_text()));masks=source()[1]
    t=[]
    for mask in masks:
        e=xy(edge(mask));sm=nd.gaussian_filter(mask.astype(float),1.4);y,x=np.gradient(sm);l=np.hypot(x,y)+1e-7
        t.append((e,cKDTree(e),np.dstack((x/l,y/l))))
    shape=[dict(name='Shared',begin=0,end=len(p))]
    for spacing,limit in [(23,5.0),(12,3.3),(7,2.15)]:
        initial=p.copy();grid=Grid(p,shape,spacing);cur=np.zeros((grid.size,3))
        rg=sparse.vstack([sparse.eye(grid.size)*.29,grid.d1*1.35,grid.d2*2.15])
        regular=sparse.block_diag([rg]*3)
        for it in range(7):
            eq=[];rhs=[]
            for v,cam in enumerate(c):
                pr=project(p,cam);_,tri,bc=render(pr,f);observed=xy(edge(tri>=0));ref,tree,n=t[v]
                _,j=tree.query(observed);_,k=cKDTree(observed).query(ref)
                a=np.vstack((observed,observed[k]));b=np.vstack((ref[j],ref))
                n2=n[b[:,1],b[:,0]];delta=b-a
                w=1/np.sqrt(1+(np.linalg.norm(delta,axis=1)/5)**2)
                v3=n2@matrix(cam)[:2];x,y=a.T;ids=f[tri[y,x]]
                inter=sparse.csr_matrix((bc[y,x].ravel(),(np.arange(len(x)).repeat(3),ids.ravel())),shape=(len(x),len(p)))
                B=inter@grid.B;eq.append(sparse.hstack([B.multiply((v3[:,i]*w)[:,None]) for i in range(3)]))
                rhs.append((n2*delta).sum(axis=1)*w)
            eq.append(regular);rhs.append(-regular@cur.T.ravel())
            A=sparse.vstack(eq,format='csr');d=lsqr(A,np.concatenate(rhs),atol=.001,btol=.001,iter_lim=90)[0].reshape(3,-1).T
            cur=np.clip(cur+.68*d,-limit,limit);p=initial+grid.B@cur
    # Displacement is limited in world space. Preserve artistic normals on the
    # untouched mesh, transforming them with the locally fitted surface.
    normals=np.fromfile(root/'normal.bin','<f4').reshape(-1,3)
    def surface(q):
        a,b,c=q[f].transpose(1,0,2);cross=np.cross(b-a,c-a);nn=np.zeros_like(q)
        for j in range(3):np.add.at(nn,f[:,j],cross)
        return nn/np.maximum(1e-8,np.linalg.norm(nn,axis=1)[:,None])
    n0=surface(base);n1=surface(p);sign=np.sign((normals*n0).sum(axis=1))[:,None]
    new=normals+(n1-n0)*sign;new/=np.maximum(1e-8,np.linalg.norm(new,axis=1)[:,None])
    (p*.005).astype('<f4').tofile(root/'position.bin');new.astype('<f4').tofile(root/'normal.bin')
    print('Final shared surface fit');preview_coverage(p,f,c,WORK/'final-fit.jpg')
if __name__=='__main__':run()
