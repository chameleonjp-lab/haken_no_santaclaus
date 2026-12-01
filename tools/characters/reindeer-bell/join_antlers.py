import json
import os
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from common import HERE, WORK, source, matrix, ORIGIN
from parts import trace_masks
from antlers import KN, PATHS
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d

def paths_for_union(parts,raw,fitted):
    data={}
    for k in parts:
        if not k['name'].startswith('Antler'):continue
        sh=(-1,k['nu']+1,3);s=slice(k['begin'],k['end'])
        a=raw[s].reshape(sh)[:,:-1];b=fitted[s].reshape(sh)[:,:-1]
        ca=a.mean(axis=1);cb=b.mean(axis=1);r=np.median(np.linalg.norm(a-ca[:,None],axis=2),axis=1)
        # Preserve the elegant silhouette of the source beam. The two branch
        # tips overlap in some views, so solve the axis from the exposed side
        # profile and rear width, then limit the other views' correction.
        cams=np.load(WORK/'cameras.npy');name=k['name'];side=name[6]
        knots=PATHS[name[7:]];v=1 if side=='L' else 3
        cam=cams[v];back=cams[2];points=[]
        for key in knots:
            tl,profile,rear,opposite,_=KN[key]
            xy=profile if side=='L' else opposite
            rear_x=rear[0] if side=='L' else 840-rear[0]
            mat=np.vstack([matrix(cam)[:2],matrix(back)[0]])
            target=np.r_[np.array(xy)-ORIGIN[v]-cam[4:],rear_x-ORIGIN[2,0]-back[4]]
            points.append(np.linalg.solve(mat,target))
        points=np.array(points)
        arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(points,axis=0),axis=1))]
        trace=PchipInterpolator(arc,points)(np.linspace(0,arc[-1],len(ca)))
        drift=gaussian_filter1d((ca+cb)/2-trace,3,axis=0,mode='nearest')
        drift*=np.minimum(1,3.5/(np.linalg.norm(drift,axis=1)+1e-8))[:,None]
        p=trace+drift*.62
        r=PchipInterpolator(arc,[KN[n][4] for n in knots])(np.linspace(0,arc[-1],len(ca)))
        data[name]=np.c_[p,r].tolist()
    (WORK/'horn-paths.json').write_text(json.dumps(data))

def finish():
    dest=WORK/'model';parts=json.loads((dest/'parts.json').read_text())
    masks=source()[1];cameras=np.array(json.loads((dest/'cameras.json').read_text()))
    Y,X=np.indices((500,500))
    for side in 'LR':
        selfm=[]
        for v,m in enumerate(masks):
            t=trace_masks(v,m)['Antlers'].copy()
            if v==0:t&=(X+ORIGIN[v,0]>=347) if side=='L' else (X+ORIGIN[v,0]<347)
            if v==2:t&=(X+ORIGIN[v,0]<=420) if side=='L' else (X+ORIGIN[v,0]>420)
            selfm.append(t)
        np.savez(WORK/('horn-guides-'+side+'.npz'),mask=selfm,matrix=[matrix(c)[:2] for c in cameras],offset=cameras[:,4:])
    subprocess.run([os.getenv('VTK_PYTHON','/usr/bin/python3'),str(HERE/'horn_surface.py'),str(WORK)],check=True)
    P=np.fromfile(dest/'position.bin','<f4').reshape(-1,3);N=np.fromfile(dest/'normal.bin','<f4').reshape(-1,3)
    U=np.fromfile(dest/'uv.bin','<f4').reshape(-1,2);F=np.fromfile(dest/'index.bin','<u4').reshape(-1,3)
    ps=[];ns=[];uvs=[];fs=[];tags=[];vc=fc=0
    def add(name,p,n,u,f):
        nonlocal vc,fc
        tags.append(dict(name=name,first=fc,count=len(f),vertexStart=vc,vertexCount=len(p)))
        ps.append(p);ns.append(n);uvs.append(u);fs.append(f+vc);vc+=len(p);fc+=len(f)
    for k in parts:
        if k['name'].startswith('Antler'):continue
        start=k['vertexStart'];ix=slice(start,start+k['vertexCount']);ii=slice(k['first'],k['first']+k['count'])
        name=k['name'];face=F[ii].astype(int)-start
        add(name,P[ix],N[ix],U[ix],face)
    img=np.array(Image.open(dest/'coat.jpg'));h,w=img.shape[:2]
    x=w-144;y=h-144;sz=128;pad=4
    # Reserved space below the UV islands. Verify that the material swatch
    # cannot overwrite an existing UV island.
    for p in uvs:
        if np.any((p[:,0]*w>=x-pad)&((1-p[:,1])*h>=y-pad)):raise ValueError('Occupied UV swatch')
    u,v=np.meshgrid(np.linspace(0,1,sz),np.linspace(0,1,sz))
    shade=(.77+.30*u+.045*u**5)[:,:,None]
    colour=(np.array([177,129,90])+(v**1.28)[:,:,None]*np.array([50,56,56]))*shade
    img[y-pad:y+sz+pad,x-pad:x+sz+pad]=np.pad(np.clip(colour,0,255).astype('uint8'),((pad,pad),(pad,pad),(0,0)),mode='edge')
    for side in 'LR':
        d=np.load(WORK/('antler-'+side+'.npz'));p=d['points'];n=d['normals'];zz=np.clip((p[:,1]-334)/99,0,1)
        light=np.clip((n@np.array([-.37,.73,.55])+1)/2,0,1)
        uv=np.c_[(x+.5+light*(sz-1))/w,1-(y+.5+zz*(sz-1))/h]
        add('Antler'+side,p*.005,n,uv,d['faces'])
    for name,vals,dtype in [('position',ps,'<f4'),('normal',ns,'<f4'),('uv',uvs,'<f4'),('index',fs,'<u4')]:
        np.asarray(np.concatenate(vals),dtype=dtype).tofile(dest/(name+'.bin'))
    (dest/'parts.json').write_text(json.dumps(tags));Image.fromarray(img).save(dest/'coat.jpg',quality=96,subsampling=0)
if __name__=='__main__':finish()
