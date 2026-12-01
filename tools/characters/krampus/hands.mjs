import * as T from "three";
import { origin, vertices, triangles } from "./hand-shape.mjs";

function decodeWords(base64) {
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return new Uint16Array(bytes.buffer);
}

const coordinates = decodeWords(vertices);
const skinFaces = decodeWords(triangles);
const skin = new T.MeshStandardMaterial({
  name: "Hand skin",
  color: 0xffffff,
  vertexColors: true,
  roughness: 0.83,
});
const ivory = new T.MeshStandardMaterial({
  name: "Claw ivory",
  color: 0xffffff,
  vertexColors: true,
  roughness: 0.49,
});

function geometry(points, faces, colours, side) {
  const positions = [];
  const uv = [];
  for (let i = 0; i < points.length; i += 3) {
    const [x, y, u] = [points[i], points[i + 1], points[i + 2]];
    positions.push(side * x * 0.005, (823 - y) * 0.005, (590 - u) * 0.005);
    uv.push((u - 525) / 100, (644 - y) / 130);
  }
  const indices = Array.from(faces);
  if (side < 0) {
    for (let i = 0; i < indices.length; i += 3) {
      [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(colours, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

function addPart(group, name, material, geometry, category) {
  const mesh = new T.Mesh(geometry, material);
  mesh.name = name;
  mesh.userData = {
    category,
    material: category === "hands" ? "skin" : "ivory",
    bake: false,
  };
  group.add(mesh);
}

function handSkin(side) {
  const p = [],
    colors = [];
  const dorsal = new T.Color(0xb38e80),
    palmar = new T.Color(0xb79482);
  const tip = new T.Color(0xa67d66),
    shade = new T.Color();
  for (let i = 0; i < coordinates.length; i += 3) {
    const x = origin[0] + coordinates[i] / 256;
    const y = origin[1] + coordinates[i + 1] / 256;
    const u = origin[2] + coordinates[i + 2] / 256;
    p.push(x, y, u);
    const inside = 1 - T.MathUtils.smoothstep(x - 0.11 * (u - 580), 125, 144);
    shade
      .copy(dorsal)
      .lerp(palmar, inside)
      .lerp(tip, 0.75 * T.MathUtils.smoothstep(y, 579, 632));
    const palmCrease = Math.exp(
      -(((y - 570 - 0.22 * (u - 573)) / 1.45) ** 2 + ((u - 581) / 22) ** 2),
    );
    const thumbCrease = Math.exp(
      -(((u - 568 - 0.32 * (y - 568)) / 1.35) ** 2 + ((y - 564) / 14) ** 2),
    );
    shade.multiplyScalar(
      1 - inside * (0.105 * palmCrease + 0.085 * thumbCrease),
    );
    colors.push(shade.r, shade.g, shade.b);
  }
  return geometry(p, skinFaces, colors, side);
}

// Each nail has a convex outer face, a flatter underside and a curved free tip.
// Stations give height, x, depth, half-width and thickness. The crown points
// sideways on the long fingers and towards the front on the opposed thumb.
function claw(stations, nx, nu, side) {
  const points = [],
    faces = [],
    colours = [];
  const slices = 20,
    rings = 18,
    curve = new T.Color();
  const base = new T.Color(0xdac2a7),
    edge = new T.Color(0xf5e2c4);
  const sample = (t) => {
    const f = t * (stations.length - 1);
    const i = Math.min(stations.length - 2, Math.floor(f));
    return stations[i].map((v, k) =>
      T.MathUtils.lerp(v, stations[i + 1][k], f - i),
    );
  };
  const add = (y, x, u, t, crown) => {
    points.push(x, y, u);
    curve.copy(base).lerp(edge, 0.16 + 0.61 * t + 0.17 * Math.max(0, crown));
    colours.push(curve.r, curve.g, curve.b);
  };
  for (let j = 1; j < rings; j++) {
    const t = j / rings;
    const [y, cx, cu, w, depth] = sample(t);
    for (let i = 0; i < slices; i++) {
      const a = (i * Math.PI * 2) / slices;
      const lateral = w * Math.cos(a),
        crown = Math.sin(a);
      const relief = crown * depth * (crown < 0 ? 0.57 : 1);
      add(
        y,
        cx - nu * lateral + nx * relief,
        cu + nx * lateral + nu * relief,
        t,
        crown,
      );
    }
  }
  for (let j = 0; j < rings - 2; j++)
    for (let i = 0; i < slices; i++) {
      const a = j * slices + i,
        b = j * slices + ((i + 1) % slices);
      faces.push(a, b, a + slices, b, b + slices, a + slices);
    }
  const first = points.length / 3;
  add(...stations[0].slice(0, 3), 0, 0);
  const last = points.length / 3;
  add(...stations.at(-1).slice(0, 3), 1, 0);
  for (let i = 0; i < slices; i++) {
    const ni = (i + 1) % slices,
      bottom = (rings - 2) * slices;
    faces.push(first, ni, i, last, bottom + i, bottom + ni);
  }
  return geometry(points, faces, colours, side);
}

export function addHand(group, side, label) {
  addPart(group, "HandSkin_" + label, skin, handSkin(side), "hands");
  // The nail roots sit inside the finger pads. The ivory first shows dorsally.
  for (const [index, [x, u, root, end, fan, w, th]] of [
    [135, 556.5, 574.2, 630, -7.8, 6.8, 8.8],
    [138.4, 572.3, 575.5, 640, -2.6, 7.2, 9.3],
    [141.8, 588.0, 573.4, 635, 2.8, 6.7, 8.6],
    [143.4, 602.5, 571.0, 624, 7.0, 5.8, 7.4],
  ].entries()) {
    const rows = [
      [0.746, -3.8 + 0.66 * th, 0, 0],
      [0.773, -4.35 + 0.77 * th, 0.46, 0.14],
      [0.808, -5.4 + 0.78 * th, 0.66, 0.22],
      [0.849, -6.8 + 0.71 * th, 0.69, 0.28],
      [0.903, -8.7 + 0.5 * th, 0.6, 0.29],
      [0.947, -10.1 + 0.26 * th, 0.46, 0.27],
      [0.979, -11.1, 0.24, 0.17],
      [1, -12.9, 0, 0],
    ].map(([t, shift, width, depth]) => [
      root + t * (end - root),
      x + shift,
      u + fan * t,
      w * width,
      th * depth,
    ]);
    addPart(
      group,
      "Claw" + (index + 1) + "_" + label,
      ivory,
      claw(rows, 1, 0, side),
      "claws",
    );
  }
  const thumbNail = [
    [581, 115.7, 536.4, 0, 0],
    [583.8, 115.9, 535, 2.7, 0.9],
    [587, 116, 533.1, 4.15, 1.65],
    [591, 116.4, 533, 4.4, 2.0],
    [595.2, 117.2, 534.0, 3.7, 2.0],
    [598.7, 117.9, 535.6, 2.4, 1.7],
    [602, 118.6, 537.3, 0, 0],
  ];
  addPart(
    group,
    "ThumbClaw_" + label,
    ivory,
    claw(thumbNail, 0.28, -0.96, side),
    "claws",
  );
}
