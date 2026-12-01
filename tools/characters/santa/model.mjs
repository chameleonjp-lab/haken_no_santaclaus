// Three.js authoring geometry. Closed, independent pieces share one skeleton
// and texture atlas. No camera-dependent geometry, shaders or view switching.
import * as T from 'three';
import {stencil} from './ornament.mjs';
import {parts,brooch,centers,scale} from './shape.mjs';
import {joints,toWorld,influences} from './rig.mjs';
export const atlasSize=2048;
function pack() {
  let x=2,y=2,line=0;
  for(const p of [...parts,brooch].sort((a,b)=>b.atlas[1]-a.atlas[1])) {
    const [w,h]=p.atlas;
    if(x+w+2>atlasSize){x=2;y+=line+6;line=0;}
    if(y+h+2>atlasSize)throw Error('Atlas overflow');
    p.tile=[x,y,w,h]; x+=w+6; line=Math.max(line,h);
  }
}
pack();
export function sectionAt(p,h){
  const rows=p.rows;
  let i=1;
  while(i<rows.length-1 && h>rows[i][0])i++;
  const a=rows[i-1],b=rows[i],t=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0])));
  return a.slice(1).map((v,k)=>v+(b[k+1]-v)*t);
}
function shapePoint(p,t,h,cap=1) {
  const [left,right,front,back]=sectionAt(p,h),ang=t*2*Math.PI;
  const curve=v=>Math.sign(v)*Math.pow(Math.abs(v),p.power||1);
  const vx=curve(Math.sin(ang)),vz=curve(Math.cos(ang));
  let x=(left+right)/2+cap*(right-left)*vx/2;
  let s=(front+back)/2-cap*(back-front)*vz/2;
  // Sculpt brow, cheeks, eye sockets and hair/beard fluting in actual depth.
  if(p.name==='Head' && vz>0){
    const g=(cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2)-((h-cy)/sy)**2);
    for(const cx of [182,220]){
      s+=(4*g(cx,162,11,7)-6*g(cx,144,15,7)-5*g(cx,180,18,13))*vz;
    }
  }
  if(p.rig==='beard' || p.name==='Hair'){
    const f=Math.sin(ang*13+(h-180)*.028+1.5*Math.sin(ang*3+h*.014));
    const d=(p.rig==='beard'?2.7:1.9)*f*cap;
    x+=d*vx;s-=d*vz;
  }
  if(p.rig==='cuff'){
    h+=(s-574)*.21;
  }
  if(p.name==='HatBrim'){
    // The white band fits snugly around the forehead, and drops toward the
    // nape. Leave the face below the curved band exposed.
    h=135+(h-132)*.36-15*vz;
  }
  return toWorld([x,h,s]);
}
function makeSkeleton(group){
  const bones=joints.map(j=>{const b=new T.Bone();b.name=j.name;return b;});
  const byName=new Map(joints.map((j,i)=>[j.name,i]));
  joints.forEach((j,i)=>{
    const b=bones[i],parent=byName.get(j.parent);
    b.position.fromArray(toWorld(j.point));
    if(parent!==undefined){b.position.sub(new T.Vector3().fromArray(toWorld(joints[parent].point)));bones[parent].add(b);}
    else group.add(b);
  });
  group.updateMatrixWorld(true);
  return {skeleton:new T.Skeleton(bones),byName};
}
export function buildSanta(texture=null) {
  const group=new T.Group();group.name='Santa';
  const {skeleton,byName}=makeSkeleton(group);
  const pos=[],uv=[],indices=[],weights=[],boneIndex=[];
  const ranges=[];
  for(const p of parts){
    const begin=indices.length;
    const radial=p.rig==='finger'?20:p.atlas[0]>=400?88:48;
    const levels=[];
    for(let j=0;j<p.rows.length;j++){
      const h=p.rows[j][0];
      if(j){const h0=p.rows[j-1][0];const n=Math.ceil((h-h0)/6);
        for(let k=1;k<n;k++)levels.push(h0+(h-h0)*k/n);}
      levels.push(h);
    }
    const start=pos.length/3;
    const [tx,ty,tw,th]=p.tile;
    const vertex=(u,h,cap=1)=>{
      const v=(h-levels[0])/(levels.at(-1)-levels[0]);
      const pt=shapePoint(p,u,h,cap);
      pos.push(...pt);
      uv.push((tx+.5+u*(tw-1))/atlasSize,1-(ty+.5+v*(th-1))/atlasSize);
      let inf=influences(p,h);
      if(p.rig==='boot' && h>749){
        const profile=centers[1]-pt[2]/scale;
        const toe=Math.max(0,Math.min(1,(525-profile)/22))*Math.min(1,(h-749)/23);
        if(toe)inf=[...inf.map(([b,w])=>[b,w*(1-toe)]),['Toe'+(p.side===1?'_L':'_R'),toe]];
      }
      for(let i=0;i<4;i++){weights.push(inf[i]?.[1]||0);boneIndex.push(inf[i]?byName.get(inf[i][0]):0);}
    };
    for(const h of levels)for(let k=0;k<=radial;k++)vertex(k/radial,h);
    for(let j=1;j<levels.length;j++)for(let k=0;k<radial;k++){
      const a=start+(j-1)*(radial+1)+k,b=a+radial+1;
      indices.push(a,b,a+1,a+1,b,b+1);
    }
    for(const [j,top] of [[0,true],[levels.length-1,false]]){
      const middle=pos.length/3;vertex(.5,levels[j],0);
      for(let k=0;k<radial;k++){
        const a=start+j*(radial+1)+k;indices.push(middle,top?a:a+1,top?a+1:a);
      }
    }
    ranges.push({part:p,begin,end:indices.length});
  }
  const startMetal=indices.length;
  const collar=parts.find(p=>p.name==='Collar');
  const points=(u,v,lift)=>{
    const h=281-v,x=280+u;
    const [l,r,,]=sectionAt(collar,h);
    const a=Math.asin(Math.max(-.98,Math.min(.98,(x-(l+r)/2)/((r-l)/2))));
    const pt=shapePoint(collar,a/(2*Math.PI),h);
    pt[0]+=Math.sin(a)*lift*scale;pt[2]+=Math.cos(a)*lift*scale;
    return new T.Vector3(...pt);
  };
  const goldVertices=new Map(),W=stencil[0].length,H=stencil.length;
  const metal=(x,y,top)=>{
    const key=(y*(W+1)+x)*2+Number(top);
    if(goldVertices.has(key))return goldVertices.get(key);
    const id=pos.length/3;goldVertices.set(key,id);
    const point=points(255+x-280,281-(259+y),top?2.8:1.1);
    pos.push(...point.toArray());
    uv.push((brooch.tile[0]+1+x/W*(brooch.atlas[0]-2))/atlasSize,1-(brooch.tile[1]+1+y/H*(brooch.atlas[1]-2))/atlasSize);
    weights.push(1,0,0,0);boneIndex.push(byName.get('Chest'),0,0,0);return id;
  };
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(stencil[y][x]==='1'){
    const xy=[[x,y],[x,y+1],[x+1,y+1],[x+1,y]],t=xy.map(([a,b])=>metal(a,b,true)),b=xy.map(([a,k])=>metal(a,k,false));
    indices.push(t[0],t[1],t[2],t[0],t[2],t[3],b[0],b[2],b[1],b[0],b[3],b[2]);
    const neighbors=[[x-1,y],[x,y+1],[x+1,y],[x,y-1]];
    for(let k=0;k<4;k++){
      const [xx,yy]=neighbors[k],j=(k+1)%4;
      if(stencil[yy]?.[xx]!=='1')indices.push(t[k],b[k],b[j],t[k],b[j],t[j]);
    }
  }
  ranges.push({part:brooch,begin:startMetal,end:indices.length});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(boneIndex,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.setIndex(indices);g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({map:texture,roughness:1,metalness:0});
  mat.name='Santa_painted_cloth';
  const mesh=new T.SkinnedMesh(g,mat);mesh.name='SantaBody';
  group.add(mesh);mesh.bind(skeleton);group.updateMatrixWorld(true);
  return {group,mesh,ranges};
}
