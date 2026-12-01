import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function check(value, message) {
  if (!value) throw new Error(message);
}

export async function inspect(cameras) {
  const asset = await new GLTFLoader().loadAsync('/asset.glb');
  const mesh = asset.scene.getObjectByName('ReindeerBellMesh');
  check(mesh?.isSkinnedMesh, 'Expected a skinned reindeer');
  const { bones } = mesh.skeleton;
  const { geometry } = mesh;
  const { parts } = mesh.userData;
  const byName = new Map(parts.map(p => [p.name, p]));
  const attr = geometry.attributes;
  const pos = new T.Vector3();
  const memberships = new Map(bones.map(b => [b.name, 0]));
  let bindError = 0;
  let weightError = 0;
  asset.scene.updateMatrixWorld(true);
  for (let i = 0; i < attr.position.count; i++) {
    const original = pos.fromBufferAttribute(attr.position, i).clone();
    bindError = Math.max(bindError, mesh.getVertexPosition(i, pos).distanceTo(original));
    let sum = 0;
    for (let c = 0; c < 4; c++) {
      const index = attr.skinIndex.getComponent(i, c);
      const weight = attr.skinWeight.getComponent(i, c);
      check(index < bones.length && weight >= 0, 'Invalid bone influence');
      if (weight) memberships.set(bones[index].name, memberships.get(bones[index].name) + 1);
      sum += weight;
    }
    weightError = Math.max(weightError, Math.abs(sum - 1));
  }
  check(bindError < 1e-5 && weightError < 1e-5, 'Rest pose or weights changed');
  check(Math.min(...memberships.values()) > 0, 'Unused joint');

  // Test the exported joint against its designated triangle surface. Two rays
  // avoid confusing a bounding-box match or the opposite leg with containment.
  const probe = new T.Mesh(geometry.clone(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const expectedParent = { Pelvis: null, Spine: 'Pelvis', Chest: 'Spine', Neck: 'Chest',
    UpperNeck: 'Neck', Head: 'UpperNeck', TailBase: 'Pelvis', TailTip: 'TailBase',
    ChestBell: 'Chest', SideBellL: 'Chest', SideBellR: 'Chest' };
  for (const side of ['L', 'R']) {
    expectedParent['Ear' + side] = 'Head';
    for (const [parent, chain] of [
      ['Chest', ['Scapula','Shoulder','Elbow','Carpus','ForeFetlock','ForeHoof']],
      ['Pelvis', ['Hip','Stifle','Hock','HindFetlock','HindHoof']],
    ]) {
      chain.forEach((n, i) => { expectedParent[n + side] = i ? chain[i - 1] + side : parent; });
    }
  }
  check(bones.length === Object.keys(expectedParent).length, 'Unexpected joint count');
  const locations = [];
  const ray = new T.Raycaster();
  for (const bone of bones) {
    const point = bone.getWorldPosition(new T.Vector3());
    const parent = bone.parent?.isBone ? bone.parent.name : null;
    check(parent === expectedParent[bone.name], 'Parent mismatch for ' + bone.name);
    const part = byName.get(bone.userData.expectedPart);
    probe.geometry.setDrawRange(3 * part.first, 3 * part.count);
    const distances = [];
    for (const sign of [-1, 1]) {
      ray.set(point, new T.Vector3(.007, .003, sign).normalize());
      const hits = ray.intersectObject(probe, false).filter(h => h.distance > 1e-7);
      const unique = hits.filter((h, i) => !i || h.distance - hits[i - 1].distance > 1e-6);
      check(unique.length % 2 === 1, 'Joint outside ' + part.name + ': ' + bone.name);
      distances.push(unique[0].distance);
    }
    locations.push({ joint: bone.name, parent, part: part.name, point: point.toArray(),
      insideClearanceAlongTestRaysM: distances, weightedVertices: memberships.get(bone.name) });
  }
  probe.geometry.dispose();
  probe.material.dispose();

  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(500, 500, false);
  renderer.setClearColor(0, 0);
  mesh.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const scene = new T.Scene();
  scene.add(asset.scene, new T.AmbientLight(0xffffff, Math.PI));
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .01, 30);
  function cameraAt(v) {
    const [yaw, pitch, roll, zoom, x, y] = cameras[v];
    const right = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const down = new T.Vector3(Math.sin(yaw)*Math.sin(pitch), -Math.cos(pitch), Math.cos(yaw)*Math.sin(pitch));
    const depth = new T.Vector3().crossVectors(down, right);
    const u = right.clone().multiplyScalar(Math.cos(roll)).addScaledVector(down, Math.sin(roll));
    const up = right.multiplyScalar(Math.sin(roll)).addScaledVector(down, -Math.cos(roll));
    const scale = .005 / zoom;
    Object.assign(camera, { left: -x*scale, right: (500-x)*scale, top: y*scale, bottom: (y-500)*scale });
    camera.position.copy(depth).multiplyScalar(7);
    camera.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u, up, depth));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  const png = () => {
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
  };
  const shots = [];
  const overlays = [];
  for (let v = 0; v < 4; v++) {
    cameraAt(v);
    shots.push(png());
    overlays.push(locations.map(({ joint, parent, point }) => {
      const p = new T.Vector3(...point).project(camera);
      return { joint, parent, x: 250*(1+p.x), y: 250*(1-p.y), z: p.z };
    }));
  }
  const mixer = new T.AnimationMixer(asset.scene);
  const clip = T.AnimationClip.findByName(asset.animations, 'Walk');
  check(clip?.duration > 0, 'Missing Walk');
  mixer.clipAction(clip).play();
  const limbs = ['ForeHoofL','ForeHoofR','HindHoofL','HindHoofR'];
  const soles = Object.fromEntries(limbs.map(n => [n, []]));
  const frames = [];
  cameraAt(0);
  renderer.setClearColor(0xabb6cc, 1);
  for (let f = 0; f < 64; f++) {
    mixer.setTime(clip.duration * f / 64);
    asset.scene.updateMatrixWorld(true);
    for (const limb of limbs) {
      const part = byName.get(limb);
      let bottom = Infinity;
      for (let i = part.vertexStart; i < part.vertexStart + part.vertexCount; i++) {
        bottom = Math.min(bottom, mesh.getVertexPosition(i, pos).y);
      }
      soles[limb].push(bottom);
    }
    if (f % 2 === 0) frames.push(png());
  }
  const phases = [.25, .75, 0, .5];
  const gait = {};
  limbs.forEach((limb, i) => {
    const s = soles[limb];
    const stance = s.filter((_, f) => (f / 64 + phases[i]) % 1 <= .625);
    gait[limb] = { maxStanceGroundErrorM: Math.max(...stance.map(Math.abs)), maxLiftM: Math.max(...s) };
    check(gait[limb].maxStanceGroundErrorM < .004 && gait[limb].maxLiftM > .055,
      'Hoof contact or lift failed for ' + limb + ': ' + JSON.stringify(gait[limb]));
  });
  renderer.dispose();
  return { shots, frames, overlays, stats: { jointCount: bones.length,
    vertices: attr.position.count, triangles: geometry.index.count / 3,
    maxRestDisplacementM: bindError, maxWeightSumError: weightError,
    walkSamples: 64, durationSeconds: clip.duration, gait, locations } };
}
