"""Trace corresponding centre lines of branched antlers; keep points paired across sides."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from common import matrix,ORIGIN
# Each row: three-quarter L/R, profile axis, rear L, opposite profile axis,
# radius. The rear figure is nearly bilateral about x=420.
KN= {
'base':[(363,100,329,100),(925,98),(405,561),(1197,562),7.2],
'root':[(367,87,325,85),(929,84),(400,550),(1195,548),8.3],
'browfork':[(369,80,320,78),(931,80),(397,545),(1191,545),8.0],
'mid':[(386,72,312,69),(948,68),(382,535),(1174,534),7.4],
'junction':[(400,60,309,56),(962,55),(366,525),(1154,520),7.6],
'crown':[(405,51,311,48),(971,45),(370,514),(1146,510),7.6],
'upper':[(408,37,317,34),(973,32),(377,501),(1144,494),6.4],
'turn':[(404,25,323,24),(970,21),(383,490),(1150,481),4.4],
'tip':[(393,15,333,15),(958,10),(394,480),(1164,471),.45],
'fork1':[(415,55,299,55),(977,51),(358,517),(1139,515),5.9],
'fork2':[(422,45,291,49),(990,40),(355,505),(1129,501),4.8],
'forktip':[(425,27,288,37),(998,22),(356,492),(1126,481),.4],
'brow1':[(364,75,325,73),(918,77),(403,538),(1204,542),5],
'brow2':[(364,65,330,66),(907,65),(405,531),(1213,531),4.5],
'browtip':[(366,59,334,59),(904,49),(405,525),(1216,513),.45],
'tine1':[(399,49,319,47),(953,47),(380,516),(1163,519),4.2],
'tine2':[(397,41,329,41),(945,40),(387,509),(1173,509),3.3],
'tinetip':[(395,34,337,34),(939,28),(392,498),(1178,490),.45],
}
PATHS={'Beam':['base','root','browfork','mid','junction','crown','upper','turn','tip'],
 'Brow':['browfork','brow1','brow2','browtip'],'Fork':['junction','fork1','fork2','forktip'],
 'Tine':['junction','tine1','tine2','tinetip']}
def generate(parts,p,cams):
    centers={}
    # Some prongs overlap in profile. The short inside tine and the long
    # outside fork exchange horizontal order on the far side in three-quarter.
    far={'fork1':(320,52),'fork2':(330,44),'forktip':(337,34),
         'tine1':(302,57),'tine2':(293,51),'tinetip':(288,37),
         'brow1':(323,76),'brow2':(329,69),'browtip':(333,60)}
    for sign in [1,-1]:
        center={}
        for key,(tl,side,rear,other,r) in KN.items():
            rows=[];rhs=[]
            points=[(0,tl[:2] if sign==1 else far.get(key,tl[2:]),1.15),
                    (2,rear if sign==1 else (840-rear[0],rear[1]),1.0),
                    (1,side,1 if sign==1 else .50),
                    (3,other,1 if sign==-1 else .50)]
            for v,uv,w in points:
                rows.extend(matrix(cams[v])[:2]*w);rhs.extend((np.asarray(uv)-ORIGIN[v]-cams[v,4:])*w)
            q=np.linalg.lstsq(rows,rhs,rcond=None)[0];center[key]=(q,r)
        centers[sign]=center
    for k in parts:
        name=k['name']
        if not name.startswith('Antler'):continue
        side=1 if name[6]=='L' else -1;path=PATHS[name[7:]];center=centers[side]
        q=np.array([center[n][0] for n in path])
        radius=np.array([center[n][1] for n in path]);radius[0]*=.84 if name[7:]!='Beam' else 1
        distance=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
        t=np.linspace(0,distance[-1],k['nv']+1);pts=PchipInterpolator(distance,q)(t);r=PchipInterpolator(distance,radius)(t)
        tangent=np.gradient(pts,axis=0);tangent/=np.linalg.norm(tangent,axis=1)[:,None]
        normal=np.cross(tangent,[0,0,1]);normal/=np.maximum(.001,np.linalg.norm(normal,axis=1)[:,None]);bi=np.cross(normal,tangent)
        a=np.linspace(0,2*np.pi,k['nu']+1)
        new=pts[:,None]+r[:,None,None]*(normal[:,None]*np.cos(a)[None,:,None]+bi[:,None]*np.sin(a)[None,:,None])
        p[k['begin']:k['end']]=new.reshape(-1,3)
    return p
