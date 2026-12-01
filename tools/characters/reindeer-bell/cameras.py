"""Weak-perspective camera calibration using common points on the four drawings."""
import numpy as np
from scipy.optimize import least_squares
# pixel coordinates in the original sheet; positions refer to the same part in
# every view. The two profile views show opposite sides, with different visibility.
# The lateral measurements come from the actual rear outline.
CALIBRATION=[
 # side x, y, lateral (positive towards camera in left-facing profile), TL, TR, rear, BR
 (854,143,0,(305,151),(854,143),None,(1267,611)),
 (875,160,0,(315,170),(875,160),None,(1247,629)),
 (932,95,0,(349,99),(929,96),(420,556),(1195,558)),
 (969,82,59,(413,86),(969,82),(357,547),None),
 (969,82,-59,(290,86),None,(483,547),(1147,544)),
 (918,111,26,(366,117),(917,111),None,None),
 (918,111,-26,(323,117),None,None,(1208,578)),
 (948,192,0,(353,213),None,(420,638),None),
 (930,268,0,(355,273),(930,269),None,(1191,742)),
 (987,239,59,(421,247),(995,246),(356,711),None),
 (987,239,-59,(324,251),None,(485,708),(1138,713)),
 (1175,185,0,(484,181),(1165,184),(420,647),(980,648)),
 (1213,231,0,(528,225),(1218,235),(420,716),(898,702)),
]
def matrix(params):
 yaw,pitch,roll,scale,u,v=params
 horizontal=np.array([np.cos(yaw),0,-np.sin(yaw)])
 down=np.array([np.sin(yaw)*np.sin(pitch),-np.cos(pitch),np.cos(yaw)*np.sin(pitch)])
 depth=np.cross(down,horizontal)
 a,b=np.cos(roll),np.sin(roll)
 return np.vstack((scale*(a*horizontal+b*down),scale*(-b*horizontal+a*down),depth))
def project(p,c):
 return np.asarray(p)@matrix(c).T+np.array([c[4],c[5],0])
def calibrate():
 init=np.array([[-.99,.05,0,1,432,440],[-.12,.04,0,1,1060,440],[np.pi/2,.04,0,1.05,420,934],[-3.0,.04,0,1.05,1063,932]])
 points=np.array([[x-1060,442-y,z] for x,y,z,*_ in CALIBRATION])
 def loss(vals):
  cams=vals.reshape(4,6); resid=[]
  for i,c in enumerate(cams):
   uv=project(points,c)
   for j,row in enumerate(CALIBRATION):
    target=row[3+i]
    if target is not None: resid.extend(uv[j,:2]-target)
   resid.extend((c[:4]-init[i,:4])*[45,125,180,90])
  return resid
 return least_squares(loss,init.ravel(),loss='soft_l1',f_scale=3).x.reshape(4,6)
if __name__=='__main__': print(calibrate())

def bundle():
    from landmarks import refs
    landmarks=refs()
    records=[]
    for _,(x,y,z),views in landmarks:
        records.append(([x-1060,442-y,z],views))
    for x,y,z,*views in CALIBRATION: records.append(([x-1060,442-y,z],views))
    base=np.array([p for p,v in records],float)
    init=calibrate()
    seen=np.array([[u is not None for u in v] for p,v in records])
    target=np.array([[(0,0) if t is None else t for t in v] for p,v in records])
    def fun(v):
        pts=v[24:].reshape(-1,3);cams=v[:24].reshape(4,6);parts=[]
        for j,cam in enumerate(cams):
            ok=seen[:,j];parts.extend((project(pts[ok],cam)[:,:2]-target[ok,j]).ravel())
        parts.extend(((pts-base)*[.22,.22,.31]).ravel())
        parts.extend(((cams-init)*[16,64,130,25,.06,.06]).ravel())
        parts.extend((cams[1]-init[1])*[95,85,150,180,1,1])
        return parts
    ans=least_squares(fun,np.r_[init.ravel(),base.ravel()],loss='soft_l1',f_scale=2.7,max_nfev=170)
    return ans.x[:24].reshape(4,6)
