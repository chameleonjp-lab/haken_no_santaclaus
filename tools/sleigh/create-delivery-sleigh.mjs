import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// The right profile is the drafting plane. Its ground is v=449. One metre spans
// 200 drawing units. Positive z is the near side. The bow points towards -X.
const V = (u, v, z = 0) => new THREE.Vector3(u - 1144, 449 - v, z);
const standard = (name, color, roughness, metalness = 0) =>
  Object.assign(new THREE.MeshStandardMaterial({ color, roughness, metalness }), { name });
const path2 = (start, cubics) => {
  const s = new THREE.Shape();
  s.moveTo(start[0] - 1144, 449 - start[1]);
  for (const c of cubics) {
    if (c.length === 2) s.lineTo(c[0] - 1144, 449 - c[1]);
    else s.bezierCurveTo(c[0] - 1144, 449 - c[1], c[2] - 1144, 449 - c[3], c[4] - 1144, 449 - c[5]);
  }
  return s;
};

export function createDeliverySleigh() {
  const root = new THREE.Group();
  root.name = 'DeliverySleigh';
  const mats = {
    red: standard('Oxide red lacquer', 0x88342d, 0.42, 0.16),
    lip: standard('Vermilion edge', 0xa84438, 0.38, 0.17),
    ox: standard('Oxblood lacquer', 0x682823, 0.47, 0.08),
    gold: standard('Brushed warm brass', 0xcb945e, 0.35, 0.72),
    light: standard('Polished brass', 0xe9b674, 0.31, 0.7),
    bronze: standard('Dark bronze', 0x946438, 0.43, 0.48),
    wood: standard('Oiled walnut', 0x855a40, 0.48),
    timber: standard('Dark timber', 0x61412e, 0.55),
    wood2: standard('Warm timber', 0x775039, 0.52),
    wood3: standard('Light walnut', 0x976e4f, 0.51),
    leather: standard('Espresso leather', 0x514039, 0.56),
    thread: standard('Leather welt', 0x382b26, 0.64),
    belt: standard('Oxblood leather strap', 0xa84639, 0.53),
    edge: standard('Burnished strap edge', 0x71382c, 0.56),
    charcoal: standard('Protective case', 0x443a37, 0.62),
    rubber: standard('Case bumpers', 0x695044, 0.55),
    glass: standard('Smoked display glass', 0x27292c, 0.26, 0.17),
    ruby: standard('Cranberry paper', 0xa83337, 0.4, 0.13),
    teal: standard('Spruce paper', 0x345e59, 0.44, 0.12),
    ivory: standard('Champagne paper', 0xe6c29b, 0.4, 0.08),
    ribbon: standard('Gold satin', 0xdfad66, 0.36, 0.52),
  };
  // A tileable walnut grain follows the long axis of each board, including the
  // transverse boards on the footwell. All the texture data is generated here.
  const size = 256,
    pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const t = (2 * Math.PI * x) / size,
        h = (2 * Math.PI * y) / size;
      const wave = h * 18 + 1.7 * Math.sin(t + 0.7 * Math.sin(2 * h)) + 0.43 * Math.sin(3 * t + h);
      const fine = Math.sin(5 * wave + 0.3 * Math.sin(4 * t));
      const shade = Math.round(246 - 13 * (0.5 + 0.5 * Math.sin(wave)) ** 5 - 4 * (0.5 + 0.5 * fine) ** 8);
      pixels.set([shade, shade, shade, 255], 4 * (y * size + x));
    }
  const grain = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  grain.name = 'Walnut grain';
  grain.colorSpace = THREE.SRGBColorSpace;
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;
  const woods = new Set([mats.wood, mats.wood2, mats.wood3, mats.timber]);
  for (const mat of woods) mat.map = grain;
  mats.red.vertexColors = true;
  // Both faces of the leather strap are visible above the open cargo cradle.
  mats.belt.side = THREE.DoubleSide;
  let group;
  function component(name, semantic, parent = root) {
    const g = new THREE.Group();
    g.name = name;
    g.userData.part = semantic;
    parent.add(g);
    group = g;
    return g;
  }
  function mesh(geometry, material, position) {
    const m = new THREE.Mesh(geometry, material);
    if (position) m.position.copy(position);
    group.add(m);
    return m;
  }
  function box(u, v, z, dx, dy, dz, r, mat) {
    return mesh(new RoundedBoxGeometry(dx, dy, dz, 2, r), mat, V(u, v, z));
  }
  function stud(u, v, z, rx, ry, rz, mat) {
    const m = mesh(new THREE.SphereGeometry(1, 14, 10), mat, V(u, v, z));
    m.scale.set(rx, ry, rz);
    return m;
  }
  function profile(start, curves, z, thickness, r, mat) {
    const geometry = new THREE.ExtrudeGeometry(path2(start, curves), {
      depth: thickness - 2 * r,
      bevelEnabled: r > 0,
      bevelThickness: r,
      bevelSize: r,
      bevelSegments: 3,
      curveSegments: 10,
      steps: 1,
    });
    geometry.translate(0, 0, z - thickness / 2 + r);
    geometry.deleteAttribute('normal');
    geometry.deleteAttribute('uv');
    const welded = mergeVertices(geometry, 0.001);
    welded.computeVertexNormals();
    geometry.dispose();
    return mesh(welded, mat);
  }
  function tube(points, r, mat, segments = 32, closed = false, radial = 10) {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => V(...p)),
      closed,
      'centripetal',
    );
    return mesh(new THREE.TubeGeometry(curve, segments, r, radial, closed), mat);
  }
  function bar(a, b, r, mat, r2 = r) {
    const p = V(...a),
      q = V(...b),
      d = q.clone().sub(p);
    const m = mesh(new THREE.CylinderGeometry(r2, r, d.length(), 16), mat, p.clone().lerp(q, 0.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  }
  function loop(u, v, z, rx, ry, r, mat, orient = 'yz') {
    const pts = Array.from({ length: 32 }, (_, i) => {
      const a = (i * 2 * Math.PI) / 32,
        c = rx * Math.cos(a),
        s = ry * Math.sin(a);
      return orient === 'yz' ? [u, v + s, z + c] : [u + c, v + s, z];
    });
    return tube(pts, r, mat, 48, true);
  }

  for (const sign of [-1, 1]) {
    const z = sign * 130;
    component(sign === 1 ? 'PortRunner' : 'StarboardRunner', 'runners');
    profile(
      [832, 349],
      [
        [822, 345, 805, 355, 798, 373],
        [783, 407, 802, 443, 841, 446],
        [851, 448, 880, 447, 905, 447],
        [1431, 447],
        [1464, 448, 1488, 434, 1491, 411],
        [1492, 400, 1491, 395, 1487, 398],
        [1469, 408, 1450, 420, 1424, 420],
        [864, 420],
        [832, 420, 818, 410, 818, 391],
        [816, 375, 822, 363, 831, 358],
        [834, 355, 836, 352, 832, 349],
      ],
      z,
      36,
      3.3,
      mats.gold,
    );
    for (const x of [989, 1310]) {
      profile(
        [x - 12, 380],
        [
          [x + 13, 380],
          [x + 17, 404, x + 17, 414, x + 23, 423],
          [x - 23, 423],
          [x - 16, 412, x - 15, 396, x - 12, 380],
        ],
        z,
        32,
        2,
        mats.gold,
      );
      box(x, 379, z, 32, 14, 34, 4, mats.gold);
      stud(x, 405, z + sign * 16, 7.1, 7.1, 3, mats.bronze);
      stud(x, 404, z + sign * 17.5, 5.7, 5.7, 3, mats.light);
    }
  }
  component('FloorAndCrossmembers', 'hull');
  for (const u of [989, 1310]) box(u, 380, 0, 30, 18, 265, 4, mats.timber);
  const floorLine = [
    [842, 294],
    [846, 304],
    [851, 311],
    [860, 322],
    [875, 336],
    [896, 345],
    [926, 348],
    [999, 348],
    [1115, 364],
    [1270, 364],
    [1350, 361],
    [1382, 351],
    [1406, 336],
    [1425, 315],
    [1444, 282],
    [1460, 242],
    [1476, 200],
  ];
  // Across the width each plank follows the same upturned keel profile.
  for (let i = 0; i < floorLine.length - 1; i++) {
    const [u, v] = floorLine[i],
      [a, b] = floorLine[i + 1],
      span = Math.hypot(a - u, b - v);
    const n = Math.ceil(span / 24);
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        m = box(
          u + (a - u) * f,
          v + (b - v) * f,
          0,
          span / n - 0.4,
          14,
          269,
          1.3,
          [mats.wood, mats.wood2, mats.wood, mats.wood3][(i + j) % 4],
        );
      m.rotation.z = -Math.atan2(b - v, a - u);
    }
  }
  const wallStart = [924, 246];
  const wallShape = [
    [885, 244, 857, 253, 845, 277],
    [822, 317, 847, 359, 880, 376],
    [898, 386, 919, 388, 958, 388],
    [1294, 388],
    [1340, 388, 1370, 385, 1398, 366],
    [1442, 336, 1469, 277, 1487, 199],
    [1489, 184, 1480, 186, 1476, 200],
    [1464, 229, 1446, 235, 1417, 241],
    [1372, 249, 1222, 260, 1146, 268],
    [1123, 269, 1113, 280, 1095, 300],
    [1072, 324, 1048, 334, 1015, 335],
    [962, 335],
    [935, 335, 914, 332, 906, 316],
    [892, 292, 900, 274, 919, 265],
    [925, 262, 929, 254, 924, 246],
  ];
  const rim = [
    [921, 260],
    [909, 265],
    [899, 276],
    [894, 293],
    [898, 314],
    [909, 330],
    [927, 340],
    [954, 344],
    [1018, 343],
    [1044, 339],
    [1068, 329],
    [1090, 313],
    [1110, 293],
    [1128, 278],
    [1149, 272],
    [1240, 263],
    [1359, 252],
    [1422, 243],
    [1449, 235],
    [1466, 222],
    [1483, 195],
  ];
  for (const sign of [-1, 1]) {
    const z = sign * 142;
    component(sign === 1 ? 'PortLacqueredSide' : 'StarboardLacqueredSide', 'hull');
    profile(wallStart, wallShape, z, 13, 3.2, mats.red);
    profile(wallStart, wallShape, z - sign * 7, 4, 1.2, mats.timber);
    // Moulded line and brass bead continue around the front scroll.
    tube(
      [
        [925, 247],
        [896, 249],
        [871, 259],
        [852, 280],
        [845, 304],
        [852, 333],
        [876, 357],
        [904, 366],
        [953, 370],
        [1298, 370],
        [1353, 368],
        [1390, 355],
        [1422, 327],
        [1445, 290],
        [1465, 246],
        [1482, 200],
      ].map((p) => [...p, z + sign * 6]),
      3.7,
      mats.lip,
      78,
    );
    tube(
      rim.map((p) => [...p, z + sign * 5]),
      6.5,
      mats.gold,
      90,
    );
    tube(
      [
        [924, 245],
        [895, 247],
        [865, 260],
        [847, 284],
        [841, 307],
        [847, 328],
      ].map((p) => [...p, z]),
      4.8,
      mats.gold,
      30,
    );
    for (const [u, v, r] of [
      [874, 280, 3.8],
      [869, 295, 5.5],
      [875, 323, 3.8],
      [888, 338, 5.4],
      [902, 347, 3.4],
      [1386, 330, 6.8],
      [1432, 266, 6.8],
      [1485, 196, 8.8],
    ]) {
      stud(u, v, z + sign * 8, r, r, 3.4, mats.gold);
    }
  }
  component('ConsoleSideCoaming', 'hull');
  // The raised wood-backed coaming supports the tablet on the far side of
  // the footwell. The opposite side remains open for climbing aboard.
  const railPath = [
    [904, 309],
    [936, 316, 956, 310, 973, 292],
    [986, 280, 995, 268, 1007, 258],
    [1025, 250, 1041, 250, 1064, 249],
    [1109, 246],
    [1104, 270],
    [1086, 311, 1056, 333, 1022, 339],
    [965, 342],
    [932, 343, 909, 332, 904, 309],
  ];
  profile(railPath[0], railPath.slice(1), -136, 10, 2.5, mats.wood2);
  tube(
    [
      [916, 317, -137],
      [942, 316, -137],
      [967, 299, -137],
      [985, 278, -137],
      [1005, 260, -137],
      [1024, 252, -137],
      [1046, 250, -137],
      [1103, 247, -137],
    ],
    4.2,
    mats.wood3,
    42,
  );
  // The rolled bow is a rounded barrel following the transverse span.
  component('RolledBow', 'hull');
  const bow = [829, 281],
    bowShape = [
      [835, 273, 848, 273, 858, 279],
      [863, 285, 863, 305, 857, 316],
      [850, 327, 830, 326, 824, 318],
      [819, 309, 821, 289, 829, 281],
    ];
  profile(
    [825, 297],
    [
      [829, 297, 839, 301, 845, 309],
      [855, 325, 873, 342, 893, 350],
      [902, 352],
      [900, 362],
      [880, 359, 858, 349, 847, 337],
      [833, 325, 821, 312, 825, 297],
    ],
    0,
    260,
    2.5,
    mats.ox,
  );
  profile(bow, bowShape, 0, 268, 3, mats.red);
  for (const z of [-110, 110]) stud(822, 299, z, 3.2, 6.5, 6.5, mats.gold);
  for (const z of [-129, 129]) profile(bow, bowShape, z, 12, 3.4, mats.gold);
  component('TowRingAndEscutcheon', 'hitch');
  box(821, 302, 0, 11, 31, 65, 4, mats.bronze);
  box(817, 302, 0, 8, 27, 58, 3, mats.gold);
  for (const z of [-23, 23]) for (const v of [294, 309]) stud(812.5, v, z, 2, 2, 2, mats.light);
  bar([811, 301, -14], [811, 301, 14], 6.8, mats.gold);
  const hitch = loop(809, 320, 0, 24, 26, 5.4, mats.gold);
  // Tip the bottom forward, as it hangs on the barrel.
  hitch.geometry.translate(336, -128, 0);
  hitch.geometry.rotateY(0.46);
  hitch.geometry.rotateZ(-0.31);
  hitch.geometry.translate(-336, 128, 0);

  component('SeatPedestal', 'seat');
  box(1077, 319, 0, 183, 60, 216, 5, mats.wood2);
  for (let j = 0; j < 3; j++) box(1076, 333 - 13 * j, 0, 181, 10.8, 218, 1.7, [mats.wood2, mats.wood][j % 2]);
  // Continuous upholstery skin. The recessed channels run over the cushion,
  // around the rolled edge and down the front, without gaps between sections.
  function upholstered(u, v, dx, dy, dz, r, angle, back) {
    // Add width samples to triangles on large flat spans with a custom rounded
    // section sweep so the central four seams do not depend on box tessellation.

    const range = dz / 2,
      positions = [],
      indices = [],
      rings = 72,
      around = 48;
    const exponent = 0.39,
      signedPow = (a, e) => Math.sign(a) * Math.abs(a) ** e;
    for (let j = 0; j <= rings; j++) {
      const t = -1 + (2 * j) / rings,
        z = t * range;
      const cap = Math.min(
        1,
        Math.sqrt(Math.max(0.00001, 1 - Math.max(0, (Math.abs(z) - (range - r)) / r) ** 2)),
      );
      let groove = 0;
      for (const seam of [-0.6, -0.2, 0.2, 0.6]) groove += Math.exp(-((t - seam) ** 2) / 0.00068);
      for (let k = 0; k < around; k++) {
        const a = (2 * Math.PI * k) / around,
          c = signedPow(Math.cos(a), exponent),
          s = signedPow(Math.sin(a), exponent);
        let x = c * dx * 0.5 * cap,
          y = s * dy * 0.5 * cap;
        if (back) x += Math.max(0, -c) * (3.6 * groove + 3.2 * t * t);
        else y -= Math.max(0, s) * (3.2 * groove + 2.0 * t * t);
        positions.push(x, y, z);
      }
    }
    for (let j = 0; j < rings; j++)
      for (let k = 0; k < around; k++) {
        const a = j * around + k,
          b = j * around + ((k + 1) % around);
        indices.push(a, b, a + around, b, b + around, a + around);
      }
    for (const [base, reverse] of [
      [0, true],
      [rings * around, false],
    ]) {
      for (let k = 1; k < around - 1; k++)
        indices.push(base, base + (reverse ? k + 1 : k), base + (reverse ? k : k + 1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const m = mesh(g, mats.leather, V(u, v, 0));
    m.rotation.z = angle;
  }
  component('ChannelStitchedCushions', 'seat');
  upholstered(1074, 272, 160, 45, 227, 15, 0, false);
  upholstered(1136, 210, 39, 125, 229, 12, -0.31, true);
  component('BentwoodSeatSurround', 'rack');
  const surround = box(1154, 215, 0, 17, 131, 245, 8, mats.wood);
  surround.rotation.z = -0.31;
  for (const sign of [-1, 1]) {
    tube(
      [
        [1167, 161, sign * 112],
        [1166, 159, sign * 119],
        [1158, 178, sign * 123],
        [1140, 226, sign * 123],
        [1122, 271, sign * 118],
      ],
      5.5,
      mats.wood3,
      30,
    );
  }
  for (const sign of [-1, 1]) {
    const z = sign * 138;
    component(sign === 1 ? 'PortHandrail' : 'StarboardHandrail', 'rail');
    tube(
      [
        [1001, 331, z],
        [1001, 275, z],
        [1002, 244, z],
        [1010, 224, z],
        [1026, 212, z],
        [1046, 208, z],
        [1135, 208, z],
        [1188, 207, z],
      ],
      7.3,
      mats.gold,
      44,
    );
    bar([1001, 334, z], [1001, 327, z], 12, mats.gold);
    bar([1186, 265, z], [1186, 202, z], 6.7, mats.gold);
    stud(1186, 205, z, 10, 10, 10, mats.light);
  }
  component('CargoCradle', 'rack');
  for (const s of [-1, 1]) {
    const z = s * 135;
    const start = [1190, 255];
    const outline = [
      [1185, 238, 1188, 153, 1193, 127],
      [1194, 119, 1205, 119, 1209, 124],
      [1214, 134, 1212, 174, 1214, 190],
      [1216, 203, 1222, 205, 1233, 205],
      [1454, 205],
      [1464, 201, 1468, 183, 1469, 160],
      [1470, 132, 1470, 120, 1477, 116],
      [1484, 114, 1491, 114, 1491, 120],
      [1491, 139, 1488, 179, 1483, 197],
      [1475, 224, 1455, 233, 1429, 239],
      [1325, 253, 1240, 260, 1190, 255],
    ];
    profile(start, outline, z, 14, 2.5, mats.wood);
    for (let i = 0; i < 10; i++) {
      const x = 1219 + i * 25,
        end = 255 - Math.max(0, x - 1240) * 0.086;
      box(
        x,
        (212 + end) / 2,
        z + s * 6,
        24.7,
        end - 212,
        4,
        1.1,
        [mats.timber, mats.wood2, mats.wood][i % 3],
      );
    }
    box(1341, 211, z + s * 7, 251, 14, 9, 2.5, mats.wood);
  }
  box(1336, 212, 0, 282, 18, 266, 3, mats.timber);
  for (const x of [1193, 1476]) {
    box(x, 224, 0, 13, 43, 270, 4, mats.wood2);
    box(x, 203, 0, 18, 13, 278, 4, mats.wood);
  }
  // Transom follows the swept stern. Side-by-side strips share edges along
  // each rib. This leaves an enclosed hull from below and from directly aft.
  component('CurvedTransom', 'hull');
  const ribs = [
    [1348, 382],
    [1381, 367],
    [1409, 349],
    [1433, 323],
    [1454, 285],
    [1471, 245],
    [1473, 239],
  ];
  const verts = [],
    inds = [];
  for (const [x, y] of ribs) for (const z of [-137, 137]) verts.push(...V(x, y, z).toArray());
  for (let i = 0; i < ribs.length - 1; i++) {
    const k = i * 2;
    inds.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
  }
  const transom = new THREE.BufferGeometry();
  transom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  transom.setIndex(inds);
  transom.computeVertexNormals();
  mesh(transom, mats.red);
  for (const [x, v, r, m] of [
    [1370, 373, 4, mats.lip],
    [1473, 239, 6, mats.gold],
  ])
    bar([x, v, -139], [x, v, 139], r, m);
  for (const [x, v] of [
    [1394, 359],
    [1469, 250],
  ])
    for (const z of [-119, 119]) stud(x + 1, v, z, 4.4, 5.5, 5.5, mats.gold);

  component('OrderTerminal', 'terminal');
  const tz = -48;
  bar([992, 347, tz], [992, 189, tz], 4.3, mats.bronze);
  bar([992, 348, tz], [992, 342, tz], 9.2, mats.bronze);
  for (const [v, h, r] of [
    [339, 9, 9],
    [254, 10, 7.5],
    [237, 16, 5.8],
    [213, 8, 6.4],
    [199, 8, 7.2],
  ])
    bar([992, v + h / 2, tz], [992, v - h / 2, tz], r, mats.gold);
  stud(994, 191, tz, 8, 9, 8, mats.gold);
  bar([994, 190, tz], [1003, 176, tz], 5.4, mats.bronze);
  const device = new THREE.Group();
  device.position.copy(V(1004, 164, tz));
  device.rotation.order = 'ZXY';
  device.rotation.z = 0.58;
  device.rotation.x = -0.35;
  device.rotation.y = -1.44;
  group.add(device);
  function deviceBox(x, y, z, w, h, d, r, mat) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, 0.48 * Math.min(w, h, d))), mat);
    m.position.set(x, y, z);
    device.add(m);
    return m;
  }
  deviceBox(0, 0, 0, 9, 58, 42, 4.8, mats.charcoal);
  deviceBox(4.7, 0, 0, 3, 53, 37, 3, mats.rubber);
  deviceBox(6.4, 0, 0, 1.2, 43, 29, 2.2, mats.glass);
  for (const y of [-25, 25]) for (const z of [-17, 17]) deviceBox(1, y, z, 12, 9, 9, 2.7, mats.rubber);

  function satinBow(u, v, z, s = 1, turn = 0) {
    // Two broad strips taper to a real knot. Their open centres stay visible.
    for (const sign of [-1, 1]) {
      const points = [
        [0, 0],
        [8, 10],
        [17, 18],
        [24, 17],
        [26, 11],
        [22, 5],
        [12, 2],
        [1, 0],
      ];
      // A slight twist in each loop reveals the opening above the parcel.
      const along = new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn));
      const across = new THREE.Vector3(-Math.sin(turn), 0, Math.cos(turn));
      const curve = new THREE.CatmullRomCurve3(
        points.map(([a, b], i) =>
          along
            .clone()
            .multiplyScalar(sign * a * s)
            .addScaledVector(across, (b * 0.35 + sign * Math.sin(i * 0.55) * 2.1) * s)
            .add(new THREE.Vector3(0, b * s, 0)),
        ),
      );
      const p = [],
        idx = [],
        steps = 30;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps,
          mid = curve.getPoint(t),
          tan = curve.getTangent(t);
        const width = across.clone().multiplyScalar(s * (2.3 + 2.9 * Math.sin(Math.PI * t)));
        const normal = tan.clone().cross(width).normalize();
        for (let j = 0; j < 8; j++) {
          const a = (2 * Math.PI * j) / 8;
          p.push(
            ...mid
              .clone()
              .addScaledVector(width, Math.cos(a))
              .addScaledVector(normal, 1.95 * s * Math.sin(a))
              .toArray(),
          );
        }
      }
      for (let k = 0; k < steps; k++)
        for (let j = 0; j < 8; j++) {
          let a = k * 8 + j,
            b = k * 8 + ((j + 1) % 8);
          idx.push(a, b, a + 8, b, b + 8, a + 8);
        }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      geom.setIndex(idx);
      geom.computeVertexNormals();
      mesh(geom, mats.ribbon, V(u, v, z));
    }
    stud(u, v - 1, z, 5 * s, 4 * s, 4 * s, mats.ribbon);
  }
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const z = (row === 0 ? -1 : 1) * 60,
        u = 1264 + col * 79.0;
      const v = (row === 0 ? 96 : 124) + [0, 0, 1][col],
        h = 204 - v,
        w = 77,
        d = 112;
      component('Parcel_' + (row + 1) + '_' + (col + 1), 'gifts');
      box(
        u,
        v + h / 2,
        z,
        w,
        h,
        d,
        8,
        (row === 0 ? [mats.ruby, mats.teal, mats.ivory] : [mats.ivory, mats.teal, mats.ruby])[col],
      );
      // Thin wraps follow the parcel corner radius rather than sinking into it.
      function wrapStrip(axis, width) {
        const ext = axis === 'x' ? d : w,
          R = 8,
          A = ext / 2,
          B = h / 2,
          C = v + h / 2;
        const pairs = [];
        for (const [cx, cy, a0] of [
          [A - R, B - R, 0],
          [-A + R, B - R, 90],
          [-A + R, -B + R, 180],
          [A - R, -B + R, 270],
        ]) {
          for (let k = 0; k <= 6; k++) {
            const a = ((a0 + k * 15) * Math.PI) / 180;
            pairs.push([cx + (R + 0.75) * Math.cos(a), cy + (R + 0.75) * Math.sin(a)]);
          }
        }
        const positions = [],
          normals = [],
          indices = [];
        for (let i = 0; i < pairs.length; i++) {
          const [p, y] = pairs[i],
            prev = pairs[(i + pairs.length - 1) % pairs.length],
            next = pairs[(i + 1) % pairs.length];
          const n = new THREE.Vector2(next[1] - prev[1], prev[0] - next[0]).normalize();
          for (const side of [-1, 1]) {
            const b = (side * width) / 2;
            positions.push(...V(u + (axis === 'x' ? b : p), C - y, z + (axis === 'x' ? p : b)).toArray());
            normals.push(axis === 'x' ? 0 : n.x, n.y, axis === 'x' ? n.x : 0);
          }
          const j = i * 2,
            k = ((i + 1) % pairs.length) * 2;
          if (axis === 'x') indices.push(j, j + 1, k, j + 1, k + 1, k);
          else indices.push(j, k, j + 1, j + 1, k, k + 1);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        g.setIndex(indices);
        mesh(g, mats.ribbon);
      }
      wrapStrip('x', 12);
      wrapStrip('z', 13);
      satinBow(u, v - 2, z, 0.98, [-0.27, -0.09, 0.2][col] + (row === 0 ? 0.12 : -0.1));
    }
  }

  component('CargoStrapAndBuckles', 'belt');
  const U = 1341,
    Y = 157,
    X = 150,
    Z = 141,
    R = 14;
  const outline = [];
  for (const [cx, cz, a0] of [
    [X - R, Z - R, 0],
    [-X + R, Z - R, 90],
    [-X + R, -Z + R, 180],
    [X - R, -Z + R, 270],
  ]) {
    for (let k = 0; k <= 8; k++) {
      const a = ((a0 + (90 * k) / 8) * Math.PI) / 180;
      outline.push([U + cx + R * Math.cos(a), cz + R * Math.sin(a)]);
    }
  }
  const p = [],
    index = [];
  for (let i = 0; i < outline.length; i++) {
    const [u, z] = outline[i];
    p.push(...V(u, Y - 11, z).toArray(), ...V(u, Y + 11, z).toArray());
    const k = 2 * i,
      n = 2 * ((i + 1) % outline.length);
    index.push(k, n, k + 1, k + 1, n, n + 1);
  }
  const beltGeo = new THREE.BufferGeometry();
  beltGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  beltGeo.setIndex(index);
  beltGeo.computeVertexNormals();
  mesh(beltGeo, mats.belt);
  for (const v of [Y - 11, Y + 11]) {
    const points = outline.map(([u, z]) => V(u, v, z));
    points.push(points[0]);
    const track = new THREE.CurvePath();
    for (let i = 0; i < points.length - 1; i++) track.add(new THREE.LineCurve3(points[i], points[i + 1]));
    mesh(new THREE.TubeGeometry(track, 220, 1.2, 6, true), mats.edge);
  }
  function buckle(u, z, onEnd, sign) {
    const corners = [
      [-19, -15],
      [-21, -12],
      [-21, 12],
      [-18, 15],
      [18, 15],
      [21, 12],
      [21, -12],
      [18, -15],
    ];
    const offset = sign * 4;
    const point = (a, b, o = offset) => (onEnd ? [u + o, Y + b, z + a] : [u + a, Y + b, z + o]);
    tube(
      corners.map(([a, b]) => point(a, b)),
      3.1,
      mats.light,
      48,
      true,
    );
    bar(point(-22, 0, offset + sign * 1.5), point(-6, 0, offset + sign * 1.5), 2, mats.gold);
    for (const a of [-37, -49, 34]) {
      const xyz = point(a, 0, sign * 0.85);
      stud(...xyz, onEnd ? 1 : 1.6, 1.6, onEnd ? 1.6 : 1, mats.ox);
    }
  }
  for (const sign of [-1, 1]) {
    buckle(U, sign * Z, false, sign);
    buckle(U + sign * X, 0, true, sign);
    for (const u of [1205, 1480]) loop(u, Y, sign * (Z - 3), 7, 16, 2.6, mats.gold, 'xy');
  }

  // Set the terminal in front of the upholstery, with its foot on the floor.
  root.getObjectByName('OrderTerminal').position.x = -8;
  // Batch static surfaces per independently usable component and material.
  // Keep parcels independent so the game can remove an individual delivery.
  root.updateMatrixWorld(true);
  for (const g of root.children) {
    const batches = new Map();
    g.traverse((m) => {
      if (!m.isMesh) return;
      const geom = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      geom.applyMatrix4(m.matrixWorld);
      for (const key of Object.keys(geom.attributes))
        if (!['position', 'normal'].includes(key)) geom.deleteAttribute(key);
      if (woods.has(m.material)) {
        const p = geom.attributes.position,
          n = geom.attributes.normal,
          uv = [];
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i),
            y = p.getY(i),
            z = p.getZ(i);
          const across = g.name === 'FloorAndCrossmembers' || Math.abs(n.getX(i)) > 0.65;
          uv.push((across ? z : x) / 230, (Math.abs(n.getY(i)) > 0.64 ? (across ? x : z) : y) / 85);
        }
        geom.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      }
      if (m.material === mats.red) {
        const p = geom.attributes.position,
          colors = [];
        for (let i = 0; i < p.count; i++) {
          const t = THREE.MathUtils.clamp((p.getY(i) - 55) / 180, 0, 1);
          // The glaze is slightly deeper at the lower rolled edge.
          const brightness = 0.76 + 0.24 * t;
          colors.push(brightness, brightness * 0.98, brightness * 0.96);
        }
        geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      }
      if (!batches.has(m.material)) batches.set(m.material, []);
      batches.get(m.material).push(geom);
      m.geometry.dispose();
    });
    g.clear();
    g.position.set(0, 0, 0);
    for (const [mat, geoms] of batches) {
      const joined = mergeGeometries(geoms);
      const compact = mergeVertices(joined, 0.0001);
      compact.scale(0.005, 0.005, 0.005);
      const m = new THREE.Mesh(compact, mat);
      m.name = g.name + '_' + mat.name.replaceAll(' ', '_');
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
      joined.dispose();
      for (const geo of geoms) geo.dispose();
    }
  }
  return root;
}
