// Bake one view-independent diffuse map. A per-view depth buffer prevents
// the near glove or beard from being painted onto a surface behind it.
import * as T from 'three';
import {atlasSize} from './model.mjs';
import {centers,floor,scale} from './shape.mjs';
const W=1536,H=864;
export function projection(x,y,z,v){
  return [[centers[0]+x,floor-y,z],[centers[1]-z,floor-y,x],[centers[2]-x,floor-y,-z],[centers[3]+z,floor-y,-x]][v];
}
function triangle(ax,ay,bx,by,cx,cy,width,height,fn) {
  const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(d)<1e-8)return;
  const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)), r=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)-.5));
  const t=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)), b=Math.min(height-1,Math.floor(Math.max(ay,by,cy)-.5));
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++) {
    const a=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/d;
    const e=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/d, f=1-a-e;
    if(a>=-1e-5 && e>=-1e-5 && f>=-1e-5)fn(x,y,a,e,f);
  }
}
function prepareSource(rgb) {
  // Remove the captured brooch before painting fabric: it is modeled in relief.
  // Inpaint only gold-coloured pixels and their two-pixel fringe, using fur
  // from the edge of the small patch. The source JPEG is never modified.
  for(const [lx,ty,rx,by] of [[254,257,302,304],[486,254,527,305]]){
    const w=rx-lx,h=by-ty,mask=new Uint8Array(w*h),copy=rgb.slice();
    for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
      const n=4*((y+ty)*W+x+lx);
      if(copy[n]-copy[n+2]>65 && copy[n+1]-copy[n+2]>26){
        for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)mask[(y+v)*w+x+u]=1;
      }
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mask[y*w+x]){
      let n=0;const sum=[0,0,0];
      for(let d=1;d<=18;d++){
        for(const [dx,dy] of [[d,0],[-d,0],[0,d],[0,-d],[d,d],[d,-d],[-d,d],[-d,-d]]){
          const xx=x+dx,yy=y+dy;
          if(xx<0||xx>=w||yy<0||yy>=h||mask[yy*w+xx])continue;
          const i=4*((yy+ty)*W+xx+lx);
          for(let c=0;c<3;c++)sum[c]+=copy[i+c]/d;n+=1/d;
        }if(n>3)break;
      }
      if(n)for(let c=0;c<3;c++)rgb[4*((y+ty)*W+x+lx)+c]=sum[c]/n;
    }
  }
}
function materialConfidence(part,r,g,b) {
  if(part.rig==='cap'){
    return Math.max(.001,Math.min(1,(r-Math.max(g,b)-5)/17))*Math.max(.001,Math.min(1,(177-Math.min(r,g,b))/40));
  }
  return 1;
}
// Restore occluded coat fabric from clean, same-height stitches. In a bent
// arm pose this prevents the reference glove from remaining on the coat.
function coatSample(v,u,h){
  if(h<280||h>593)return null;
  const back=v===2,side=v===1||v===3;
  if(side){
    const x=v===1?u:1924-u;
    const knots=[[280,544,657],[330,532,665],[380,520,655],[426,510,644],[465,507,638],[499,504,628],[530,501,604],[566,495,606],[582,500,601],[593,505,596]];
    let i=1;while(i<knots.length-1 && h>knots[i][0])i++;
    const a=knots[i-1],b=knots[i],t=(h-a[0])/(b[0]-a[0]),l=a[1]+t*(b[1]-a[1]),r=a[2]+t*(b[2]-a[2]);
    if(x<l||x>r)return null;
    // Source a strip of the same cloth from the visible front/back panels.
    const iy=Math.max(334,Math.floor(h));
    return iy*W+(x<(l+r)/2?138:1008);
  }
  const ctr=back?962:205.5;
  const safe=h<445?91:h<520?95:h<555?109:121;
  if(Math.abs(u-ctr)<safe)return null;
  return Math.floor(Math.max(334,h))*W+Math.floor(ctr+Math.sign(u-ctr)*(safe-19));
}
export async function paint(mesh,ranges) {
  const source=new Image();source.src=new URL('./reference.jpg',import.meta.url).href;await source.decode();
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0);
  const rgb=ctx.getImageData(0,0,W,H).data;
  const cleanPhoto=rgb.slice();
  prepareSource(rgb);
  const g=mesh.geometry,idx=g.index.array,P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv.array;
  const Z=Array.from({length:4},()=>new Float32Array(W*H).fill(-10000));
  const uvw=Array.from({length:4},()=>new Float32Array(P.length));
  for(let v=0;v<4;v++){
    const a=uvw[v];
    for(let j=0;j<P.length;j+=3)a.set(projection(P[j]/scale,P[j+1]/scale,P[j+2]/scale,v),j);
    for(let q=0;q<idx.length;q+=3){
      const i=idx[q]*3,j=idx[q+1]*3,k=idx[q+2]*3;
      triangle(a[i],a[i+1],a[j],a[j+1],a[k],a[k+1],W,H,(x,y,b,c,d)=>{
        const h=b*a[i+2]+c*a[j+2]+d*a[k+2],n=y*W+x;if(h>Z[v][n])Z[v][n]=h;
      });
    }
  }
  const out=document.createElement('canvas');out.width=out.height=atlasSize;
  const output=out.getContext('2d');const pixels=output.createImageData(atlasSize,atlasSize),data=pixels.data;
  // Padding around every UV island keeps lower mip levels free of dark seams.
  const weight=new Float32Array(4),pixelIndex=new Int32Array(4);
  for(const {part,begin,end} of ranges){
    const [tx,ty,tw,th]=part.tile;
    for(let y=ty-2;y<=ty+th+1;y++)for(let x=tx-2;x<=tx+tw+1;x++){
      const n=4*(y*atlasSize+x);data.set([...part.base,255],n);
    }
    if(part.name==='Snowflake'){
      for(let y=ty;y<ty+th;y++)for(let x=tx;x<tx+tw;x++){
        const ix=255+Math.min(46,Math.floor((x-tx)/tw*47)),iy=259+Math.min(45,Math.floor((y-ty)/th*46));
        const n=4*(y*atlasSize+x),src=4*(iy*W+ix);
        for(let c=0;c<3;c++)data[n+c]=cleanPhoto[src+c];

      }continue;
    }
    for(let q=begin;q<end;q+=3){
      const i=idx[q],j=idx[q+1],k=idx[q+2];
      triangle(U[i*2]*atlasSize,(1-U[i*2+1])*atlasSize,U[j*2]*atlasSize,(1-U[j*2+1])*atlasSize,U[k*2]*atlasSize,(1-U[k*2+1])*atlasSize,atlasSize,atlasSize,(x,y,b,c,d)=>{
        let sum=0;
        const nx=b*N[i*3]+c*N[j*3]+d*N[k*3],nz=b*N[i*3+2]+c*N[j*3+2]+d*N[k*3+2];
        for(let v=0;v<4;v++){
          const a=uvw[v],u=b*a[i*3]+c*a[j*3]+d*a[k*3],h=b*a[i*3+1]+c*a[j*3+1]+d*a[k*3+1];
          const depth=b*a[i*3+2]+c*a[j*3+2]+d*a[k*3+2],n=Math.floor(h)*W+Math.floor(u);
          let sample=n;
          const dot=[nz,nx,-nz,-nx][v],hidden=Math.max(0,Z[v][n]-depth-1.5);
          const bg=rgb[4*n+2]-rgb[4*n];
          let w=Math.pow(Math.max(0,dot),5)*Math.exp(-hidden*.75)*Math.min(1,Math.max(0,(28-bg)/12));
          if(part.name==='Pompom'){
            // Each view in the artwork places the moving pom at a different
            // spot. Its material still belongs on one physical ball.
            const target=[[309,196],[691,204],[931,205],[1236,208]][v];
            const projected=[[310,199],[692,199],[858,199],[1232,199]][v];
            const xx=Math.round(target[0]+(u-projected[0])*.78),yy=Math.round(target[1]+(h-projected[1])*.78);
            sample=yy*W+xx;
            w=Math.pow(Math.max(0,dot),3)*Math.exp(-hidden*.3);
          }else if(v===2 && ((u-932)**2/(27*27)+(h-205)**2/(27*27)<1) && ['Hair','HatBrim','Cap','Beard','Collar'].includes(part.name)){
            // Cover the source's second, differently positioned hanging tip
            // with the corresponding unobstructed part of the back of the head.
            sample=Math.floor(h)*W+Math.floor(1925-u);
          }
          if(part.name==='Coat'){
            const restored=coatSample(v,u,h);
            if(restored!==null)sample=restored;
          }
          if(part.rig==='finger'||part.rig==='hand'){
            const r=rgb[sample*4],g=rgb[sample*4+1],b=rgb[sample*4+2];
            // The glove is burgundy; reject exposed sky, white fur and skin.
            if(b-r>0 || g>106 || r-g<10)w=0;
          }
          w*=materialConfidence(part,rgb[sample*4],rgb[sample*4+1],rgb[sample*4+2]);
          if(!Number.isFinite(w))w=0;
          weight[v]=w;pixelIndex[v]=4*sample;sum+=w;
        }
        const n=4*(y*atlasSize+x);
        const fallback=Math.max(0,.005-sum);
        const h=Math.max(65,Math.min(799,Math.floor(b*uvw[0][i*3+1]+c*uvw[0][j*3+1]+d*uvw[0][k*3+1])));
        let fallbackAt=-1;
        if(part.rig==='boot'){
          const u=Math.round(b*uvw[1][i*3]+c*uvw[1][j*3]+d*uvw[1][k*3]);
          fallbackAt=(h*W+Math.max(480,Math.min(630,u)))*4;
          if(rgb[fallbackAt+2]-rgb[fallbackAt]>10)fallbackAt=(h*W+578)*4;
        }else if(part.name==='Coat'){
          fallbackAt=(Math.max(334,h)*W+143)*4;
        }else if(part.rig==='finger'||part.rig==='hand'){
          fallbackAt=(Math.max(486,Math.min(572,h))*W+546)*4;
        }
        for(let ch=0;ch<3;ch++){
          let value=(fallbackAt>=0?rgb[fallbackAt+ch]:part.base[ch])*fallback;
          for(let v=0;v<4;v++)if(weight[v])value+=rgb[pixelIndex[v]+ch]*weight[v];
          data[n+ch]=value/(sum+fallback);
        }
      });
    }
    for(let y=ty-2;y<=ty+th+1;y++)for(let x=tx-2;x<=tx+tw+1;x++) {
      if(x>tx&&x<tx+tw-1&&y>ty&&y<ty+th-1)continue;
      const a=4*(y*atlasSize+x),b=4*(Math.max(ty+1,Math.min(ty+th-2,y))*atlasSize+Math.max(tx+1,Math.min(tx+tw-2,x)));
      for(let ch=0;ch<4;ch++)data[a+ch]=data[b+ch];
    }
  }
  // Refine the one baked map by comparing its actual visible texels to the
  // four photographs. No material or UV coordinates change with the camera.
  // Exclude silhouette/background disagreements and moving hat accessories.
  const observations=[];
  for(let v=0;v<4;v++){
    const a=uvw[v];
    for(const {part,begin,end} of ranges){
      if(['Pompom','Snowflake'].includes(part.name))continue;
      for(let q=begin;q<end;q+=3){
        const i=idx[q],j=idx[q+1],k=idx[q+2];
        triangle(a[i*3],a[i*3+1],a[j*3],a[j*3+1],a[k*3],a[k*3+1],W,H,(x,y,b,c,d)=>{
          const n=y*W+x,depth=b*a[i*3+2]+c*a[j*3+2]+d*a[k*3+2];
          if(Math.abs(depth-Z[v][n])>.025 || rgb[n*4+2]-rgb[n*4]>12)return;
          if(part.name==='Coat' && coatSample(v,x,y)!==null)return;
          if((part.rig==='finger'||part.rig==='hand')&&(rgb[n*4+1]>106||rgb[n*4]-rgb[n*4+1]<10))return;
          if(v===2 && ((x-928)**2/(40*40)+(y-200)**2/(45*45)<1))return;
          if((v===0 && x>250&&x<306||v===1&&x>480&&x<529) && y>253&&y<309)return;
          const nx=b*N[i*3]+c*N[j*3]+d*N[k*3],nz=b*N[i*3+2]+c*N[j*3+2]+d*N[k*3+2];
          const dir=[nz,nx,-nz,-nx][v];if(dir<.24)return;
          const u=(b*U[i*2]+c*U[j*2]+d*U[k*2])*atlasSize-.5;
          const vv=(1-b*U[i*2+1]-c*U[j*2+1]-d*U[k*2+1])*atlasSize-.5;
          const xx=Math.floor(u),yy=Math.floor(vv);
          observations.push([yy*atlasSize+xx,u-xx,vv-yy,n*4,Math.pow(dir,3)]);
        });
      }
    }
  }
  const size=atlasSize*atlasSize,den=new Float32Array(size),res=new Float32Array(size*3);
  for(let pass=0;pass<4;pass++){
    res.fill(0);den.fill(0);
    for(const [a,u,v,px,w] of observations){
      const ids=[a,a+1,a+atlasSize,a+atlasSize+1],ws=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v];
      const err=[0,0,0];
      for(let ch=0;ch<3;ch++){
        let current=0;
        for(let l=0;l<4;l++)current+=data[ids[l]*4+ch]*ws[l];
        err[ch]=Math.max(-30,Math.min(30,rgb[px+ch]-current));
      }
      for(let l=0;l<4;l++){
        const n=ids[l],factor=ws[l]*w;den[n]+=factor;
        for(let ch=0;ch<3;ch++)res[n*3+ch]+=factor*err[ch];
      }
    }
    for(let n=0;n<size;n++){
      if(den[n]<.01)continue;
      for(let ch=0;ch<3;ch++)data[n*4+ch]+=.73*res[n*3+ch]/(den[n]+.06);
    }
  }
  output.putImageData(pixels,0,0);
  const texture=new T.CanvasTexture(out);texture.colorSpace=T.SRGBColorSpace;texture.name='SantaAtlas';
  return texture;
}
