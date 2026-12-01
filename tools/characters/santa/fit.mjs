// Fit a single rest mesh to all four photographs. Opposing silhouette edges
// both constrain the same model coordinate, including the gaps around fingers.
// The two horizontal displacement fields are sampled once during authoring.
import * as T from 'three';
import {centers,scale,floor} from './shape.mjs';
const H=864,W=480,mid=W/2;
function spans(row) {
  const edges=[];
  for(let i=1;i<W-1;i++){
    if(row[i]===row[i-1])continue;
    edges.push({x:i-mid,sign:row[i]?1:-1});
  }
  return edges;
}
let maskRenderer;
function renderMask(group,v){
  const renderer=maskRenderer ||= new T.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true});
  renderer.setSize(W,H,false);renderer.setClearColor(0,0);
  const scene=new T.Scene();scene.add(group);
  const camera=new T.OrthographicCamera(-mid*scale,mid*scale,floor*scale,(floor-H)*scale,.01,20);
  camera.position.set(Math.sin(v*Math.PI/2)*6,0,Math.cos(v*Math.PI/2)*6);camera.lookAt(0,0,0);
  renderer.render(scene,camera);
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const ctx=c.getContext('2d');ctx.drawImage(renderer.domElement,0,0);
  const d=ctx.getImageData(0,0,W,H).data,mask=new Uint8Array(W*H);
  for(let i=0;i<mask.length;i++)mask[i]=d[4*i+3]>127?1:0;
  group.removeFromParent();
  return mask;
}
async function targets(){
  const im=new Image();im.src=new URL('./reference.jpg',import.meta.url).href;await im.decode();
  const c=document.createElement('canvas');c.width=1536;c.height=864;
  const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
  const a=ctx.getImageData(0,0,1536,864).data;
  const bounds=[[0,419],[420,739],[740,1179],[1180,1535]];
  return centers.map((ctr,v)=>{
    const mask=new Uint8Array(W*H);
    for(let y=65;y<802;y++)for(let x=0;x<W;x++) {
      const i=Math.floor(ctr+x-mid),k=4*(y*1536+i);
      if(i>=bounds[v][0] && i<=bounds[v][1] && a[k+2]-a[k]<14)mask[y*W+x]=1;
    }
    return mask;
  });
}
function match(src,ref) {
  const out=[];
  for(const e of src){
    const candidates=ref.filter(t=>e.sign===t.sign && Math.abs(t.x-e.x)<23);
    candidates.sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x));
    if(candidates.length)out.push([e.x,candidates[0].x-e.x]);
  }
  return out;
}
export async function fit(group,mesh){
  const ref=await targets(),cur=ref.map((_,v)=>renderMask(group,v));
  const fields=Array.from({length:2},()=>new Float32Array(H*W));
  for(let axis=0;axis<2;axis++){
    const data=fields[axis],views=axis===0?[[0,1],[2,-1]]:[[1,-1],[3,1]];
    for(let y=65;y<802;y++){
      const sets=views.map(([v,sign])=>{
        const row=m=>spans(m.subarray(y*W,(y+1)*W));
        return match(row(cur[v]),row(ref[v])).map(([x,d])=>[x*sign,d*sign]);
      });
      const points=sets.flat();
      for(let x=0;x<W;x++){
        let s=0,n=.012;
        for(const [cx,d] of points){
          const w=Math.exp(-((x-mid-cx)**2)/(2*14**2));
          s+=w*d;n+=w;
        }
        data[y*W+x]=s/n;
      }
    }
  }
  const field=(axis,v,h)=>{
    const i=Math.max(0,Math.min(W-1,Math.floor(v+mid))),j=Math.max(1,Math.min(H-2,Math.round(h)));
    const extent=j<260?11:7;
    let sum=0,weight=0;
    for(let dy=-extent;dy<=extent;dy++){
      const row=Math.max(0,Math.min(H-1,j+dy)),q=Math.exp(-(dy*dy)/(extent*extent*.55));
      sum+=q*fields[axis][row*W+i];weight+=q;
    }
    return Math.min(6,Math.max(-6,sum/weight));
  };
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)/scale,z=p.getZ(i)/scale,h=floor-p.getY(i)/scale;
    p.setXYZ(i,(x+field(0,x,h))*scale,p.getY(i),(z+field(1,z,h))*scale);
  }
  // Move pivots with their anatomical landmarks before recomputing bind poses.
  const bones=mesh.skeleton.bones;
  const world=bones.map(b=>b.getWorldPosition(new T.Vector3()));
  const fitted=world.map(pt=>{
    const x=pt.x/scale,z=pt.z/scale,h=floor-pt.y/scale;
    return new T.Vector3((x+field(0,x,h))*scale,pt.y,(z+field(1,z,h))*scale);
  });
  bones.forEach((b,i)=>{
    const parent=bones.indexOf(b.parent);
    b.position.copy(fitted[i]);if(parent>=0)b.position.sub(fitted[parent]);
  });
  group.updateMatrixWorld(true);mesh.skeleton.calculateInverses();mesh.bind(mesh.skeleton);
  p.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();mesh.geometry.computeBoundingBox();
}
