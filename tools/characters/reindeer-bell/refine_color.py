"""Refine a *single* UV atlas with visible fragments from the four fixed cameras."""
import json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from common import *
from parts import trace_masks
def run():
    dest=WORK/'model';p=np.fromfile(dest/'position.bin','<f4').reshape(-1,3)/.005
    f=np.fromfile(dest/'index.bin','<u4').reshape(-1,3).astype(np.int32);u=np.fromfile(dest/'uv.bin','<f4').reshape(-1,2)
    norm=np.fromfile(dest/'normal.bin','<f4').reshape(-1,3)
    part_list=json.loads((dest/'parts.json').read_text());horn=np.zeros(len(f),bool)
    for part in part_list:
        if part['name'].startswith('Antler'):horn[part['first']:part['first']+part['count']]=True
    body=next(t for t in part_list if t['name']=='Body')
    c=np.array(json.loads((dest/'cameras.json').read_text()));raw=np.asarray(Image.open(dest/'coat.jpg'),np.float32)
    tex=raw.copy();h,w=tex.shape[:2];photo,mask=source();samples=[]
    for k,cam in enumerate(c):
        _,ids,bar=render(project(p,cam),f);valid=(ids>=0)&~horn[ids]&nd.binary_erosion(mask[k])
        tail=trace_masks(k,mask[k]).get('Tail')
        if tail is not None:valid&=~(tail&(ids>=body['first'])&(ids<body['first']+body['count']))
        face=f[ids[valid]];b=bar[valid];uv=np.einsum('nij,ni->nj',u[face],b)
        n=np.einsum('nij,ni->nj',norm[face],b);angle=np.abs(n@matrix(cam)[2])/(np.linalg.norm(n,axis=1)+.000001)
        co=np.c_[uv[:,0]*w-.5,(1-uv[:,1])*h-.5];base=np.floor(co).astype(int);fract=co-base
        weight=np.clip((angle-.14)*1.6,0,1)
        ix=[];cellWeights=[]
        for dx,dy in [(0,0),(1,0),(0,1),(1,1)]:
            ix.append((base[:,1]+dy)*w+base[:,0]+dx)
            cellWeights.append(np.prod(np.where([dx,dy],fract,1-fract),axis=1))
        samples.append((np.array(ix),np.array(cellWeights),weight,photo[k][valid].astype(float)))
    for step,width in enumerate([3.0,1.8,1.25,.9,.8,.75]):
        img=tex.reshape(-1,3);acc=np.zeros_like(img);weight=np.zeros(w*h,np.float32)
        for indices,coeff,visibility,target in samples:
            pred=(img[indices]*coeff[:,:,None]).sum(axis=0)
            err=np.clip(target-pred,-55,55)
            for ii,bw in zip(indices,coeff):
                dw=bw*visibility;np.add.at(weight,ii,dw)
                for ch in range(3):np.add.at(acc[:,ch],ii,dw*err[:,ch])
        denom=nd.gaussian_filter(weight.reshape(h,w),width)+.012
        for ch in range(3):
            tex[:,:,ch]+=.79*nd.gaussian_filter(acc[:,ch].reshape(h,w),width)/denom
        tex=np.clip(tex,0,255)
    Image.fromarray(tex.round().astype(np.uint8)).save(dest/'coat.jpg',quality=96,subsampling=0)
if __name__=='__main__':run()
