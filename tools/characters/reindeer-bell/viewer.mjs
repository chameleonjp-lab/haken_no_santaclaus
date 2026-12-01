import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const payload=JSON.parse(document.querySelector('#asset').textContent);
const bytes=(s)=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0)).buffer;
const canvas=document.querySelector('canvas');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
renderer.setClearColor(0xaab6ce,1);
const geometry=new T.BufferGeometry();
for(const [name,itemSize] of [['position',3],['normal',3],['uv',2]]){
 geometry.setAttribute(name,new T.BufferAttribute(new Float32Array(bytes(payload[name])),itemSize));
}
geometry.setIndex(new T.BufferAttribute(new Uint32Array(bytes(payload.index)),1));
const map=await new T.TextureLoader().loadAsync('data:image/jpeg;base64,'+payload.texture);
map.colorSpace=T.SRGBColorSpace;map.anisotropy=renderer.capabilities.getMaxAnisotropy();
const material=new T.MeshStandardMaterial({map,roughness:.95,metalness:0,side:T.DoubleSide});
const deer=new T.Mesh(geometry,material);deer.name='ReindeerBellHarness';
const scene=new T.Scene();scene.add(deer,new T.AmbientLight(0xffffff,Math.PI));
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
const controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.enablePan=false;
controls.minZoom=.55;controls.maxZoom=5;
const focus=new T.Vector3(-.06,1.07,0);
function orientation(v){
 const [yaw,pitch,roll]=payload.cameras[v];
 const right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 const down=new T.Vector3(Math.sin(yaw)*Math.sin(pitch),-Math.cos(pitch),Math.cos(yaw)*Math.sin(pitch));
 const depth=new T.Vector3().crossVectors(down,right);
 const u=right.clone().multiplyScalar(Math.cos(roll)).addScaledVector(down,Math.sin(roll));
 const up=right.multiplyScalar(Math.sin(roll)).addScaledVector(down,-Math.cos(roll));
 return {u,up,depth};
}
function viewport(w,h){
 renderer.setSize(w,h,false);const hh=1.20*Math.max(1,1.12/(w/h)),hw=hh*w/h;
 Object.assign(camera,{left:-hw,right:hw,top:hh,bottom:-hh});camera.updateProjectionMatrix();
}
function draw(){renderer.render(scene,camera);}
function select(v){
 const {depth}=orientation(v);camera.up.set(0,1,0);camera.zoom=1;camera.position.copy(focus).addScaledVector(depth,7);
 controls.target.copy(focus);controls.update();camera.updateProjectionMatrix();draw();
}
function resize(){viewport(canvas.clientWidth,canvas.clientHeight);draw();}
controls.addEventListener('change',draw);
const observer=new ResizeObserver(resize);observer.observe(canvas);
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>select(Number(b.dataset.view));
document.querySelector('#mesh').onclick=e=>{material.wireframe=!material.wireframe;e.currentTarget.setAttribute('aria-pressed',String(material.wireframe));draw();};
select(0);resize();
window.reindeer={shot(v){
 observer.disconnect();renderer.setPixelRatio(1);renderer.setSize(500,500,false);renderer.setClearColor(0,0);material.wireframe=false;
 const {u,up,depth}=orientation(v),[, , ,zoom,x,y]=payload.cameras[v],s=.005/zoom;
 Object.assign(camera,{left:-x*s,right:(500-x)*s,top:y*s,bottom:(y-500)*s,zoom:1});
 camera.position.copy(depth).multiplyScalar(7);
 camera.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,up,depth));camera.updateProjectionMatrix();draw();
 return canvas.toDataURL('image/png').split(',')[1];
},angle(yaw){
 observer.disconnect();renderer.setPixelRatio(1);renderer.setSize(500,500,false);renderer.setClearColor(0xaab6ce,1);
 Object.assign(camera,{left:-1.25,right:1.25,top:1.25,bottom:-1.25,zoom:1});
 camera.position.copy(focus).add(new T.Vector3(Math.sin(yaw)*6,1.2,Math.cos(yaw)*6));camera.up.set(0,1,0);camera.lookAt(focus);camera.updateProjectionMatrix();draw();return canvas.toDataURL('image/png').split(',')[1];
}};
