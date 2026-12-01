// Verify the actual GLB with Three.js, without adding game dependencies.
// node tools/characters/verify_krampus.mjs --three-root /tmp/santa-krampus-runtime/node_modules/three
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const option = process.argv.indexOf('--three-root');
assert(option >= 0 && process.argv[option + 1], 'Provide --three-root for the installed Three.js package');
const threeRoot = resolve(process.argv[option + 1]);
const THREE = await import(pathToFileURL(join(threeRoot, 'build/three.module.js')).href);
const { GLTFLoader } = await import(pathToFileURL(join(threeRoot, 'examples/jsm/loaders/GLTFLoader.js')).href);
const file = join(root, 'public/models/krampus.glb');
const bytes = readFileSync(file);
const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
const gltf = await new GLTFLoader().parseAsync(buffer, '');
const expected = { idle: 2.4, approach: 1.2, telegraph: 0.9, lunge: 0.6, steal: 1.2, retreat: 1.4 };
assert.deepEqual(gltf.animations.map(c => c.name).sort(), Object.keys(expected).sort());
const rigRoot = gltf.scene.getObjectByName('Root');
const rightHand = gltf.scene.getObjectByName('GrabSocket_R');
const leftHand = gltf.scene.getObjectByName('GrabSocket_L');
assert(rigRoot && rightHand && leftHand, 'Root and both grip sockets must load');
const meshes = [];
const bones = [];
gltf.scene.traverse(object => {
  if (object.isSkinnedMesh) meshes.push(object);
  if (object.isBone) bones.push(object);
});
assert(meshes.length > 0 && bones.length === 47, 'Expected a skinned model with 47 bones');
for (const mesh of meshes) {
  for (const attribute of Object.values(mesh.geometry.attributes)) {
    for (const value of attribute.array) assert(Number.isFinite(value), 'Geometry must be finite');
  }
  assert(mesh.skeleton.bones.length === 47);
}

const mixer = new THREE.AnimationMixer(gltf.scene);
const rootPose = [...rigRoot.position.toArray(), ...rigRoot.quaternion.toArray(), ...rigRoot.scale.toArray()];
const clips = [];
const animatedBounds = new THREE.Box3();
for (const clip of gltf.animations) {
  assert(clip.validate(), 'AnimationClip.validate failed: ' + clip.name);
  assert(Math.abs(clip.duration - expected[clip.name]) < 0.00001, 'Unexpected duration: ' + clip.name);
  mixer.stopAllAction();
  const action = mixer.clipAction(clip).reset().setLoop(THREE.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  const poses = { right: [], left: [] };
  for (const fraction of [0, 0.25, 0.5, 0.75, 0.99999]) {
    mixer.setTime(clip.duration * fraction);
    gltf.scene.updateMatrixWorld(true);
    const currentRoot = [...rigRoot.position.toArray(), ...rigRoot.quaternion.toArray(), ...rigRoot.scale.toArray()];
    currentRoot.forEach((value, i) => assert(Math.abs(value - rootPose[i]) < 0.00001, 'Root motion: ' + clip.name));
    for (const bone of bones) assert(bone.matrixWorld.elements.every(Number.isFinite));
    for (const mesh of meshes) {
      mesh.skeleton.update();
      mesh.computeBoundingBox();
      assert(!mesh.boundingBox.isEmpty());
      const worldBox = mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
      assert([...worldBox.min.toArray(), ...worldBox.max.toArray()].every(Number.isFinite));
      animatedBounds.union(worldBox);
    }
    poses.right.push(rightHand.getWorldPosition(new THREE.Vector3()).toArray());
    poses.left.push(leftHand.getWorldPosition(new THREE.Vector3()).toArray());
  }
  for (const [hand, samples] of Object.entries(poses)) {
    assert(samples.some(p => p.some((v, i) => Math.abs(v - samples[0][i]) > 0.0001)), hand + ' hand must animate: ' + clip.name);
  }
  clips.push({ name: clip.name, duration: clip.duration, tracks: clip.tracks.length, sampledPoses: poses.right.length });
}

mixer.stopAllAction();
const telegraph = mixer.clipAction(gltf.animations.find(c => c.name === 'telegraph')).reset().setDuration(1.5).play();
mixer.update(0); // Effective speed is evaluated during mixer updates.
assert(Math.abs(telegraph.getEffectiveTimeScale() - 0.6) < 0.00001);
mixer.update(0.2);
assert(Math.abs(telegraph.time - 0.12) < 0.00001);
const pausedAt = mixer.time;
const pausedActionAt = telegraph.time;
mixer.timeScale = 0;
mixer.update(1);
assert.equal(mixer.time, pausedAt);
assert.equal(telegraph.time, pausedActionAt);
mixer.timeScale = 1;
mixer.update(0.1);
assert(mixer.time > pausedAt);
const lunge = mixer.clipAction(gltf.animations.find(c => c.name === 'lunge')).reset().setDuration(0.5).play();
mixer.update(0);
assert(Math.abs(lunge.getEffectiveTimeScale() - 1.2) < 0.00001);
mixer.stopAllAction();
mixer.uncacheRoot(gltf.scene);
for (const clip of gltf.animations) assert.equal(mixer.existingAction(clip), null);

const materials = new Set();
for (const mesh of meshes) {
  mesh.geometry.dispose();
  for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(material);
}
for (const material of materials) material.dispose();
const result = {
  model: 'public/models/krampus.glb',
  sha256: createHash('sha256').update(bytes).digest('hex'),
  fileBytes: bytes.length,
  threeVersion: JSON.parse(readFileSync(join(threeRoot, 'package.json'), 'utf8')).version,
  environment: 'Node.js; GLTFLoader and AnimationMixer; no WebGL rendering or iPhone measurement',
  skinnedMeshes: meshes.length,
  bones: bones.length,
  materialCount: materials.size,
  clips,
  animatedBounds: { min: animatedBounds.min.toArray(), max: animatedBounds.max.toArray() },
  checks: { loading: true, finiteGeometry: true, clipsValid: true, sampledBoneTransformsFinite: true,
    noRootMotion: true, socketsAnimate: true, durationScaling: true, pauseResume: true, mixerUncache: true },
};
writeFileSync(join(root, 'docs/krampus-three-validation.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
