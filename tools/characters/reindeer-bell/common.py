import ctypes
import json
import os
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cameras import bundle, project, matrix

HERE=Path(__file__).resolve().parent
WORK=Path(os.environ['REINDEER_WORK']).resolve()
ORIGIN=np.array([[185,0],[805,0],[175,450],[805,450]])
SIZE=500

def render(points,faces,shape=(500,500)):
    h,w=shape
    so=WORK/'raster.so'
    if not so.exists() or so.stat().st_mtime<(HERE/'raster.cpp').stat().st_mtime:
        subprocess.run(['c++','-O3','-shared','-fPIC',str(HERE/'raster.cpp'),'-o',str(so)],check=True)
    raster=ctypes.CDLL(str(so)).raster
    p=np.ascontiguousarray(points,np.float32); t=np.ascontiguousarray(faces,np.int32)
    depth=np.empty((h,w),np.float32);ids=np.empty((h,w),np.int32);bary=np.zeros((h,w,3),np.float32)
    raster(w,h,len(t),*[ctypes.c_void_p(a.ctypes.data) for a in (p,t,depth,ids,bary)])
    return depth,ids,bary

def source():
    im=np.array(Image.open(HERE/'reference.jpg').convert('RGB'))
    photos=[];masks=[]
    for x,y in ORIGIN:
        rgb=im[y:y+SIZE,x:x+SIZE].copy()
        a=rgb.astype(float)
        # Fit the blue studio backdrop using its colour rather than brightness,
        # so contact shadows are excluded and dark hooves are retained.
        mask=(a[:,:,2]-a[:,:,0]<14)|(a[:,:,2]-a[:,:,1]<8)
        if y==0: mask[453:]=False
        lab,_=nd.label(mask);count=np.bincount(lab.ravel());count[0]=0
        mask=count[lab]>12
        enclosed=nd.binary_fill_holes(mask)&~mask
        labels,_=nd.label(enclosed);counts=np.bincount(labels.ravel())
        mask|=enclosed&(counts[labels]<1000)
        photos.append(rgb);masks.append(mask)
    return photos,masks

def initial():
    parts=json.loads((WORK/'parts.json').read_text())
    p=np.fromfile(WORK/'points.bin',np.float32).reshape(-1,3).astype(float)
    f=np.fromfile(WORK/'faces.bin',np.int32).reshape(-1,3)
    cams=bundle();cams[:,4:]-=ORIGIN
    if (WORK/'profile-camera-pair').exists():
        # Alternative calibrated from the common silhouette of the antlers.
        # These two photographs hide practically all of the second antler.
        cams[1]=[0.,0.,0.,1.,255.,442.]
        cams[3]=[-np.pi+.018,.005,0.,1.055,246.,479.]
    return parts,p,f,cams

def preview_coverage(p,f,cams,path):
    photos,masks=source();out=[]
    for i,(c,ref,rgb) in enumerate(zip(cams,masks,photos)):
        _,tri,_=render(project(p,c),f);m=tri>=0
        draw=rgb.copy(); draw[~ref & m]=[0,192,238];draw[ref & ~m]=[236,48,77]
        draw[m&ref]=(draw[m&ref].astype(float)*.83+20).astype(np.uint8)
        out.append(Image.fromarray(draw))
        print(i,round((m&ref).sum()/(m|ref).sum()*100,2),end=' ')
    result=Image.new('RGB',(1000,1000))
    for i,v in enumerate(out):result.paste(v,((i%2)*500,(i//2)*500))
    result.thumbnail((780,780));result.save(path);print(flush=True)
