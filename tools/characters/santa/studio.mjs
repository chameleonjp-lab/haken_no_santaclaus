import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {buildSanta} from './model.mjs';
import {paint} from './paint.mjs';
import {fit} from './fit.mjs';
import {joints,toWorld} from './rig.mjs';
import {scale,centers,floor} from './shape.mjs';
const width=[420,320,440,356],starts=[0,420,740,1180];
let sharedRenderer;
function renderView(object,turn,w,h,cx,cy,bg=null,rig=false){
  const scene=new T.Scene();scene.add(object);scene.add(new T.AmbientLight(0xffffff,Math.PI));
  if(bg!==null)scene.background=new T.Color(bg);
  const renderer=sharedRenderer ||= new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.setClearColor(0,0);
  const camera=new T.OrthographicCamera(-cx*scale,(w-cx)*scale,cy*scale,(cy-h)*scale,.01,20);
  camera.position.set(Math.sin(turn)*6,0,Math.cos(turn)*6);camera.lookAt(0,0,0);
  let helper;
  if(rig){helper=new T.SkeletonHelper(object);helper.material.depthTest=false;helper.renderOrder=2;scene.add(helper);}
  renderer.render(scene,camera);
  const png=renderer.domElement.toDataURL('image/png').split(',')[1];
  object.removeFromParent();helper?.dispose();
  return png;
}
function shots(model){
  return width.map((w,v)=>renderView(model,v*Math.PI/2,w,864,centers[v]-starts[v],floor));
}
export async function author(){
  const {group,mesh,ranges}=buildSanta();
  console.info('Fitting the four outlines');
  await fit(group,mesh);
  console.info('Painting diffuse atlas');
  mesh.material.map=await paint(mesh,ranges);mesh.material.needsUpdate=true;
  console.info('Rendering authored scene');
  const stills=shots(group);
  const bytes=await new GLTFExporter().parseAsync(group,{binary:true});
  const url=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob([bytes]));});
  return {stills,glb:url.split(',')[1]};
}
export async function inspect(url){
  const {scene}=await new GLTFLoader().loadAsync(url);
  scene.updateMatrixWorld(true);
  let mesh;scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;});
  if(!mesh)throw Error('Missing skinned body');
  const g=mesh.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  const v=new T.Vector3(),rest=new T.Vector3(),totals=new Float64Array(joints.length);
  let bindError=0,weightError=0;
  for(let i=0;i<p.count;i++){
    rest.fromBufferAttribute(p,i);mesh.getVertexPosition(i,v);bindError=Math.max(bindError,rest.distanceTo(v));
    let s=0;for(let c=0;c<4;c++){const w=sw.getComponent(i,c),id=si.getComponent(i,c);
      if(id>=joints.length||w<0||!Number.isFinite(w))throw Error('Invalid skin weight');
      totals[id]+=w;s+=w;
    }weightError=Math.max(weightError,Math.abs(s-1));
  }
  const checks=[],ray=new T.Raycaster(),partMeshes=new Map();
  const authoring=buildSanta();
  // The exporter keeps vertex/index order. Test against the triangles loaded
  // from the GLB, one intended closed shell at a time, ignoring other clothes.
  const sourceIndex=authoring.mesh.geometry.index.array;
  if(!g.index.array.every((v,i)=>v===sourceIndex[i]))throw Error('Unexpected triangle order');
  for(const {part,begin,end} of authoring.ranges){
    const shell=new T.BufferGeometry();shell.setAttribute('position',p);
    shell.setIndex(new T.BufferAttribute(g.index.array.slice(begin,end),1));
    partMeshes.set(part.name,new T.Mesh(shell,new T.MeshBasicMaterial({side:T.DoubleSide})));
  }
  function shellNames(name) {
    if(['Pelvis','Spine','Chest','Neck'].includes(name)||name.startsWith('Clavicle'))return ['Coat','Collar'];
    if(name==='Head')return ['Head'];
    if(name.startsWith('Beard'))return ['Beard'];
    if(name==='Pompom')return ['Pompom'];
    if(name.startsWith('Hat'))return ['Cap','CapTail'];
    const side=name.slice(-2),first=name.slice(0,-2);
    const type={UpperArm:'Sleeve',Forearm:'Sleeve',Hand:'Palm',Thigh:'Trouser',Shin:'Trouser',Foot:'Boot',Toe:'Boot'}[first]||first.replace(/[123]$/,'');
    return [type+side];
  }
  for(const j of joints){
    const bone=scene.getObjectByName(j.name);bone.getWorldPosition(v);
    const delta=v.distanceTo(new T.Vector3().fromArray(toWorld(j.point)));
    const shellChecks=shellNames(j.name).map(name=>{
      const target=partMeshes.get(name);let exits=0;
      for(const axis of [[1,.011,.003],[-1,.004,.01],[.006,1,.003],[.002,-1,.007],[.004,.007,1],[.003,.01,-1]]){
        const dir=new T.Vector3(...axis).normalize();ray.set(v,dir);
        const hits=ray.intersectObject(target,false).map(h=>h.distance);
        const unique=hits.filter((d,i)=>i===0||d-hits[i-1]>1e-7);
        if(unique.length%2===1)exits++;
      }
      return {name,insideDirections:exits};
    });
    const parent=bone.parent.isBone?bone.parent.name:null;
    if(parent!==j.parent)throw Error('Hierarchy mismatch '+j.name);
    checks.push({name:j.name,parent,landmarkAdjustmentM:delta,shellChecks,
      insideExpectedShell:shellChecks.some(s=>s.insideDirections===6),influence:Math.round(totals[mesh.skeleton.bones.indexOf(bone)]*100)/100});
  }
  const stills=shots(scene),angles=[.68,2.38,3.85,5.48].map(a=>renderView(scene,a,500,864,250,floor));
  const skeleton=renderView(scene,0,420,864,205.5,floor,null,true);
  const motion=[];
  const probeNames=['Forearm_L','Forearm_R','Shin_L','Shin_R','Hand_L','Toe_L','Index2_L','HatMid','BeardTip'];
  for(const name of probeNames){
    const b=scene.getObjectByName(name),bi=mesh.skeleton.bones.indexOf(b);
    const subset=[];for(let i=0;i<p.count;i++)for(let k=0;k<4;k++)if(si.getComponent(i,k)===bi&&sw.getComponent(i,k)>.25){subset.push(i);break;}
    b.rotation.x=.45;scene.updateMatrixWorld(true);
    let max=0;for(const i of subset)max=Math.max(max,mesh.getVertexPosition(i,v).distanceTo(rest.fromBufferAttribute(p,i)));
    motion.push({name,weightedVertices:subset.length,maxDisplacementM:max});
    b.rotation.set(0,0,0);scene.updateMatrixWorld(true);
  }
  for(const [name,axis,value] of [['UpperArm_L','x',-.75],['Forearm_L','x',-.85],['UpperArm_R','x',.27],['Thigh_R','x',-.35],['Shin_R','x',.52],['HatMid','z',-.18],['BeardTip','x',-.15]]){
    scene.getObjectByName(name).rotation[axis]=value;
  }
  for(const d of ['Thumb','Index','Middle','Ring','Little'])for(const n of [1,2,3])scene.getObjectByName(d+n+'_L').rotation.z=.24;
  const pose=renderView(scene,.55,500,864,250,floor);
  return {stills,angles,skeleton,pose,checks,motion,bindError,weightError,vertices:p.count,triangles:g.index.count/3};
}
