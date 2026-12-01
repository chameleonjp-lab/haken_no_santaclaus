"""Fit one rest surface with a regularised 3-D displacement field, from all views together."""
import argparse
from itertools import product
import numpy as np
from scipy import ndimage as nd, sparse
from scipy.sparse.linalg import lsqr
from scipy.spatial import cKDTree
from common import *
from landmarks import refs
from parts import trace_masks

def group(name):
    for prefix in ['AntlerL','AntlerR','Body','Ruff','Head','Tail','EarL','EarR']:
        if name.startswith(prefix):return prefix
    return name.replace('Hoof','')

class Grid:
    def __init__(self,p,parts,step):
        self.step=step;self.nodes={}; self.rows=[]
        for pt in parts:
            self.rows.append(self.weights(p[pt['begin']:pt['end']],group(pt['name'])))
        self.size=len(self.nodes)
        rows=[];cols=[];vals=[]
        for i,(ids,w) in enumerate(self.rows):
            offset=parts[i]['begin']
            rows.extend((np.arange(len(ids))+offset).repeat(8));cols.extend(ids.ravel());vals.extend(w.ravel())
        self.B=sparse.csr_matrix((vals,(rows,cols)),shape=(len(p),self.size))
        d1=[];d2=[]
        for key,i in self.nodes.items():
            g,*a=key
            for axis in range(3):
                b=a.copy();b[axis]+=1;k=self.nodes.get((g,*b))
                if k is None:continue
                d1.append((i,k));b[axis]-=2;j=self.nodes.get((g,*b))
                if j is not None:d2.append((j,i,k))
        def penalty(items,values):
            r=np.arange(len(items)).repeat(len(values));cols=np.array(items).ravel()
            return sparse.coo_matrix((np.tile(values,len(items)),(r,cols)),shape=(len(items),self.size)).tocsr()
        self.d1=penalty(d1,[1,-1]);self.d2=penalty(d2,[1,-2,1])
    def weights(self,p,g):
        q=p/self.step;b=np.floor(q).astype(int);frac=q-b
        ids=[];ws=[]
        for off in product(range(2),repeat=3):
            ar=b+off
            unique,inverse=np.unique(ar,axis=0,return_inverse=True)
            indices=np.array([self.nodes.setdefault((g,*v),len(self.nodes)) for v in unique])
            ids.append(indices[inverse]);ws.append(np.prod(np.where(off,frac,1-frac),axis=1))
        return np.asarray(ids).T,np.asarray(ws).T

def setup_marks(parts,p):
    targets=refs(); rows=[];indices=[];views=[];pts=[]
    byname={p['name']:p for p in parts}
    for name,(x,y,z),cor in targets:
        block=byname[name];ind=np.arange(block['begin'],block['end'])
        anchor=np.array([x-1060,442-y,z])
        nearest=ind[cKDTree(p[ind]).query(anchor,k=6)[1]]
        for v,tgt in enumerate(cor):
            if tgt is None:continue
            views.append(v);rows.append(np.array(tgt)-ORIGIN[v]);indices.append(nearest);pts.append(anchor)
    return np.array(rows),np.array(indices),np.array(views),np.array(pts)

def edge(m):return m&~nd.binary_erosion(m)
def xy(m):return np.stack(np.where(m),axis=1)[:,::-1]
def fit_stage(base,p,f,parts,cams,marks,step,niter,stage):
    grid=Grid(p,parts,step);origin=p.copy();cur=np.zeros((grid.size,3))
    I=sparse.eye(grid.size,format='csr');ridge=[.10,.12,.17,.22][min(stage,3)]
    reg=sparse.vstack([I*ridge,grid.d1*.53,grid.d2*1.4]).tocsr()
    reg3=sparse.block_diag([reg]*3,format='csr')
    photos,masks=source()
    target=[]
    for mask in masks:
        xyref=xy(edge(mask))
        sm=nd.gaussian_filter(mask.astype(float),1.7)
        gy,gx=np.gradient(sm);norm=np.sqrt(gx*gx+gy*gy)+.00001
        target.append((xyref,cKDTree(xyref),np.dstack((gx/norm,gy/norm))))
    pieces=[]
    for v,mask in enumerate(masks):
        contours=[]
        for name,m in trace_masks(v,mask).items():
            fam=[part for part in parts if part['name']==name or (name=='Antlers' and part['name'].startswith('Antler'))]
            indices=np.concatenate([np.arange(part['start'],part['stop']) for part in fam]);outline=xy(edge(m))
            contours.append((name,indices,outline,cKDTree(outline)))
        pieces.append(contours)
    mt,mi,mv,ma=marks
    rr=np.arange(len(mi)).repeat(mi.shape[1]); mm=sparse.csr_matrix((np.full(mi.size,1/mi.shape[1]),(rr,mi.ravel())),shape=(len(mi),len(p)))
    MB=mm@grid.B
    for it in range(niter):
        eq=[];rhs=[];scores=[];camera_steps=[]
        for v,c in enumerate(cams):
            mat=matrix(c)[:2];pr=project(p,c);depth,ids,bar=render(pr,f)
            e=xy(edge(ids>=0));re,tree,norm=target[v]
            ds,j=tree.query(e);dst=re[j]
            ds2,j2=cKDTree(e).query(re);src2=e[j2]
            src=np.vstack((e,src2));dst=np.vstack((dst,re));ds=np.r_[ds,ds2]
            # Retain a normal equation for both sampled curves. Distant spurious
            # matches have less influence than close, corresponding contours.
            cc=norm[dst[:,1],dst[:,0]]
            weight=1/np.sqrt(1+(ds/(8 if stage==0 else 4.5))**2)
            coeff=cc@mat;delta=((dst-src)*cc).sum(axis=1)
            y,x=src.T[::-1];vid=f[ids[y,x]]
            inter=sparse.csr_matrix((bar[y,x].ravel(),(np.arange(len(vid)).repeat(3),vid.ravel())),shape=(len(vid),len(p)))
            B=inter@grid.B
            eq.append(sparse.hstack([B.multiply((coeff[:,k]*weight)[:,None]) for k in range(3)]));rhs.append(delta*weight)
            for name,indices,outline,part_tree in pieces[v]:
                _,ptr,pbar=render(pr,f[indices]);sp=xy(edge(ptr>=0))
                if len(sp)<3: continue
                _,forward=part_tree.query(sp);_,backward=cKDTree(sp).query(outline)
                ps=np.vstack([sp,sp[backward]]);pt=np.vstack([outline[forward],outline])
                px,py=ps.T;pf=f[indices[ptr[py,px]]]
                pinterp=sparse.csr_matrix((pbar[py,px].ravel(),(np.arange(len(ps)).repeat(3),pf.ravel())),shape=(len(ps),len(p)))
                pm=pinterp@grid.B;dp=pt-ps
                # Interior seams are hand traced; weight those below the outer silhouette.
                pw=.66 if name=='Antlers' else .79
                for a in range(2):
                    eq.append(sparse.hstack([pm*(val*pw) for val in mat[a]]));rhs.append(dp[:,a]*pw)
            subset=mv==v
            actual=(mm@p)[subset]+(ma-(mm@base))[subset]
            targetuv=mt[subset]-project(actual,c)[:,:2]
            mb=MB[subset];mw=(3.2 if stage==0 else .8)
            for k in range(2):
                eq.append(sparse.hstack([mb*val*mw for val in mat[k]]));rhs.append(targetuv[:,k]*mw)
            # Account for camera uncertainty without moving individual features in the image.
            coords=(inter@p)
            camera_rows=[];camera_marks=[]
            sizes=np.array([.01,.007,.004,.006,1.,1.])
            for k in range(6):
                pert=c.copy();pert[k]+=sizes[k]
                camdiff=project(coords,pert)[:,:2]-project(coords,c)[:,:2]
                camera_rows.append((camdiff*cc).sum(axis=1)*weight)
                camera_marks.append((project(actual,pert)[:,:2]-project(actual,c)[:,:2]).reshape(-1)*mw)
            camA=np.vstack([np.transpose(camera_rows),np.transpose(camera_marks),np.eye(6)*3])
            camb=np.r_[delta*weight,targetuv.ravel()*mw,np.zeros(6)]
            camera_steps.append(np.clip(np.linalg.lstsq(camA,camb,rcond=None)[0],-2,2)*sizes)
            scores.append(round(100*np.sum((ids>=0)&masks[v])/np.sum((ids>=0)|masks[v]),2))
        print(stage,it,scores,flush=True)
        eq.append(reg3);rhs.append(-reg3@cur.T.ravel())
        sys=sparse.vstack(eq,format='csr');b=np.concatenate(rhs)
        delta=lsqr(sys,b,atol=.0009,btol=.0009,iter_lim=130)[0].reshape(3,-1).T
        # Control updates stay smooth. A rejected overshoot cannot separate skin rings.
        cur+=np.clip(delta,-8,8)*.72;p=origin+grid.B@cur
        for v in (0,2,3):
            if v==3 and (WORK/'profile-camera-pair').exists():
                cams[v,4:]+=camera_steps[v][4:]*.42
            else:cams[v]+=camera_steps[v]*.48
        np.save(WORK/'cameras.npy',cams)
        np.save(WORK/'fitted.npy',p)
    return p

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--resume',action='store_true');args=ap.parse_args()
    parts,base,f,c=initial();marks=setup_marks(parts,base);p=np.load(WORK/'fitted.npy') if args.resume else base.copy()
    for st,(step,num) in enumerate([(45,7),(23,8),(12,7),(6,6)]):
        p=fit_stage(base,p,f,parts,c,marks,step,num,st)
        preview_coverage(p,f,c,WORK/('fit-stage%d.jpg'%st))
    np.save(WORK/'cameras.npy',c)
