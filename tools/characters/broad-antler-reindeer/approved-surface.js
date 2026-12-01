// One camera-independent, Y-up surface in metres. Source geometry and UVs are shared by all views.
export function createReindeer(THREE, binary, coatTexture) {
  const info = new Uint32Array(binary, 0, 4);
  if (info[0] !== 0x52444552) throw new Error('Invalid reindeer mesh');
  const vertexCount = info[1], indexCount = info[2];
  let offset = 16;
  const position = new Float32Array(binary, offset, vertexCount * 3);
  offset += position.byteLength;
  const normal = new Int16Array(binary, offset, vertexCount * 3);
  offset += normal.byteLength;
  const uv = new Uint16Array(binary, offset, vertexCount * 2);
  offset += uv.byteLength;
  offset = (offset + 3) & ~3;
  const index = info[3] === 2 ? new Uint16Array(binary, offset, indexCount) : new Uint32Array(binary, offset, indexCount);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3, true));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.computeBoundingSphere();
  coatTexture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshStandardMaterial({map: coatTexture, roughness: 1, metalness: 0});
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'HarnessedReindeer';
  return mesh;
}
