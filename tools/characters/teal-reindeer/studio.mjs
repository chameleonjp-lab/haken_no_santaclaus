import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function inspect(url) {
  const source = await fetch(new URL('./cameras.json', import.meta.url)).then(r => r.json());
  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;
  model.updateMatrixWorld(true);
  let mesh;
  model.traverse(o => { if (o.isSkinnedMesh) mesh = o; });
  if (!mesh || mesh.skeleton.bones.length !== 33) throw Error('Missing armature');
  const g = mesh.geometry, bones = mesh.skeleton.bones, point = new T.Vector3();
  const pos = g.attributes.position, joints = g.attributes.skinIndex, weights = g.attributes.skinWeight;
  const samples = bones.map(() => []);
  let restError = 0;
  const rest = new T.Vector3();
  for (let i = 0; i < pos.count; i++) {
    restError = Math.max(restError, mesh.getVertexPosition(i,point).distanceTo(rest.fromBufferAttribute(pos,i)));
    for (let k = 0; k < 4; k++) {
      if (weights.getComponent(i,k) > .4) samples[joints.getComponent(i,k)].push(i);
    }
  }
  if (restError > 1e-5) throw Error('Rest pose moved');

  function displacement(ids) {
    let max = 0;
    for (let j = 0; j < ids.length; j += Math.max(1,Math.floor(ids.length/200))) {
      const i = ids[j];
      max = Math.max(max, mesh.getVertexPosition(i,point).distanceTo(rest.fromBufferAttribute(pos,i)));
    }
    return max;
  }
  const probes = bones.map((bone,i) => {
    bone.rotation.x = .24;
    model.updateMatrixWorld(true);
    const moved = displacement(samples[i]);
    let opposite = 0;
    if (/^(Fore|Hind)/.test(bone.name)) {
      const other = bone.name.endsWith('L') ? 'R' : 'L';
      const prefix = bone.name.startsWith('Fore') ? 'Fore' : 'Hind';
      opposite = displacement(samples[bones.findIndex(b => b.name === prefix+'Hoof'+other)]);
    }
    bone.rotation.x = 0;
    model.updateMatrixWorld(true);
    if (moved < .0005 || opposite > 1e-5) throw Error('Bad joint response: '+bone.name);
    return { name:bone.name, maxMotionM:+moved.toFixed(6), oppositeHoofMotionM:+opposite.toFixed(8) };
  });

  const renderer = new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(1);
  renderer.setSize(source.width, source.height, false);
  renderer.setClearColor(0,0);
  const scene = new T.Scene();
  scene.add(model);
  const floor = model.userData.sourceFloorM ?? mesh.userData.sourceFloorM;
  if (!Number.isFinite(floor)) throw Error('Missing source camera ground alignment');
  function take(i) {
    const [angle,elevation,scale,ox,oy] = source.cameras[i];
    const [left,top] = source.offset[i];
    const unit = source.units/scale, cx=ox-left, cy=oy-top;
    const camera = new T.OrthographicCamera(-cx*unit,(source.width-cx)*unit,cy*unit,(cy-source.height)*unit,.01,18);
    const target = new T.Vector3(0,-floor,0);
    const dir = new T.Vector3(Math.cos(angle)*Math.cos(elevation),Math.sin(elevation),Math.sin(angle)*Math.cos(elevation));
    camera.position.copy(target).addScaledVector(dir,7);
    camera.lookAt(target);
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
  }
  const stills = [0,1,2,3].map(take);

  const overlay = new T.Group();
  scene.add(overlay);
  for (const bone of bones) {
    const side = bone.name.endsWith('L') ? 0x39c9c7 : bone.name.endsWith('R') ? 0xaa78eb : 0xffae44;
    const material = new T.MeshBasicMaterial({color:side,depthTest:false,depthWrite:false});
    const end = bone.getWorldPosition(new T.Vector3());
    const pivot = new T.Mesh(new T.SphereGeometry(.016,9,6),material);
    pivot.position.copy(end); pivot.renderOrder=10; overlay.add(pivot);
    if (!bone.parent.isBone) continue;
    const start = bone.parent.getWorldPosition(new T.Vector3());
    const delta = end.clone().sub(start);
    const link = new T.Mesh(new T.CylinderGeometry(.006,.010,delta.length(),6),material);
    link.position.copy(start).lerp(end,.5);
    link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    link.renderOrder=9;overlay.add(link);
  }
  const rig = [take(0),take(1)];
  scene.remove(overlay);
  const clip = T.AnimationClip.findByName(gltf.animations,'Trot');
  if (!clip?.tracks.length) throw Error('Trot clip missing');
  const mixer = new T.AnimationMixer(model);
  mixer.clipAction(clip).play();
  const hoofIds = ['ForeHoofL','ForeHoofR','HindHoofL','HindHoofR'].map(name => samples[bones.findIndex(b=>b.name===name)]);
  const poses = [], hoofMotion = [0,0,0,0];
  for (const phase of [.125,.375,.625,.875]) {
    mixer.setTime(clip.duration*phase);model.updateMatrixWorld(true);
    poses.push(take(0));
    hoofIds.forEach((s,i)=>{hoofMotion[i]=Math.max(hoofMotion[i],displacement(s));});
  }
  if (hoofMotion.some(m=>m<.01)) throw Error('A hoof did not travel during trot');
  const seamError = Math.max(...clip.tracks.map(t => Math.max(...Array.from(t.values.slice(0,4),(v,k)=>Math.abs(v-t.values[t.values.length-4+k])))));
  if (seamError > 1e-6) throw Error('Loop endpoints differ');
  renderer.dispose();
  return {stills, rig, poses, report:{restErrorM:restError,probes,clip:clip.name,duration:clip.duration,hoofMotionM:hoofMotion,seamError}};
}
