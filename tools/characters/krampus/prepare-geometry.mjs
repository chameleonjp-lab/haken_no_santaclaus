// Run during export only. Retain source UVs and normals while reducing the game mesh.
import fs from "node:fs";
import { MeshoptSimplifier } from "three/addons/libs/meshopt_simplifier.module.js";
import { makeKrampus } from "./krampus.mjs";

const layout = JSON.parse(
  fs.readFileSync(new URL("atlas-layout.json", import.meta.url)),
);
const parts = [];
await MeshoptSimplifier.ready;
for (const mesh of makeKrampus().children) {
  const { position, normal, uv, color } = mesh.geometry.attributes;
  const tile = mesh.userData.bake && layout.tiles[mesh.name];
  const attrs = new Float32Array(position.count * 5);
  for (let i = 0; i < position.count; i++)
    attrs.set(
      [normal.getX(i), normal.getY(i), normal.getZ(i), uv.getX(i), uv.getY(i)],
      5 * i,
    );
  const input = mesh.geometry.index.array;
  const detailed = ["hands", "claws", "eyes"].includes(mesh.userData.category);
  const ratio = detailed ? 0.51 : 0.23;
  const count = Math.min(
    input.length,
    Math.max(72, Math.floor((input.length * ratio) / 3) * 3),
  );
  const [faces] = MeshoptSimplifier.simplifyWithAttributes(
    input,
    position.array,
    3,
    attrs,
    5,
    [0.03, 0.03, 0.03, 0.13, 0.13],
    null,
    count,
    0.025,
  );
  const remap = new Map(),
    indices = [],
    points = [],
    normals = [],
    uvs = [],
    colours = [];
  for (const i of faces) {
    if (!remap.has(i)) {
      remap.set(i, points.length / 3);
      points.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      const u = uv.getX(i),
        v = uv.getY(i);
      uvs.push(
        tile ? (tile[0] + 0.5 + u * (tile[2] - 1)) / layout.width : u,
        tile
          ? 1 - (tile[1] + 0.5 + (1 - v) * (tile[3] - 1)) / layout.height
          : v,
      );
      if (color) colours.push(color.getX(i), color.getY(i), color.getZ(i));
    }
    indices.push(remap.get(i));
  }
  const m = mesh.material;
  const material = {
    atlas: !!tile,
    vertex: !!color,
    color: tile ? [1, 1, 1] : m.color.toArray(),
    roughness: m.roughness,
    metallic: m.metalness,
  };
  parts.push({
    name: mesh.name,
    category: mesh.userData.category,
    material,
    points,
    normals,
    uvs,
    colours,
    indices,
  });
}
fs.writeFileSync(process.argv[2], JSON.stringify(parts));
