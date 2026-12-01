import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createDeliverySleigh } from './create-delivery-sleigh.mjs';

const authored = createDeliverySleigh();
const toDataURL = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export async function exportModel() {
  const glb = await new GLTFExporter().parseAsync(authored, { binary: true });
  return toDataURL(new Blob([glb], { type: 'model/gltf-binary' }));
}

function makeStudio() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(768, 512);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.89;
  const scene = new THREE.Scene();
  const room = new RoomEnvironment(),
    pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, 0.045);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.26;
  room.dispose();
  pmrem.dispose();
  scene.background = new THREE.Color(0xa8b4c9);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({ color: 0x9eaec8, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.009;
  floor.receiveShadow = true;
  scene.add(floor);
  scene.add(new THREE.HemisphereLight(0xfff5e5, 0x827569, 0.32));
  const key = new THREE.DirectionalLight(0xffefda, 2.3);
  key.position.set(-3.5, 6, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 0.1, far: 15 });
  key.shadow.normalBias = 0.003;
  key.shadow.bias = -0.00015;
  key.shadow.radius = 3;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffe5c0, 0.7);
  fill.position.set(3, 3, -2);
  scene.add(fill);
  const camera = new THREE.PerspectiveCamera();
  const copy = document.createElement('canvas');
  copy.width = 768;
  copy.height = 512;
  const ctx = copy.getContext('2d', { willReadFrequently: true });
  return (model, { az, el, dist, scale, ox, oy }) => {
    const a = THREE.MathUtils.degToRad(az),
      e = THREE.MathUtils.degToRad(el);
    camera.position.set(
      Math.sin(a) * Math.cos(e) * dist,
      Math.sin(e) * dist,
      Math.cos(a) * Math.cos(e) * dist,
    );
    camera.lookAt(0, 0, 0);
    camera.near = Math.max(0.03, dist - 5);
    camera.far = dist + 100;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(512 / (2 * scale * dist)));
    camera.setViewOffset(768, 512, 384 - ox, 256 - oy, 768, 512);
    camera.updateProjectionMatrix();
    scene.add(model);
    renderer.render(scene, camera);
    scene.remove(model);
    ctx.drawImage(renderer.domElement, 0, 0);
    return ctx.getImageData(0, 0, 768, 512);
  };
}

function checkModel(restored) {
  let meshes = 0,
    triangles = 0,
    vertices = 0;
  const materials = new Set(),
    parcels = [],
    seen = new Set();
  restored.traverse((object) => {
    if (object.userData.part === 'gifts') parcels.push(object.name);
    if (!object.isMesh) return;
    const source = authored.getObjectByName(object.name);
    if (!source?.isMesh || seen.has(object.name)) throw new Error('Unexpected mesh: ' + object.name);
    seen.add(object.name);
    const a = source.geometry,
      b = object.geometry;
    const attrs = Object.keys(a.attributes);
    if (attrs.length !== Object.keys(b.attributes).length)
      throw new Error('Attribute count changed: ' + object.name);
    for (const attr of ['index', ...attrs]) {
      const expected = attr === 'index' ? a.index : a.getAttribute(attr);
      const actual = attr === 'index' ? b.index : b.getAttribute(attr);
      if (!actual || expected.itemSize !== actual.itemSize || expected.count !== actual.count)
        throw new Error('Missing attribute: ' + attr);
      const tolerance = attr === 'normal' ? 0.00001 : 0;
      for (let i = 0; i < expected.array.length; i++) {
        if (!Number.isFinite(actual.array[i]) || Math.abs(expected.array[i] - actual.array[i]) > tolerance)
          throw new Error(object.name + ' / ' + attr + ' differs at ' + i);
      }
    }
    const oldMat = source.material,
      mat = object.material;
    if (
      !oldMat.color.equals(mat.color) ||
      oldMat.roughness !== mat.roughness ||
      oldMat.metalness !== mat.metalness ||
      oldMat.side !== mat.side ||
      Boolean(oldMat.map) !== Boolean(mat.map) ||
      oldMat.vertexColors !== mat.vertexColors
    )
      throw new Error('Material changed: ' + object.name);
    materials.add(mat);
    meshes++;
    triangles += b.index.count / 3;
    vertices += b.attributes.position.count;
    // Casting/receiving scene shadows is a renderer option, outside the GLB.
    object.castShadow = true;
    object.receiveShadow = true;
  });
  let sourceMeshes = 0;
  authored.traverse((o) => {
    if (o.isMesh) sourceMeshes++;
  });
  const parcelNames = authored.children
    .filter((o) => o.userData.part === 'gifts')
    .map((o) => o.name)
    .sort();
  if (meshes !== sourceMeshes || parcelNames.length !== 6 || parcels.sort().join() !== parcelNames.join())
    throw new Error('Mesh or parcel groups changed');
  return { meshes, triangles, vertices, materials: materials.size, parcels };
}

export async function inspectModel() {
  const { scene: restored } = await new GLTFLoader().loadAsync('/candidate.glb');
  const model = checkModel(restored);
  const cameras = await (await fetch('/cameras.json')).json();
  const render = makeStudio(),
    byView = {};
  const sheet = document.createElement('canvas');
  sheet.width = 1536;
  sheet.height = 1024;
  const ctx = sheet.getContext('2d');
  for (const [i, name] of ['front', 'side', 'rear', 'quarter'].entries()) {
    const original = render(authored, cameras[name]),
      loaded = render(restored, cameras[name]);
    let differentPixels = 0,
      maxChannelDifference = 0,
      sum = 0;
    for (let p = 0; p < original.data.length; p += 4) {
      let max = 0;
      for (let c = 0; c < 3; c++) {
        const diff = Math.abs(original.data[p + c] - loaded.data[p + c]);
        sum += diff;
        max = Math.max(max, diff);
      }
      if (max > 0) differentPixels++;
      maxChannelDifference = Math.max(max, maxChannelDifference);
    }
    const meanChannelDifference = sum / (768 * 512 * 3);
    byView[name] = { differentPixels, maxChannelDifference, meanChannelDifference };
    if (meanChannelDifference > 0.05 || maxChannelDifference > 5)
      throw new Error('Render changed for ' + name + ': ' + JSON.stringify(byView[name]));
    ctx.putImageData(loaded, (i % 2) * 768, Math.floor(i / 2) * 512);
  }
  return { model, byView, photo: sheet.toDataURL('image/png') };
}
