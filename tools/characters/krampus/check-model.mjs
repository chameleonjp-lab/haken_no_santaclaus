import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
function assert(condition, message = "Model verification failed") {
  if (!condition) throw Error(message);
}
export async function inspect() {
  const gltf = await new GLTFLoader().loadAsync("/public/models/krampus.glb");
  const expected = {
    idle: 2.4,
    approach: 1.2,
    telegraph: 0.9,
    lunge: 0.6,
    steal: 1.2,
    retreat: 1.4,
  };
  assert(
    gltf.animations
      .map((c) => c.name)
      .sort()
      .join() === Object.keys(expected).sort().join(),
  );
  const rigRoot = gltf.scene.getObjectByName("Root");
  const rightHand = gltf.scene.getObjectByName("GrabSocket_R");
  const leftHand = gltf.scene.getObjectByName("GrabSocket_L");
  assert(
    rigRoot && rightHand && leftHand,
    "Root and both grip sockets must load",
  );
  const meshes = [];
  const bones = [];
  gltf.scene.traverse((object) => {
    if (object.isSkinnedMesh) meshes.push(object);
    if (object.isBone) bones.push(object);
  });
  assert(
    meshes.length > 0 && bones.length === 47,
    "Expected a skinned model with 47 bones",
  );
  for (const mesh of meshes) {
    for (const attribute of Object.values(mesh.geometry.attributes)) {
      for (const value of attribute.array)
        assert(Number.isFinite(value), "Geometry must be finite");
    }
    assert(mesh.skeleton.bones.length === 47);
  }

  const mixer = new THREE.AnimationMixer(gltf.scene);
  const rootPose = [
    ...rigRoot.position.toArray(),
    ...rigRoot.quaternion.toArray(),
    ...rigRoot.scale.toArray(),
  ];
  const clips = [];
  const animatedBounds = new THREE.Box3();
  for (const clip of gltf.animations) {
    assert(clip.validate(), "AnimationClip.validate failed: " + clip.name);
    assert(
      Math.abs(clip.duration - expected[clip.name]) < 0.00001,
      "Unexpected duration: " + clip.name,
    );
    mixer.stopAllAction();
    const action = mixer.clipAction(clip).reset().setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    const poses = { right: [], left: [] };
    for (const fraction of [0, 0.25, 0.5, 0.75, 0.99999]) {
      mixer.setTime(clip.duration * fraction);
      gltf.scene.updateMatrixWorld(true);
      const currentRoot = [
        ...rigRoot.position.toArray(),
        ...rigRoot.quaternion.toArray(),
        ...rigRoot.scale.toArray(),
      ];
      currentRoot.forEach((value, i) =>
        assert(
          Math.abs(value - rootPose[i]) < 0.00001,
          "Root motion: " + clip.name,
        ),
      );
      for (const bone of bones)
        assert(bone.matrixWorld.elements.every(Number.isFinite));
      for (const mesh of meshes) {
        mesh.skeleton.update();
        mesh.computeBoundingBox();
        assert(!mesh.boundingBox.isEmpty());
        const worldBox = mesh.boundingBox
          .clone()
          .applyMatrix4(mesh.matrixWorld);
        assert(
          [...worldBox.min.toArray(), ...worldBox.max.toArray()].every(
            Number.isFinite,
          ),
        );
        animatedBounds.union(worldBox);
      }
      poses.right.push(
        rightHand.getWorldPosition(new THREE.Vector3()).toArray(),
      );
      poses.left.push(leftHand.getWorldPosition(new THREE.Vector3()).toArray());
    }
    for (const [hand, samples] of Object.entries(poses)) {
      assert(
        samples.some((p) =>
          p.some((v, i) => Math.abs(v - samples[0][i]) > 0.0001),
        ),
        hand + " hand must animate: " + clip.name,
      );
    }
    clips.push({
      name: clip.name,
      duration: clip.duration,
      tracks: clip.tracks.length,
      sampledPoses: poses.right.length,
    });
  }

  mixer.stopAllAction();
  const telegraph = mixer
    .clipAction(gltf.animations.find((c) => c.name === "telegraph"))
    .reset()
    .setDuration(1.5)
    .play();
  mixer.update(0); // Effective speed is evaluated during mixer updates.
  assert(Math.abs(telegraph.getEffectiveTimeScale() - 0.6) < 0.00001);
  mixer.update(0.2);
  assert(Math.abs(telegraph.time - 0.12) < 0.00001);
  const pausedAt = mixer.time;
  const pausedActionAt = telegraph.time;
  mixer.timeScale = 0;
  mixer.update(1);
  assert(mixer.time === pausedAt);
  assert(telegraph.time === pausedActionAt);
  mixer.timeScale = 1;
  mixer.update(0.1);
  assert(mixer.time > pausedAt);
  const lunge = mixer
    .clipAction(gltf.animations.find((c) => c.name === "lunge"))
    .reset()
    .setDuration(0.5)
    .play();
  mixer.update(0);
  assert(Math.abs(lunge.getEffectiveTimeScale() - 1.2) < 0.00001);
  mixer.stopAllAction();
  mixer.uncacheRoot(gltf.scene);
  for (const clip of gltf.animations)
    assert(mixer.existingAction(clip) === null);

  const materials = new Set(meshes.map((m) => m.material));
  const painted = meshes.find((m) => m.material.map);
  assert(
    painted?.material.map.image.width === 2048 &&
      painted.material.map.image.height === 1024,
    "Embedded atlas must decode",
  );
  const result = {
    skinnedMeshes: meshes.length,
    bones: bones.length,
    materialCount: materials.size,
    clips,
    animatedBounds: {
      min: animatedBounds.min.toArray(),
      max: animatedBounds.max.toArray(),
    },
    checks: {
      loading: true,
      embeddedAtlasDecoded: true,
      finiteGeometry: true,
      clipsValid: true,
      sampledBoneTransformsFinite: true,
      noRootMotion: true,
      socketsAnimate: true,
      durationScaling: true,
      pauseResume: true,
      mixerUncache: true,
    },
  };
  return { THREE, gltf, meshes, result, mixer };
}
