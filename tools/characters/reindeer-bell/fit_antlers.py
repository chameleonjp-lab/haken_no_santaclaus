"""Refit branched tubes using shared branch junctions and a smooth 3-D centreline."""
from common import *
from parts import trace_masks
from antlers import KN,PATHS
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
from scipy.linalg import lstsq
from scipy import ndimage as nd
def process(parts,p,f,cams):
    horns=[k for k in parts if k['name'].startswith('Antler')]
    ia=np.concatenate([np.arange(k['begin'],k['end']) for k in horns]);lookup=np.zeros(len(p),int);lookup[ia]=np.arange(len(ia))
    faces=lookup[f[np.concatenate([np.arange(k['start'],k['stop']) for k in horns])]]
    start=p[ia].copy();keys=[(s,k) for s in ['L','R'] for k in KN];num=len(keys);weights=[];radial=[];links=[]
    for k in horns:
        side=k['name'][6];names=PATHS[k['name'][7:]]
        s=p[k['begin']:k['end']].reshape(k['nv']+1,k['nu']+1,3);cent=s[:,:-1].mean(axis=1)
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cent,axis=0),axis=1))];d/=d[-1]
        # Recover the shared junctions and individual tip parameters from the design.
        radii=np.linalg.norm(s-cent[:,None],axis=2);r0=radii.mean(axis=1)
        lengths=[1.]
        for i in range(1,len(names)):
            a,b=names[i-1],names[i]
            # Profile/rear chord lengths provide physical longitudinal spacing.
            au,av=KN[a][1];bu,bv=KN[b][1];width=KN[a][2][0]-KN[b][2][0]
            lengths.append(max(2,np.sqrt((au-bu)**2+(av-bv)**2+width**2)))
        knots=np.r_[0,np.cumsum(lengths[1:])];knots/=knots[-1]
        raw=CubicSpline(knots,np.eye(len(knots)),axis=0,bc_type='natural')(d)
        w=np.zeros((len(d),num));ix=[keys.index((side,nm)) for nm in names];w[:,ix]=raw
        weights.append(np.repeat(w,k['nu']+1,axis=0));radial.append((s-cent[:,None]).reshape(-1,3))
        links.extend(zip(ix,ix[1:]))
    W=np.vstack(weights);R=np.vstack(radial);R/=np.maximum(1,np.linalg.norm(R,axis=1)[:,None])
    regs=[np.eye(num)*.47]
    D=np.zeros((len(links),num))
    for i,(a,b) in enumerate(links):D[i,a]=1;D[i,b]=-1
    regs.append(D*1.45)
    # Left and right branches may differ slightly but maintain the same order.
    A=np.vstack(regs);reg=np.zeros((len(A)*4,4*num))
    for j in range(4):reg[j*len(A):(j+1)*len(A),j*num:(j+1)*num]=A*(2.4 if j==3 else 1)
    _,masks=source();targets=[]
    for i,m in enumerate(masks):
        seg=trace_masks(i,m)['Antlers'];yy,xx=np.where(seg&~nd.binary_erosion(seg));edge=np.c_[xx,yy]
        sm=nd.gaussian_filter(seg.astype(float),1.1);dy,dx=np.gradient(sm);L=np.hypot(dx,dy)+1e-8
        targets.append((seg,edge,cKDTree(edge),np.dstack((dx/L,dy/L))))
    cur=np.zeros((4,num));best=None
    for it in range(20):
        surf=start+W@cur[:3].T+(W@cur[3])[:,None]*R
        eq=[];rhs=[];scores=[]
        for v,c in enumerate(cams):
            mask,outline,tree,norm=targets[v];pr=project(surf,c);_,ids,bar=render(pr,faces)
            m=ids>=0;iy,ix=np.where(m&~nd.binary_erosion(m));se=np.c_[ix,iy]
            scores.append(100*(m&mask).sum()/(m|mask).sum())
            _,j=tree.query(se);_,k=cKDTree(se).query(outline)
            aa=np.vstack((se,se[k]));bb=np.vstack((outline[j],outline));y=aa[:,1];x=aa[:,0]
            vid=faces[ids[y,x]];bc=bar[y,x];norm2=norm[bb[:,1],bb[:,0]];nd3=norm2@matrix(c)[:2]
            B=np.einsum('nik,ni->nk',W[vid],bc)
            radius=np.einsum('nik,ni,nij,nj->nk',W[vid],bc,R[vid],nd3)
            eq.append(np.hstack([B*nd3[:,j:j+1] for j in range(3)]+[radius]));rhs.append(((bb-aa)*norm2).sum(axis=1))
        value=np.mean(scores)+.15*np.min(scores)
        if best is None or value>best[0]:best=(value,surf.copy(),scores)
        eq.append(reg);rhs.append(-reg@cur.ravel())
        lhs=np.vstack(eq);delta=np.linalg.solve(lhs.T@lhs+np.eye(4*num)*.01,lhs.T@np.concatenate(rhs)).reshape(4,num)
        cur+=np.clip(delta,-4,4)*.77
        for ind,(side,key) in enumerate(keys):cur[3,ind]=np.clip(cur[3,ind],-.32*KN[key][4],.35*KN[key][4])
    p[ia]=best[1];print('Branched tube fit',np.round(best[2],2),flush=True)
    return p
