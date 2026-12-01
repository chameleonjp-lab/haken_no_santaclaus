// Serve the repo root and import this module in a browser configured with the project's Three.js import map.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createReindeer } from './approved-surface.js';

const assetURL = new URL('../../../public/models/broad-antler-reindeer.glb', import.meta.url);
const local = name => new URL(name, import.meta.url);
const check = (ok, message) => { if (!ok) throw new Error(message); };
const v = new THREE.Vector3(), rest = new THREE.Vector3();

export async function inspect() {
  const [asset, source, texture, cameras] = await Promise.all([
    new GLTFLoader().loadAsync(assetURL.href),
    fetch(local('surface.bin')).then(r => r.arrayBuffer()),
    new THREE.TextureLoader().loadAsync(local('coat.jpg').href),
    fetch(local('cameras.json')).then(r => r.json()),
  ]);
  const approved = createReindeer(THREE, source, texture);
  const meshes = [];
  asset.scene.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  check(meshes.length === 1, 'Expected one skinned surface');
  const mesh = meshes[0], geometry = mesh.geometry, bones = mesh.skeleton.bones;
  const position = geometry.getAttribute('position'), weight = geometry.getAttribute('skinWeight');
  const skinIndex = geometry.getAttribute('skinIndex');
  const bone = name => { const b = bones.find(o => o.name === name); check(b, name); return b; };
  const report = { joints: bones.length, vertices: position.count, triangles: geometry.index.count / 3 };
  check(report.joints === 36 && report.vertices === 29542 && report.triangles === 46268, 'Unexpected asset dimensions');
  check(geometry.index.array.every((x,i) => x === approved.geometry.index.array[i]), 'Changed triangles');
  check(position.array.every((x,i) => x === approved.geometry.attributes.position.array[i]), 'Changed positions');
  const update = () => { asset.scene.updateMatrixWorld(true); mesh.skeleton.update(); };
  update();
  let maxRest = 0, maxWeightError = 0;
  const usage = Array(bones.length).fill(0);
  for (let i = 0; i < position.count; i++) {
    let sum = 0;
    for (let j = 0; j < 4; j++) {
      const id = skinIndex.getComponent(i,j), w = weight.getComponent(i,j);
      check(id < bones.length && w >= 0 && Number.isFinite(w), 'Invalid weights');
      sum += w; usage[id] += w;
    }
    maxWeightError = Math.max(maxWeightError, Math.abs(1-sum));
    maxRest = Math.max(maxRest, mesh.getVertexPosition(i,v).distanceTo(rest.fromBufferAttribute(position,i)));
  }
  check(maxRest < 1e-6 && maxWeightError < 1e-6 && usage.every(n=>n>0), 'Bind pose or unused joint');
  report.maxRestDisplacementMeters = maxRest;
  report.maxWeightSumError = maxWeightError;

  // Manipulate one limb at a time; verify the rest of the hooves stay at their original positions.
  report.isolatedJoints = [];
  const controlled = [
    ...['L','R'].flatMap(side => ['Fore','Hind'].map(limb => ({
      name: (limb==='Fore'?'ForeElbow':'HindStifle')+'_'+side, axis:'z',
      target: i => {
        rest.fromBufferAttribute(position,i);
        return rest.y < .095 && (rest.z > 0) === (side==='L') && (rest.x < .1) === (limb==='Fore');
      }, fixed: i => position.getY(i)<.095,
    }))),
    {name:'NeckBase',axis:'y',target:i=>i>=18817&&i<23965,fixed:i=>position.getY(i)<.2},
    {name:'TailBase',axis:'z',target:i=>i>=27295,fixed:i=>i<18817},
    ...['L','R'].map(side=>({name:'Ear_'+side,axis:'x',target:i=>i<18817 && position.getY(i)>1.72 &&
      position.getZ(i)*(side==='L'?1:-1)>.29, fixed:i=>i>=18817&&i<23965})),
    ...['Center','L','R'].map(side=>({name:'Bell_'+side,axis:'z',
      target:i=>i>=23965&&i<27295&&
        (side==='Center'?position.getY(i)<.97:position.getY(i)>=.97 && (position.getZ(i)>0)===(side==='L')),
      fixed:i=>true})),
  ];
  for (const item of controlled) {
    const joint = bone(item.name); joint.rotation[item.axis] = .32; update();
    let moved=0, maxMoved=0, maxFixed=0;
    for(let i=0;i<position.count;i++){
      const delta=mesh.getVertexPosition(i,v).distanceTo(rest.fromBufferAttribute(position,i));
      if(item.target(i)){ maxMoved=Math.max(maxMoved,delta); if(delta>.001) moved++; }
      else if(item.fixed(i)) maxFixed=Math.max(maxFixed,delta);
    }
    check(maxMoved>.01 && moved>10 && maxFixed<1e-5, 'Deformation leaked or did not move: '+item.name);
    report.isolatedJoints.push({joint:item.name,movedVertices:moved,maxMovedMeters:maxMoved,maxFixedMeters:maxFixed});
    joint.rotation.set(0,0,0); update();
  }
  const scene = new THREE.Scene(); scene.background=new THREE.Color(0xa8b8d2);
  scene.add(new THREE.AmbientLight(0xffffff,Math.PI),asset.scene,approved);
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(1); renderer.outputColorSpace=THREE.SRGBColorSpace;
  const camera=new THREE.OrthographicCamera(-2,2,2,-2,.01,50);
  function view(index) {
    const c=cameras[index],height=index<2?480:512,unit=.0055;
    renderer.setSize(768,height,false);
    camera.left=-c.origin[0]*unit/c.scale; camera.right=(768-c.origin[0])*unit/c.scale;
    camera.top=c.origin[1]*unit/c.scale; camera.bottom=(c.origin[1]-height)*unit/c.scale;
    camera.position.fromArray(c.matrix[2]).multiplyScalar(10);camera.up.fromArray(c.matrix[1]).multiplyScalar(-1);
    camera.lookAt(0,0,0);camera.updateProjectionMatrix();
  }
  function capture(i, sourceOnly=false) {
    asset.scene.visible=!sourceOnly;approved.visible=sourceOnly;
    view(i);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');
  }
  const fourViews=cameras.map((_,i)=>capture(i));
  const before=cameras.map((_,i)=>capture(i,true));
  const skeleton=new THREE.Group();
  for(const child of bones){
    if(!child.parent?.isBone)continue;
    const a=child.parent.getWorldPosition(new THREE.Vector3()), b=child.getWorldPosition(new THREE.Vector3());
    const d=b.clone().sub(a), color=child.name.endsWith('_L')?0xffae31:child.name.endsWith('_R')?0x537deb:0x169c91;
    const mat=new THREE.MeshBasicMaterial({color,depthTest:false,depthWrite:false});
    const line=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,d.length(),8),mat);
    line.position.copy(a).lerp(b,.5);line.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.020,12,8),mat);dot.position.copy(b);
    line.renderOrder=2;dot.renderOrder=3;skeleton.add(line,dot);
  }
  scene.add(skeleton);const joints=cameras.map((_,i)=>capture(i));skeleton.visible=false;
  const poses=[];
  for(const pose of [
    {view:0,rotation:{NeckBase:['y',-.22],Head:['z',-.11],Ear_L:['x',-.30],Ear_R:['x',.23]}},
    {view:1,rotation:{ForeShoulder_L:['z',-.29],ForeElbow_L:['z',.65],ForeCarpus_L:['z',.24],
      HindHip_R:['z',.23],HindStifle_R:['z',-.43],HindHock_R:['z',.30]}},
    {view:2,rotation:{TailBase:['x',.56],TailMid:['x',.25],Bell_L:['z',.24]}},
    {view:3,rotation:{ForeShoulder_R:['z',.35],ForeElbow_R:['z',.2],HindHip_L:['z',-.24],
      HindStifle_L:['z',-.38],HindHock_L:['z',.39],NeckUpper:['z',-.12]}},
  ]){
    for(const b of bones)b.rotation.set(0,0,0);
    for(const [name,[axis,angle]] of Object.entries(pose.rotation))bone(name).rotation[axis]=angle;
    update();poses.push(capture(pose.view));
  }
  renderer.dispose();
  return {report,fourViews,before,joints,poses};
}
