"""Position the visible tail tuft and hanging bells on the outside of the coat."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy import ndimage as nd
from common import project,matrix,ORIGIN,render
def seat(parts,p,f,cams):
    body=next(k for k in parts if k['name']=='Body')
    tail=next(k for k in parts if k['name']=='Tail')
    back=cams[2];global_pos=project(p,back)
    z,ids,_=render(global_pos,f[body['start']:body['stop']])
    # The white tail sits on the rump. Widths follow the boundaries of the
    # visible tuft in the rear drawing; side views determine its protrusion.
    rows=np.array([
      [661,420,1,1180,198,933,662,2],[664,420,7.5,1186,198,926,663,4.5],
      [671,420,15.0,1195,202,917,670,7.8],[682,420,20,1204,210,909,677,11.5],
      [694,420,20.1,1211,219,902,688,12.0],[706,420,15.0,1214,230,901,699,10.0],
      [715,420,8.0,1211,238,903,708,6.5],[722,420,1,1209,244,902,715,1.3]])
    B=matrix(back);E=np.linalg.inv(B).T
    blocks=[]
    for vr,ur,w,trx,try_,brx,bry,r in PchipInterpolator(np.arange(len(rows)),rows,axis=0)(np.linspace(0,len(rows)-1,tail['nv']+1)):
        u0,v0=np.array([ur,vr])-ORIGIN[2]-back[4:]
        q0=np.array([u0,v0,0])@E;axis=E[2];rhs=[];A=[]
        for v,uv in [(1,[trx,try_]),(3,[brx,bry])]:
            rhs.extend(np.asarray(uv)-ORIGIN[v]-project(q0,cams[v])[:2]);A.extend(matrix(cams[v])[:2]@axis)
        depth=np.dot(rhs,A)/np.dot(A,A)
        cx,cy=(np.array([ur,vr])-ORIGIN[2]).round().astype(int)
        depth=max(depth,z[cy,cx]+2.0)
        theta=np.linspace(0,2*np.pi,tail['nu']+1)
        local=np.c_[u0+w*np.cos(theta),np.full(len(theta),v0),depth+r*np.sin(theta)]
        blocks.append(local@E)
    # Keep the original root inside the rump while raising the exposed tuft.
    # Using the optical rear surface as a hard lower bound for every point
    # would leave a gap in the profile view.
    s=slice(tail['begin'],tail['end']);old=p[s].reshape(len(blocks),-1,3).copy()
    new=np.stack(blocks);orig_center=old[:,:-1].mean(axis=1);new_center=new[:,:-1].mean(axis=1)
    t=np.linspace(0,1,len(blocks));mix=.33*np.minimum(1,t*3)
    shape=old-orig_center[:,None]
    shape[:,:,0]*=1.10
    shape[:,:,2]*=1.06
    center=orig_center+mix[:,None]*(new_center-orig_center)
    center[:,0]-=4.0*(1-t)**2
    p[s]=(center[:,None]+shape).reshape(-1,3)
    anchors={'ChestBell':[(0,354,273),(1,931,269),(3,1192,743)],
             'SideBellL':[(0,421,248),(1,995,247),(2,356,710)],
             'SideBellR':[(0,325,251),(2,485,708),(3,1138,713)]}
    for name,obs in anchors.items():
        a=next(t for t in parts if t['name']==name);s=slice(a['begin'],a['end']);g=p[s]
        mats=[];rhs=[]
        for v,x,y in obs:
            mats.extend(matrix(cams[v])[:2]);rhs.extend(np.array([x,y])-ORIGIN[v]-cams[v,4:])
        target=np.linalg.lstsq(mats,rhs,rcond=None)[0];center=(g.max(0)+g.min(0))*.5;d=target-center
        p[s]+=d*.80
    return p
