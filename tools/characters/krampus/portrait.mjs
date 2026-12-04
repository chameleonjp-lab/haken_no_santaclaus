// Render the Krampus portrait shown in the warning band. Run through tools/characters/krampus_portrait.mjs.
import { inspect } from "./check-model.mjs";

export async function portrait() {
  const { THREE: T, gltf, meshes, mixer } = await inspect();
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  const scene = new T.Scene();
  scene.add(gltf.scene);
  scene.add(new T.HemisphereLight(0xffe2d2, 0x40202a, 2.1));
  for (const [colour, intensity, x, y, z] of [[0xffd2b0, 1.6, -3, 6, 6], [0xff4a3c, 1.4, 5, 2, -3]]) {
    const light = new T.DirectionalLight(colour, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const clip = gltf.animations.find((c) => c.name === "telegraph");
  const action = mixer.clipAction(clip).reset().setLoop(T.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  mixer.setTime(clip.duration * 0.7);
  gltf.scene.updateMatrixWorld(true);
  for (const mesh of meshes) mesh.skeleton.update();
  const w = 360, h = 400, size = 3.4;
  const camera = new T.OrthographicCamera((-size * w) / h / 2, (size * w) / h / 2, size / 2, -size / 2, 0.02, 30);
  camera.position.set(2.2, 3.1, 6.5);
  camera.lookAt(0, 2.35, 0);
  camera.updateProjectionMatrix();
  r.setSize(w, h);
  r.setClearColor(0, 0);
  r.render(scene, camera);
  return r.domElement.toDataURL("image/webp", 0.86);
}
