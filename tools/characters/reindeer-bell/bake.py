"""Bake one fixed UV texture for every angle. Perform all visibility tests on real triangles."""
import json,math
from scipy import ndimage as nd
from PIL import Image
from common import *
from tack import add_tack
from regularize import rounded
from attachments import seat
from antlers import generate
from fit_antlers import process
from join_antlers import paths_for_union
from parts import trace_masks

def normals(p,f,parts):
    n=np.zeros_like(p);a,b,c=p[f].transpose(1,0,2);q=np.cross(b-a,c-a)
    for j in range(3):np.add.at(n,f[:,j],q)
    for k in parts:
        u=k['nu']+1;block=n[k['begin']:k['end']].reshape(-1,u,3)
        if np.mean(np.linalg.norm(p[k['begin']:k['end']].reshape(-1,u,3)[:,0]-p[k['begin']:k['end']].reshape(-1,u,3)[:,-1],axis=1))<.03:
            block[:,0]+=block[:,-1];block[:,-1]=block[:,0]
    return n/(np.linalg.norm(n,axis=1)[:,None]+1e-9)
def size(part):
    name=part['name']
    if name=='Body':return 550,410
    if name=='Ruff':return 425,340
    if name=='Head':return 465,360
    if name.startswith('Antler'):return 105,138
    if 'Hoof' in name:return 120,96
    if name.startswith(('Hind','Fore')):return 215,350
    if name.startswith('Ear') or name=='Tail':return 180,192
    return 112,116
def bake():
    parts,base,f,c=initial();c=np.load(WORK/'cameras.npy');p=np.load(WORK/'fitted.npy')
    p=generate(parts,rounded(parts,base,p),c);raw=p.copy();p=process(parts,p,f,c)
    paths_for_union(parts,raw,p);p=seat(parts,p,f,c)
    for part in parts:
        faces=f[part['start']:part['stop']];center=p[part['begin']:part['end']].mean(axis=0)
        a,b,d=(p[faces]-center).transpose(1,0,2)
        if np.einsum('ij,ij->',a,np.cross(b,d))<0:faces[:,[1,2]]=faces[:,[2,1]]
    parts,p,f=add_tack(parts,p,f,c);n=normals(p,f,parts)
    photo,mask=source();sources=[]
    for k,cam in enumerate(c):
        uv=project(p,cam);depth,ids,bar=render(uv,f);near=nd.distance_transform_edt(~mask[k],return_distances=False,return_indices=True)
        colours=photo[k][tuple(near)]
        regions=trace_masks(k,mask[k]);maps={}
        for name,region in regions.items():
            dist,idx=nd.distance_transform_edt(~region,return_indices=True);maps[name]=(dist,idx)
        rump=colours.copy()
        if 'Tail' in regions:
            remove=nd.binary_dilation(regions['Tail'],iterations=2)
            nearby=nd.distance_transform_edt(remove|~mask[k],return_distances=False,return_indices=True)
            rump[remove]=photo[k][tuple(nearby)][remove]
        sources.append((depth,colours,maps,rump))
    # Match photographic facial landmarks for painting. It never changes the
    # comparison masks, the camera, or any triangle in the geometry.
    facial=[(1,(905,123),(350,128)),(1,(894,126),(341,130)),(1,(917,120),(360,123)),
           (1,(907,113),(354,118)),(1,(856,142),(309,150)),(1,(870,155),(317,165)),
           (1,(889,151),(341,155)),(1,(927,109),(374,114)),(3,(1218,590),(315,130)),(3,(1267,610),(311,149))]
    anchors=[];offset=[]
    for v,uv,target in facial:
        coord=np.array(uv)-ORIGIN[v];depth=sources[v][0][int(coord[1]),int(coord[0])]
        if depth < -1e6:continue
        point=np.r_[coord-c[v,4:],depth]@np.linalg.inv(matrix(c[v])).T
        observed=project(point,c[0])[:2];anchors.append(observed);offset.append(np.array(target)-ORIGIN[0]-observed)
    anchors=np.array(anchors);offset=np.array(offset)
    sizes=[size(k) for k in parts];atlasW=2048;pad=4;x=y=row=0;tiles=[]
    for w,h in sizes:
        if x+w+2*pad>atlasW:x=0;y+=row;row=0
        tiles.append((x+pad,y+pad,w,h));x+=w+2*pad;row=max(row,h+2*pad)
    atlasH=2**math.ceil(math.log2(y+row));atlas=np.zeros((atlasH,atlasW,3),np.uint8)
    U=np.zeros((len(p),2),np.float32)
    for k,tile in zip(parts,tiles):
        nm=k['name'];x,y,w,h=tile;nr,nc=k['nv']+1,k['nu']+1;ss=slice(k['begin'],k['end'])
        u,v=np.meshgrid(np.linspace(0,1,nc),np.linspace(0,1,nr))
        U[ss]=np.stack([(x+.5+u*(w-1))/atlasW,1-(y+.5+v*(h-1))/atlasH],axis=-1).reshape(-1,2)
        i,j=np.meshgrid(np.linspace(0,nc-1,w),np.linspace(0,nr-1,h)); ij=np.array([j.ravel(),i.ravel()])
        def sample(arr):
            q=arr[ss].reshape(nr,nc,3)
            return np.stack([nd.map_coordinates(q[:,:,a],ij,order=1) for a in range(3)],axis=1)
        pt=sample(p);norm=sample(n);norm/=np.maximum(1e-9,np.linalg.norm(norm,axis=1)[:,None])
        total=np.zeros(len(pt));accum=np.zeros((len(pt),3))
        for vi,(cam,(depth,image,regions,rump)) in enumerate(zip(c,sources)):
            if nm=='Body':image=rump
            q=project(pt,cam);cx,cy=q[:,0]-.5,q[:,1]-.5
            ang=norm@matrix(cam)[2]
            if nm.endswith(('Top','Under')) or nm.startswith(('Ring','Buckle','BreastStrap','Girth','CollarPad','SideStrap','Stud')):ang=np.abs(ang)
            weight=np.maximum(ang+.12,.015)**(6 if nm=='Head' else 3.8)
            front=nd.map_coordinates(depth,[cy,cx],order=0,mode='nearest')
            gap=np.maximum(0,front-q[:,2]-2);weight*=np.exp(-np.minimum(gap/4,18)**2)
            py=np.clip(cy.round().astype(int),0,SIZE-1);px=np.clip(cx.round().astype(int),0,SIZE-1)
            cover=nd.map_coordinates(mask[vi].astype(float),[cy,cx],order=1,mode='nearest');weight*=.05+.95*cover
            key='Antlers' if nm.startswith('Antler') else nm
            if key in regions:
                d,idx=regions[key];dist=d[py,px];sel=dist>0
                cx[sel]=idx[1,py[sel],px[sel]];cy[sel]=idx[0,py[sel],px[sel]]
                weight*=np.exp(-np.minimum(dist/8,8)**2)
            if nm=='Head' and vi==0:
                dif=np.stack([(cx[:,None]-anchors[:,0])**2,(cy[:,None]-anchors[:,1])**2]).sum(axis=0)
                close=np.exp(-dif/(2*9**2));d=(close@offset)/(close.sum(axis=1)[:,None]+.045)
                cx+=d[:,0];cy+=d[:,1]
            for ch in range(3):
                rgb=nd.map_coordinates(image[:,:,ch].astype(float),[cy,cx],order=1,mode='nearest')
                accum[:,ch]+=weight*rgb
            total+=weight
        # Across occluded underside/back surfaces, extend colours in UV space using
        # progressively wider normalized filters, then shade a neutral material.
        conf=np.minimum(1,total/.12).reshape(h,w)
        raw=(accum/(total[:,None]+1e-10)).reshape(h,w,3)
        light=np.clip(norm@np.array([-.34,.77,.48]),-1,1)
        defaults=(np.asarray(k['base'])[None,:]*(.94+.15*light[:,None])).reshape(h,w,3)
        rgb=defaults.copy()
        for width in (25,9,3,1):
            amt=nd.gaussian_filter(conf,width,mode='nearest')
            filt=np.stack([nd.gaussian_filter(raw[:,:,i]*conf,width,mode='nearest') for i in range(3)],axis=-1)/(amt[:,:,None]+1e-8)
            alpha=np.minimum(1,amt/.32)[:,:,None]
            rgb=rgb*(1-alpha)+filt*alpha
        rgb=rgb*(1-conf[:,:,None])+raw*conf[:,:,None]
        if nm.startswith('Antler'):
            # Warm ivory tips, with one continuous coat around each closed branch.
            proc=(np.array([177,131,94])+(np.clip((pt[:,1]-335)/92,0,1)**1.4)[:,None]*np.array([43,43,38]))*(.93+.17*light[:,None])
            rgb=rgb*.27+proc.reshape(h,w,3)*.73
        rgb=np.clip(rgb,0,255).round().astype(np.uint8)
        atlas[y-pad:y+h+pad,x-pad:x+w+pad]=np.pad(rgb,((pad,pad),(pad,pad),(0,0)),mode='edge')
    dest=WORK/'model';dest.mkdir(exist_ok=True)
    Image.fromarray(atlas).save(dest/'coat.jpg',quality=95,subsampling=0)
    # Decimate the regular parameter grids while retaining all border rings.
    pts=[];uvs=[];nn=[];ff=[];labels=[];vbase=0;fbase=0
    for k in parts:
        nv,nu=k['nv'],k['nu'];rows=np.arange(nv+1);cols=np.arange(nu+1)
        stride=2 if min(nu,nv)>=20 and not k['name'].startswith('Antler') else 1
        rows=np.unique(np.r_[rows[::stride],nv]);cols=np.unique(np.r_[cols[::stride],nu])
        ind=(k['begin']+rows[:,None]*(nu+1)+cols[None,:]).ravel()
        r,l=len(rows),len(cols);start=np.arange((r-1)*l).reshape(r-1,l)[:,:-1]
        fi=np.stack((start,start+l,start+1,start+1,start+l,start+l+1),axis=-1).reshape(-1,3)
        if f[k['start'],1]==k['begin']+1:fi=fi[:,[0,2,1]]
        ff.append(fi+vbase);pts.append(p[ind]);uvs.append(U[ind]);nn.append(n[ind])
        labels.append(dict(name=k['name'],first=fbase,count=len(fi),vertexStart=vbase,vertexCount=len(ind)))
        fbase+=len(fi);vbase+=len(ind)
    points=np.concatenate(pts);fc=np.concatenate(ff)
    for name,data,dtype in [('position',points*.005,'<f4'),('normal',np.concatenate(nn),'<f4'),('uv',np.concatenate(uvs),'<f4'),('index',fc,'<u4')]:
        np.asarray(data,dtype=dtype).tofile(dest/(name+'.bin'))
    (dest/'parts.json').write_text(json.dumps(labels))
    (dest/'cameras.json').write_text(json.dumps(c.tolist()))
    print('Mesh',len(points),'vertices',len(fc),'triangles',atlas.shape,flush=True)
if __name__=='__main__':bake()
