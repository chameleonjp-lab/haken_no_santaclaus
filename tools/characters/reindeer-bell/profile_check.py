"""Independent diagnostic: register the two supplied profiles without using the model."""
import json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.optimize import minimize
from common import *
def align():
    _,m=source();a=m[1];b=m[3];Y,X=np.indices(b.shape)
    def sample(v,order):
        dx,dy,scale,ang=v;u=(X-dx)/scale;w=(Y-dy)/scale
        xx=-(np.cos(ang)*u+np.sin(ang)*w);yy=-np.sin(ang)*u+np.cos(ang)*w
        return nd.map_coordinates(a.astype(float),[yy,xx],order=order,mode='constant')
    def loss(v):
        s=sample(v,1);return 1-np.minimum(s,b).sum()/np.maximum(s,b).sum()
    x=minimize(loss,[499,5,1.06,0],method='Nelder-Mead',options={'maxiter':220,'xatol':.0001}).x
    # Align vertical origin near the feet with multistart; take the best actual result.
    for seed in [[510,10,1.06,-.01],[525,10,1.06,.01],[515,-1,1.08,0]]:
        r=minimize(loss,seed,method='Nelder-Mead',options={'maxiter':180})
        if loss(r.x)<loss(x):x=r.x
    s=sample(x,0)>.5;res={}
    for label,reg in [('全身',Y>=0),('枝角',(Y<111)&(X>300)),('ひづめ',Y>=449)]:
        jac=(s&b&reg).sum()/((s|b)&reg).sum();res[label]={'sourceAgreement':round(100*jac,2),'twoProfileUpperBound':round(50*(1+jac),2)}
    out=dict(transform=x.tolist(),byRegion=res)
    (WORK/'profile-registration.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(out,flush=True)
    rgb=np.full((500,500,3),[171,182,204],np.uint8);rgb[s&b]=[220,221,216];rgb[s&~b]=[53,142,188];rgb[b&~s]=[210,77,90];Image.fromarray(rgb).save(WORK/'profile-registration.png')
    return x
if __name__=='__main__':align()
