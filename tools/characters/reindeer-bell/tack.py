"""Raise the traced leatherwork and brass hardware onto the fitted 3-D surface."""
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from common import *
def add_tack(parts,p,f,cameras):
    pts=[p];faces=[f];parts=list(parts)
    vtotal=len(p);ftotal=len(f)
    support=np.concatenate([np.arange(a['start'],a['stop']) for a in parts if a['name'] in ['Body','Ruff','ForeL','ForeR','HindL','HindR']])
    # Each side of the harness follows the actual surface in that profile.
    samples={}
    for j in [1,3]:
        uv=project(p,cameras[j]);z,tri,_=render(uv,f[support]);absent=tri<0
        nearest=nd.distance_transform_edt(absent,return_distances=False,return_indices=True)
        samples[j]=nd.median_filter(z[tuple(nearest)],size=3)
    def on_side(j,uv,rise):
        uv=np.asarray(uv)-ORIGIN[j]
        c=cameras[j];depth=nd.map_coordinates(samples[j],np.asarray([(uv[:,1]-.5),(uv[:,0]-.5)]),order=1,mode='nearest')
        q=np.c_[uv[:,0]-c[4],uv[:,1]-c[5],depth+rise]
        return q@np.linalg.inv(matrix(c)).T
    def add(name,rows,base):
        nonlocal vtotal,ftotal
        nv,nu=rows.shape[:2];arr=rows.reshape(-1,3);ii=np.arange((nv-1)*nu).reshape(nv-1,nu)[:,:-1]
        ff=np.stack([ii,ii+nu,ii+1,ii+1,ii+nu,ii+nu+1],axis=-1).reshape(-1,3)
        pts.append(arr);faces.append(ff+vtotal)
        parts.append(dict(name=name,begin=vtotal,end=vtotal+len(arr),start=ftotal,stop=ftotal+len(ff),nu=nu-1,nv=nv-1,base=base))
        vtotal+=len(arr);ftotal+=len(ff)
    leather=[120,53,47];gold=[185,130,64]
    def path(trace,num):
        trace=np.array(trace,float)
        return PchipInterpolator(np.arange(len(trace)),trace)(np.linspace(0,len(trace)-1,num))
    def ribbon(name,j,left,right,base,rise=1.15):
        a=path(left,57);b=path(right,57);width=np.linspace(0,1,12)
        screen=a[:,None,:]*(1-width[None,:,None])+b[:,None,:]*width[None,:,None]
        row=on_side(j,screen.reshape(-1,2),rise).reshape(57,12,3)
        row+=matrix(cameras[j])[2]*((1-abs(2*width-1)**3)*1.2)[None,:,None]
        add(name,row,base);return row
    overhead=np.c_[p[:,0]+255,p[:,2]+225,p[:,1]]
    top,tid,_=render(overhead,f[support]);overhead[:,2]*=-1
    underside,uid,_=render(overhead,f[support])
    bands=[
     ('Girth',[(1050,194),(1053,218),(1054,246),(1052,273),(1048,292)],[(1067,193),(1070,218),(1071,246),(1069,274),(1065,292)],
       [(1050,661),(1050,686),(1050,716),(1049,744),(1049,763)],[(1068,660),(1068,686),(1068,716),(1068,744),(1067,763)],leather),
     ('BreastStrap',[(998,177),(985,194),(967,211),(945,228),(925,241)],[(1008,179),(997,199),(979,217),(954,237),(933,253)],
       [(1124,643),(1140,661),(1164,680),(1181,695),(1194,706)],[(1111,646),(1129,669),(1153,689),(1173,706),(1187,719)],leather),
     ('CollarPad',[(1010,179),(1005,190),(992,203),(978,216)],[(1026,185),(1026,198),(1016,211),(995,225)],
       [(1105,646),(1113,658),(1126,671),(1148,681)],[(1090,650),(1096,665),(1112,681),(1132,693)],[88,124,114]),
     ('SideStrap',[(993,215),(1010,224),(1035,232),(1061,237),(1091,241)],[(990,225),(1008,234),(1034,243),(1060,248),(1091,251)],
       [(1138,671),(1117,683),(1093,695),(1062,702),(1031,705)],[(1141,681),(1122,693),(1097,705),(1064,713),(1032,717)],leather)]
    for nm,l,r,bl,br,col in bands:
        left=ribbon(nm+'L',1,l,r,col);right=ribbon(nm+'R',3,bl,br,col)
        if nm!='SideStrap':
            # Cross the back and underside with short curved bridges between the
            # visible bands, maintaining one continuous girth around the barrel.
            for k,label in [(0,'Top'),(-1,'Under')]:
                if nm=='CollarPad' and k==-1:continue
                a,b=left[k],right[k];b=b if np.linalg.norm(a[0]-b[0])<np.linalg.norm(a[0]-b[-1]) else b[::-1]
                t=np.linspace(0,1,20)[:,None,None]
                row=a[None]*(1-t)+b[None]*t
                coords=np.stack([row[:,:,2]+224.5,row[:,:,0]+254.5])
                depth=top if k==0 else underside
                h=nd.map_coordinates(depth,coords,order=0,mode='nearest')
                desired=(h+1.5)*(1 if k==0 else -1)
                feather=np.sin(t[:,0,:]*np.pi)**.65
                row[:,:,1]+=np.where(h>-1000,(desired-row[:,:,1])*feather,0)
                add(nm+label,row,col)
    for j,side,cx,cy,bx,by,studx,study in [(1,'L',1096,245,1063,263,995,218),(3,'R',1029,717,1059,735,1137,683)]:
        for nm,outline in [('Ring',[[cx+10*np.cos(a),cy+11*np.sin(a)] for a in np.linspace(0,2*np.pi,57)]),
                    ('Buckle',[[bx-9,by-7],[bx+8,by-7],[bx+8,by+8],[bx-9,by+8],[bx-9,by-7]])]:
            xy=path(outline,65) if nm=='Ring' else np.vstack([np.linspace(a,b,13,endpoint=False) for a,b in zip(outline,outline[1:])]+[[outline[-1]]])
            tang=np.gradient(xy,axis=0);normal=np.c_[-tang[:,1],tang[:,0]];normal/=np.linalg.norm(normal,axis=1)[:,None]+1e-9
            ang=np.linspace(0,2*np.pi,13);r=2.1 if nm=='Ring' else 1.5
            pp=xy[:,None]+normal[:,None]*r*np.cos(ang)[None,:,None]
            rows=on_side(j,pp.reshape(-1,2),4).reshape(len(xy),len(ang),3)
            rows+=matrix(cameras[j])[2]*np.sin(ang)[None,:,None]*r
            add(nm+side,rows,gold)
        for nm,x,y,rad in [('Stud',studx,study,5.1),('GirthStud',bx,by-22,4.1)]:
            theta=np.linspace(0,np.pi,15)[:,None];phi=np.linspace(0,2*np.pi,31)
            ox=rad*np.sin(theta)*np.cos(phi);oy=rad*np.sin(theta)*np.sin(phi)
            rows=on_side(j,np.stack([x+ox,y+oy],axis=-1).reshape(-1,2),3).reshape(15,31,3)
            rows+=matrix(cameras[j])[2]*np.cos(theta)[:,:,None]*2.7;add(nm+side,rows,gold)
    return parts,np.concatenate(pts),np.concatenate(faces).astype(np.int32)
