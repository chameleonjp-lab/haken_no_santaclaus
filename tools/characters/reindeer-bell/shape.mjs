// Measurements in left-profile image pixels. +Z is the animal's left.
// Each section is a continuous ring. The shared surface is camera-independent.
import * as T from 'three';

const xyz=(x,v,z)=>new T.Vector3(x-1060,442-v,z);
const sections=[];
function surface(name,nu,nv,point,base){
  const g=new T.BufferGeometry(),p=[],uv=[],tri=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const q=point(j/nv,i/nu*2*Math.PI);p.push(...q.toArray());uv.push(i/nu,j/nv);
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;
    tri.push(a,c,b,b,c,d);
  }
  // Outward winding regardless of section axis or reflected side.
  let volume=0;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<tri.length;i+=3){
    a.fromArray(p,tri[i]*3);b.fromArray(p,tri[i+1]*3);c.fromArray(p,tri[i+2]*3);volume+=a.dot(b.cross(c));
  }
  if(volume<0)for(let i=0;i<tri.length;i+=3)[tri[i+1],tri[i+2]]=[tri[i+2],tri[i+1]];
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(tri);g.computeVertexNormals(); sections.push({name,nu,nv,base,g});
}
function interp(rows,t){
  const v=t*(rows.length-1), i=Math.min(rows.length-2,Math.floor(v)),s=v-i;
  const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
  return b.map((_,k)=>b[k]+.5*s*(c[k]-a[k]+s*(2*a[k]-5*b[k]+4*c[k]-d[k]+s*(3*b[k]-3*c[k]+d[k]-a[k]))));
}
const hide=[144,108,92], cream=[211,177,147],antler=[185,145,109],hoof=[80,63,59];
function long(name,rows,base,nu=56,nv=70){
  surface(name,nu,nv,(t,a)=>{
    const [x,top,btm,width,zc=0]=interp(rows,t);
    return xyz(x,(top+btm)/2+(btm-top)*.5*Math.sin(a),zc+Math.max(.08,width)*Math.cos(a));
  },base);
}
function standing(name,rows,base,nu=48,nv=60){
  surface(name,nu,nv,(t,a)=>{
    const [v,left,right,width,zc=0]=interp(rows,t);
    return xyz((left+right)/2+(right-left)*.5*Math.cos(a),v,zc+Math.max(.06,width)*Math.sin(a));
  },base);
}
function tube(name,rows,base,nu=22,nv=35){
  const pos=t=>{const [x,y,z]=interp(rows,t);return xyz(x,y,z);};
  surface(name,nu,nv,(t,a)=>{
    const pt=pos(t),tan=pos(Math.min(1,t+.001)).sub(pos(Math.max(0,t-.001))).normalize();
    const ref=Math.abs(tan.z)<.99?new T.Vector3(0,0,1):new T.Vector3(1,0,0);
    const b=new T.Vector3().crossVectors(tan,ref).normalize(),c=new T.Vector3().crossVectors(b,tan).normalize();
    const r=interp(rows,t),width=Math.max(.06,r[3]),depth=Math.max(.06,r[4]??width);
    return pt.addScaledVector(b,width*Math.cos(a)).addScaledVector(c,depth*Math.sin(a));
  },base);
}
function ears(s){
  const n=s>0?'L':'R';
  // Curved leaf with an oval rim and a shallow bowl on the outward face.
  surface('Ear'+n,44,36,(t,a)=>{
    const [x,v,z,w,depth]=interp([[933,118,19,.25,.2],[940,111,29,10,4],[950,101,42,14,5.7],[961,89,53,10,4.8],[971,81,59,.25,.2]],t);
    const side=w*Math.cos(a),d=depth*Math.sin(a);
    return xyz(x+.70*side+.35*d,v+.68*side+.2*d,s*(z-.25*side+d));
  },[176,124,107]);
}
function horns(s){
  const n=s>0?'L':'R',branch=(part,rows)=>tube('Antler'+n+part,rows.map(([x,y,z,r])=>[x,y,z*s,r]),antler,20,rows.length*6);
  branch('Beam',[[925,102,14,7],[927,89,18,9.5],[932,78,24,8.7],[947,68,34,8],[964,53,44,7.6],[974,37,47,6.3],[971,22,42,4.6],[959,11,30,.5]]);
  branch('Brow',[[932,81,23,7],[916,76,21,6],[904,62,17,5],[905,49,15,.5]]);
  branch('Fork',[[964,53,43,6.7],[982,48,55,6],[994,37,62,4.8],[997,22,62,.6]]);
  branch('Tine',[[959,58,41,5.3],[950,46,47,4.8],[942,38,50,3],[939,28,48,.55]]);
}
function legs(s){
  const n=s>0?'L':'R',rear=s<0?1:0;
  const make=(name,rows,colour)=>standing(name+n,rows.map(([v,l,r,w,z,shift=0])=>[v,l+rear*shift,r+rear*shift,w,s*z]),colour,36,54);
  make('Fore',[[220,981,1000,9,22],[231,970,1013,17,27],[253,966,1017,18,31],[278,969,1016,16,33],[304,978,1009,13,33,-1],[323,982,1008,11,33,-2],[339,980,1008,12,34,-2],[352,985,1005,9.4,34,-2],[380,985,1005,9.5,34,-2],[400,982,1008,11,35,-1],[410,978,1011,13,35,-1],[421,976,1009,12,35,-2],[429,974,1001,9,35,-2]],hide);
  make('ForeHoof',[[408,988,999,5,35,-1],[417,978,1006,12,35,-2],[428,970,1005,13,35,-2],[438,966,1001,13.2,36,-3],[440,966,1000,12.5,36,-3],[440.2,980,983,.25,36,-3]],hoof);
  make('Hind',[[202,1146,1164,7,20],[212,1132,1181,20,26],[229,1121,1196,24,28],[251,1119,1195,25,29,-7],[274,1128,1193,23,30,-15],[292,1148,1197,20,30,-24],[309,1170,1213,15,31,-32],[322,1190,1222,13,32,-41],[334,1199,1224,11.8,32,-45],[350,1202,1224,10.5,32,-48],[384,1208,1228,10.2,33,-50],[403,1206,1232,12.6,34,-50],[416,1204,1235,13.5,34,-48],[427,1204,1226,10,34,-48]],hide);
  make('HindHoof',[[410,1214,1228,7,34,-48],[420,1206,1233,13.3,34,-48],[433,1199,1230,13.5,34,-48],[438,1198,1228,13,34,-48],[439,1199,1228,12.5,34,-48],[439.3,1210,1213,.2,34,-48]],hoof);
}
function bell(name,x,v,z,k){
 const rows=[[-15,-.2,.2,.2],[-14,-2.8,2.8,2.8],[-12,-3.1,3.1,3.1],[-10,-1.7,1.7,1.7],[-8,-4,4,4],[-6,-6.7,6.7,6.7],[-2,-9.5,9.5,9.5],[4,-10.2,10.2,10.2],[6,-11.5,11.5,11.5],[7.5,-11.4,11.4,11.4],[8.6,-9.5,9.5,9.5],[11,-6,6,6],[12,-1,1,1]];
 standing(name,rows.map(([h,l,r,w])=>[v+h*k,x+l*k,x+r*k,w*k,z]),[195,146,69],36,32);
}
export function buildSections(){
 sections.length=0;
 long('Body',[[935,237,241,1],[940,216,265,25],[954,192,279,44],[976,177,288,53],[998,178,293,58],[1024,190,294,57],[1056,192,293,51],[1087,193,285,45],[1116,187,275,43],[1141,182,272,47],[1161,183,276,51],[1182,190,275,44],[1197,204,254,32],[1204,222,232,6],[1205,226,227,.3]],hide,76,110);
 standing('Ruff',[[113,919,949,15],[130,914,955,25],[148,912,968,30],[166,916,986,36],[181,916,1005,43],[192,913,1014,46],[209,918,1006,45],[224,924,988,40],[238,930,969,31],[252,938,952,10],[254,944,946,.3]],cream,64,64);
 long('Head',[[852,141,143,.8],[855,137,151,7.7],[864,134,157,13.4],[875,131,160,17],[887,124,159,19],[895,115,157,21.5],[904,106,158,25.5],[917,100,157,29],[930,96,151,30],[941,99,146,26],[950,109,141,19],[954,121,132,8],[955,126,127,.3]],[168,130,111],68,76);
 for(const s of [1,-1]){ears(s);horns(s);legs(s);}
 tube('Tail',[[1179,206,0,4],[1188,203,0,13],[1202,207,0,17],[1210,218,0,15],[1214,231,0,9.5],[1211,244,0,.4]],cream,42,45);
 bell('ChestBell',932,268,0,1.05);
 for(const s of [1,-1])bell('SideBell'+(s>0?'L':'R'),990,246,s*57,.95);
 return sections;
}
