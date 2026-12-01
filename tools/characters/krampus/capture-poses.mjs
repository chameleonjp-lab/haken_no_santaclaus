import { inspect } from "./check-model.mjs";

export async function capture() {
  const { THREE: T, gltf, meshes, result, mixer } = await inspect();
  const r = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  r.setPixelRatio(1);
  const scene = new T.Scene();
  scene.add(gltf.scene);
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.02, 30);
  scene.add(new T.HemisphereLight(0xffffff, 0xe4e8f1, 2.35));
  for (const [colour, intensity, x, y, z] of [
    [0xfff8ef, 1.25, -3, 7, 5],
    [0xddeaff, 0.55, 4, 4, -5],
  ]) {
    const light = new T.DirectionalLight(colour, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const clips = Object.fromEntries(gltf.animations.map((c) => [c.name, c]));
  const skeleton = meshes[0].skeleton;
  const handMeshes = meshes.filter((m) =>
    ["Hand_skin", "Claw_ivory"].includes(m.material.name),
  );
  if (handMeshes.length !== 2) throw Error("Missing skin or claw geometry");
  function pose(name, fraction = 0) {
    mixer.stopAllAction();
    if (name) {
      const c = clips[name],
        a = mixer.clipAction(c).reset().setLoop(T.LoopOnce, 1);
      a.clampWhenFinished = true;
      a.play();
      mixer.setTime(c.duration * fraction);
    } else skeleton.pose();
    gltf.scene.updateMatrixWorld(true);
    for (const mesh of meshes) mesh.skeleton.update();
  }
  function shoot(eye, target, size, w, h, transparent = false) {
    camera.left = (-size * w) / h / 2;
    camera.right = -camera.left;
    camera.top = size / 2;
    camera.bottom = -size / 2;
    camera.position.copy(eye);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    r.setSize(w, h);
    r.setClearColor(0xa1afc1, transparent ? 0 : 1);
    r.render(scene, camera);
    const image = document.createElement("canvas");
    image.width = w;
    image.height = h;
    image.getContext("2d").drawImage(r.domElement, 0, 0);
    return image;
  }
  const previews = {};
  for (const [label, clip, t, eye] of [
    ["front", "idle", 0.16, [2.9, 2.6, 7]],
    ["rear", "idle", 0.16, [-3.6, 2.8, -7]],
    ["lunge", "lunge", 0.5, [-4.8, 3.5, 6]],
  ]) {
    pose(clip, t);
    previews[label] = shoot(
      new T.Vector3(...eye),
      new T.Vector3(0, 2, 0),
      4.55,
      720,
      856,
    ).toDataURL("image/jpeg", 0.9);
  }
  const base = handMeshes.map((mesh) => mesh.geometry.index);
  function isolate(side) {
    for (const m of meshes) m.visible = handMeshes.includes(m);
    handMeshes.forEach((mesh, i) => {
      const indices = Array.from(base[i].array);
      const keep = indices.filter(
        (id) => side * mesh.geometry.attributes.position.getX(id) > 0,
      );
      mesh.geometry.setIndex(keep);
    });
  }
  const sheet = document.createElement("canvas");
  sheet.width = 1000;
  sheet.height = 1140;
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = "#e4e9ed";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  const gaps = {};
  const depthCheck = {};
  for (const [k, label] of ["R", "L"].entries()) {
    const s = label === "L" ? 1 : -1;
    isolate(s);
    for (const [j, face] of ["back", "palm"].entries()) {
      const d = face === "back" ? s : -s;
      const center = new T.Vector3(s * 0.67, 1.2, 0.09);
      const eye = center.clone().add(new T.Vector3(d * 5, 0, 0));
      pose(null);
      const image = shoot(eye, center, 0.69, 480, 500, true);
      const c = image.getContext("2d"),
        pixels = c.getImageData(0, 0, 480, 500).data;
      let goodRows = 0;
      // The four open spaces must occur on the same scan line through all five digits.
      for (let y = 240; y < 450; y++) {
        const bounds = [];
        let ink = false;
        for (let x = 0; x < 480; x++) {
          const next = pixels[4 * (y * 480 + x) + 3] > 127;
          if (next !== ink) {
            bounds.push(x);
            ink = next;
          }
        }
        if (
          bounds.length === 10 &&
          bounds.every((v, i) => i === 0 || v - bounds[i - 1] >= 4)
        )
          goodRows++;
      }
      if (!goodRows)
        throw Error("No four open finger gaps on " + label + " " + face);
      gaps[label + "_" + face] = goodRows;
      ctx.fillStyle = "#2e4050";
      ctx.font = "bold 25px sans-serif";
      ctx.fillText(
        (k === 0 ? "右手" : "左手") + "　" + (j === 0 ? "手の甲" : "手のひら"),
        18 + 500 * j,
        37 + 570 * k,
      );
      ctx.drawImage(image, 10 + j * 500, 52 + 570 * k);
    }
    // Check the exported fingertips and the origins of their nails on every clip.
    const skin = handMeshes.find((m) => m.material.name === "Hand_skin");
    const nail = handMeshes.find((m) => m.material.name === "Claw_ivory");
    const points = skin.geometry.attributes.position;
    const roots = Array.from({ length: 5 }, () => []);
    const nailPoints = nail.geometry.attributes.position;
    const useful = new Set(nail.geometry.index.array);
    for (const idx of useful) {
      const si = nail.geometry.attributes.skinIndex;
      const joint = skeleton.bones[si.getX(idx)].name;
      const num = joint.startsWith("Thumb")
        ? 4
        : Number(joint.match(/^Finger(\d)/)?.[1]) - 1;
      if (Number.isFinite(num)) roots[num].push(idx);
    }
    const near = [];
    for (const list of roots) {
      if (!list.length) throw Error("Unweighted claw");
      // Check three widely spaced root vertices on each claw against nearby skin.
      const inds = list
        .sort((a, b) => nailPoints.getY(b) - nailPoints.getY(a))
        .slice(0, 8);
      for (const idx of [inds[0], inds[3], inds.at(-1)]) {
        const p = new T.Vector3().fromBufferAttribute(nailPoints, idx);
        let best = Infinity,
          nearest = -1;
        for (let i = 0; i < points.count; i++) {
          if (points.getX(i) * s < 0) continue;
          const q = new T.Vector3().fromBufferAttribute(points, i);
          const dist = p.distanceToSquared(q);
          if (dist < best) {
            best = dist;
            nearest = i;
          }
        }
        near.push([idx, nearest, Math.sqrt(best)]);
      }
    }
    let maxChange = 0;
    for (const clip of Object.keys(clips))
      for (const fraction of [0, 0.25, 0.5, 0.75, 0.99999]) {
        pose(clip, fraction);
        for (const [idx, nearest, rest] of near) {
          const p = nail.getVertexPosition(idx, new T.Vector3()),
            q = skin.getVertexPosition(nearest, new T.Vector3());
          maxChange = Math.max(maxChange, Math.abs(p.distanceTo(q) - rest));
        }
      }
    if (maxChange > 0.012)
      throw Error("Claw root separated on " + label + ": " + maxChange);
    depthCheck[label] = maxChange;
  }
  previews.hands = sheet.toDataURL("image/jpeg", 0.92);
  result.checks.handGapRows = gaps;
  result.checks.largestClawRootDistanceChangeMetres = depthCheck;
  for (const m of meshes) m.visible = true;
  handMeshes.forEach((m, i) => m.geometry.setIndex(base[i]));
  r.dispose();
  return { result, previews };
}
