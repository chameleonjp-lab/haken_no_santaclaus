// Orthographic construction stations are in pixels of the supplied 1536 × 864 turnaround.
// Sheet height maps to 4.0 metres. +Y up, +Z forward. Bins are retained for verification.
import * as T from "three";

import { addHand } from "./hands.mjs";
import { fittedStations } from "./sections.mjs";
const S = 0.005;
const V = (x, y, u) => new T.Vector3(x * S, (823 - y) * S, (590 - u) * S);
const color = {
  fur: 0x4b4752,
  skin: 0xae8975,
  hoof: 0x795842,
  horn: 0xb49579,
  ivory: 0xf3dfc0,
  ear: 0xae5d5a,
  eye: 0xe89443,
  black: 0x28202a,
  tongue: 0xb3444a,
  gold: 0xc38b49,
  leather: 0xaa4147,
  teal: 0x387b79,
  strap: 0x573f32,
};
function slope(a, b) {
  return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
}
function station(rows, t) {
  const i = Math.min(
    rows.length - 2,
    Math.max(
      0,
      rows.findIndex((r, j) => j < rows.length - 1 && t <= rows[j + 1][0]),
    ),
  );
  const r = rows[i],
    q = rows[i + 1],
    h = q[0] - r[0],
    f = T.MathUtils.clamp((t - r[0]) / h, 0, 1),
    p = rows[Math.max(0, i - 1)],
    n = rows[Math.min(rows.length - 1, i + 2)];
  return r.slice(1).map((v, j) => {
    const k = j + 1,
      d = (q[k] - v) / h,
      a = i ? slope((v - p[k]) / (r[0] - p[0]), d) : d,
      b = i < rows.length - 2 ? slope(d, (n[k] - q[k]) / (n[0] - q[0])) : d;
    return (
      (2 * f ** 3 - 3 * f * f + 1) * v +
      (f ** 3 - 2 * f * f + f) * h * a +
      (-2 * f ** 3 + 3 * f * f) * q[k] +
      (f ** 3 - f * f) * h * b
    );
  });
}
const pow = (v, e) => Math.sign(v) * Math.abs(v) ** e;
export function makeKrampus() {
  const group = new T.Group();
  group.name = "Krampus";
  const mats = Object.fromEntries(
    Object.entries(color).map(([n, c]) => [
      n,
      new T.MeshStandardMaterial({
        name: n,
        color: c,
        roughness: n === "gold" ? 0.34 : 0.81,
        metalness: n === "gold" ? 0.58 : 0,
      }),
    ]),
  );
  const chainBrass = mats.gold.clone();
  chainBrass.color.setHex(0xaa713a);
  chainBrass.roughness = 0.31;
  const parcelRibbon = mats.gold.clone();
  parcelRibbon.color.setHex(0xd6b175);
  parcelRibbon.roughness = 0.52;
  function add(name, material, geom, category, bake = true) {
    const mesh = new T.Mesh(geom, mats[material]);
    if (material === "gold" && category === "chain") mesh.material = chainBrass;
    if (material === "gold" && category === "ribbon") mesh.material = parcelRibbon;
    mesh.name = name;
    mesh.userData = { material, category, bake };
    group.add(mesh);
    return mesh;
  }
  // Horizontal lofts derive width AND depth independently; elliptical sections round all four quadrants.
  function loft(
    name,
    mat,
    rows,
    {
      side = 1,
      exp = 1,
      category = mat,
      N = 36,
      step = 5,
      bake = true,
      ripple = 0,
    } = {},
  ) {
    const pos = [],
      uv = [],
      idx = [];
    const M = Math.max(4, Math.ceil((rows.at(-1)[0] - rows[0][0]) / step));
    for (let j = 0; j <= M; j++) {
      const f = j / M,
        y = T.MathUtils.lerp(rows[0][0], rows.at(-1)[0], f),
        [xl, xr, uf, ub] = station(rows, y);
      for (let i = 0; i <= N; i++) {
        const a = (2 * Math.PI * i) / N,
          co = pow(Math.cos(a), exp),
          si = pow(Math.sin(a), exp),
          rr =
            1 + ripple * Math.cos(2 * Math.PI * f * 14) * Math.sin(Math.PI * f);
        pos.push(
          ...V(
            side * ((xl + xr) / 2 + ((xr - xl) * co * rr) / 2),
            y,
            (uf + ub) / 2 - ((ub - uf) * si * rr) / 2,
          ).toArray(),
        );
        uv.push(i / N, 1 - f);
      }
    }
    for (let j = 0; j < M; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          b = a + 1,
          c = a + N + 1,
          d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    // Distinct cap vertices keep the underside of a hoof and the end of a cuff planar.
    for (const [j, top] of [
      [0, true],
      [M, false],
    ]) {
      const start = pos.length / 3,
        off = j * (N + 1);
      let cx = 0,
        cy = 0,
        cz = 0;
      for (let i = 0; i < N; i++) {
        cx += pos[(off + i) * 3];
        cy += pos[(off + i) * 3 + 1];
        cz += pos[(off + i) * 3 + 2];
      }
      pos.push(cx / N, cy / N, cz / N);
      uv.push(0.5, top ? 1 : 0);
      for (let i = 0; i < N; i++) {
        let a = off + i,
          b = off + i + 1;
        idx.push(start, top ? b : a, top ? a : b);
      }
    }
    if (side === -1)
      for (let i = 0; i < idx.length; i += 3)
        [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    geo.userData.sectionGrid = [N, M];
    const normals = geo.attributes.normal;
    for (let j = 0; j <= M; j++) {
      const a = j * (N + 1),
        b = a + N,
        v = new T.Vector3()
          .fromBufferAttribute(normals, a)
          .add(new T.Vector3().fromBufferAttribute(normals, b))
          .normalize();
      normals.setXYZ(a, v.x, v.y, v.z);
      normals.setXYZ(b, v.x, v.y, v.z);
    }
    return add(name, mat, geo, category, bake);
  }
  function ball(
    name,
    mat,
    x,
    y,
    u,
    rx,
    ry,
    rz,
    rot = 0,
    category = mat,
    bake = true,
  ) {
    const small = Math.max(rx, ry, rz) < 8;
    const geo = new T.SphereGeometry(1, small ? 14 : 28, small ? 10 : 18);
    geo.scale(rx * S, ry * S, rz * S);
    geo.rotateZ(rot);
    const p = V(x, y, u);
    geo.translate(p.x, p.y, p.z);
    return add(name, mat, geo, category, bake);
  }
  // A continuous convex eye prevents the iris from disappearing into a separate black shell in profile.
  function makeEye(side, label) {
    const g = new T.SphereGeometry(1, 68, 42),
      p = g.attributes.position,
      colors = [];
    const irisA = new T.Color(0xe99651),
      irisB = new T.Color(0xffbe78),
      lid = new T.Color(0x362a30),
      black = new T.Color(0x211927);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) * side,
        y = p.getY(i),
        z = p.getZ(i),
        d = ((x + 0.075) / 0.88) ** 2 + ((y - 0.12) / 0.66) ** 2;
      const coverage =
        (1 - T.MathUtils.smoothstep(d, 0.94, 1.05)) *
        T.MathUtils.smoothstep(z, -0.045, 0.09);
      const col = lid
        .clone()
        .lerp(irisA.clone().lerp(irisB, (y + 1) * 0.5), coverage);
      const pupil = ((x + 0.16) / 0.105) ** 2 + ((y - 0.15) / 0.52) ** 2;
      col.lerp(black, (1 - T.MathUtils.smoothstep(pupil, 0.8, 1.2)) * coverage);
      colors.push(col.r, col.g, col.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.scale(20.1 * S, 15 * S, 13.4 * S);
    g.rotateY(side * 0.62);
    g.rotateZ(side * 0.11);
    const pos = V(side * 24.5, 266.9, 519.6);
    g.scale(1.09, 1.06, 0.775);
    g.translate(pos.x, pos.y, pos.z + 0.005);
    const e = add("Eye_" + label, "eye", g, "eyes", false);
    e.material = new T.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.44,
    });
  }
  function box(name, mat, x, y, u, w, h, d, rad, category, bake = true) {
    // Round all twelve edges without introducing beveled creases at the corners.
    const geo = new T.BoxGeometry(w * S, h * S, d * S, 8, 8, 6),
      p = geo.attributes.position,
      n = geo.attributes.normal,
      center = V(x, y, u),
      a = new T.Vector3(),
      b = new T.Vector3(),
      k = rad * S;
    for (let i = 0; i < p.count; i++) {
      a.fromBufferAttribute(p, i);
      b.set(
        T.MathUtils.clamp(a.x, (-w * S) / 2 + k, (w * S) / 2 - k),
        T.MathUtils.clamp(a.y, (-h * S) / 2 + k, (h * S) / 2 - k),
        T.MathUtils.clamp(a.z, (-d * S) / 2 + k, (d * S) / 2 - k),
      );
      a.sub(b).normalize();
      n.setXYZ(i, a.x, a.y, a.z);
      a.multiplyScalar(k).add(b).add(center);
      p.setXYZ(i, a.x, a.y, a.z);
    }
    return add(name, mat, geo, category, bake);
  }
  function loop(name, mat, center, U, W, r, category) {
    const pts = [];
    for (let i = 0; i < 32; i++) {
      let a = (i / 32) * Math.PI * 2;
      pts.push(
        center
          .clone()
          .addScaledVector(U, Math.cos(a))
          .addScaledVector(W, Math.sin(a)),
      );
    }
    const path = new T.CatmullRomCurve3(pts, true);
    return add(
      name,
      mat,
      new T.TubeGeometry(path, 36, r * S, 8, true),
      category,
      false,
    );
  }
  const both = (f) => {
    for (const s of [-1, 1]) f(s, s < 0 ? "R" : "L");
  };
  const torso = [
    [300, -17, 17, 554, 612],
    [317, -58, 58, 541, 633],
    [336, -89, 89, 526, 651],
    [358, -109, 109, 512, 665],
    [384, -106, 106, 500, 670],
    [405, -96, 96, 498, 663],
    [425, -87, 87, 505, 655],
    [449, -76, 76, 515, 645],
    [468, -67, 68, 521, 638],
    [482, -67, 70, 522, 636],
    [501, -73, 75, 522, 644],
    [523, -80, 83, 524, 655],
    [542, -79, 81, 529, 655],
    [553, -61, 62, 535, 647],
    [562, -15, 18, 558, 624],
    [566, -1, 2, 584, 594],
  ];
  loft("Torso", "fur", torso, { category: "torso", N: 64, step: 3.2 });
  const skull = [
    [191, -2, 2, 564, 573],
    [196, -19, 21, 542, 600],
    [206, -37, 39, 528, 623],
    [225, -53, 54, 507, 637],
    [244, -58, 59, 508, 644],
    [264, -61, 62, 514, 646],
    [281, -65, 66, 519, 646],
    [301, -65, 65, 523, 648],
    [322, -65, 65, 533, 645],
    [342, -49, 51, 545, 631],
    [354, -6, 6, 575, 601],
  ];
  loft("CrownNape", "fur", skull, { category: "head", N: 56, step: 3 });
  const horn = [
    [25.6, 42.7, 44, 572, 577],
    [30, 46, 63, 575, 604],
    [40, 57, 80, 592, 622],
    [50, 65, 90, 602, 632],
    [65, 74, 101, 611, 641],
    [85, 78, 109, 614, 648],
    [104, 76, 111, 609, 648],
    [125, 68, 109, 594, 642],
    [145, 54, 104, 574, 633],
    [165, 39, 94, 558, 620],
    [185, 27, 83, 547, 606],
    [200, 18, 74, 541, 597],
    [214, 16, 65, 544, 587],
    [224, 23, 56, 550, 580],
    [230, 33, 48, 560, 574],
  ];
  const arm = [
    [332, 89, 100, 588, 612],
    [342, 82, 117, 572, 632],
    [356, 77, 132, 562, 644],
    [375, 78, 141, 557, 645],
    [391, 80, 142, 559, 642],
    [410, 81, 138, 569, 636],
    [427, 80, 141, 575, 634],
    [440, 78, 148, 571, 642],
    [455, 85, 157, 567, 648],
    [474, 86, 162, 563, 647],
    [487, 89, 160, 561, 643],
    [501, 95, 158, 561, 635],
    [513, 103, 154, 563, 624],
    [527, 114, 150, 566, 615],
    [535, 115, 148, 568, 611],
  ];
  const leg = [
    [490, 23, 53, 552, 623],
    [502, 15, 72, 537, 640],
    [521, 8, 87, 530, 653],
    [544, -3, 100, 525, 658],
    [562, 1, 105, 523, 647],
    [581, 7, 107, 522, 642],
    [601, 12, 104, 523, 636],
    [619, 21, 98, 529, 625],
    [637, 30, 93, 536, 623],
    [648, 30, 96, 542, 632],
    [664, 30, 99, 554, 639],
    [678, 31, 97, 560, 640],
    [693, 37, 91, 568, 637],
    [710, 42, 88, 578, 633],
    [723, 42, 89, 579, 633],
    [736, 40, 93, 575, 635],
    [751, 37, 99, 565, 638],
    [765, 40, 102, 553, 637],
    [774, 42, 101, 548, 632],
    [783, 46, 96, 549, 626],
    [790, 56, 89, 560, 617],
  ];
  both((s, L) => {
    loft(
      "Horn_" + L,
      "horn",
      [
        horn[0],
        ...fittedStations["horn" + L],
        ...horn.filter((r) => r[0] > 186),
      ],
      { side: s, category: "horns", N: 40, step: 2.8, ripple: 0.0035 },
    );
    loft("Arm_" + L, "fur", arm, {
      side: s,
      category: "arms",
      N: 40,
      step: 3.4,
    });
    loft(
      "Leg_" + L,
      "fur",
      [
        ...leg.filter((r) => r[0] < 646),
        ...fittedStations["leg" + L],
        ...leg.filter((r) => r[0] > 771),
      ],
      { side: s, category: "legs", N: 44, step: 3.6 },
    );
    // Two independent rounded hoof shells; the cleft is narrow at the heel and open at the toe.
    for (const k of [-1, 1]) {
      const rows = [
        [770, 73 + k * 14, 74 + k * 14, 569, 611],
        [773, 62 + k * 15, 83 + k * 15, 554, 621],
        [781, 59 + k * 16, 88 + k * 16, 539, 625],
        [791, 58 + k * 16.5, 90 + k * 16.5, 535, 625],
        [808, 57 + k * 17, 91 + k * 17, 530, 625],
        [820, 56 + k * 18, 91 + k * 18, 527, 625],
        [822, 58 + k * 18, 90 + k * 18, 528, 624],
      ];
      loft("Hoof_" + L + k, "hoof", rows, {
        side: s,
        category: "hooves",
        exp: 0.4,
        step: 2.5,
        N: 32,
      });
    }
    // Two convex shells surround a cupped ear. The slanted opening faces sideways as well as forward.
    const shape = new T.SplineCurve(
      [
        [45, 236],
        [53, 230],
        [72, 227],
        [93, 227],
        [107, 225.5],
        [101, 238],
        [91, 251],
        [78, 258],
        [65, 259],
        [53, 254],
      ].map(([x, y]) => new T.Vector2(x, y)),
    );
    const outline = shape.getPoints(52);
    const rings = [],
      inds = [],
      tex = [],
      cols = [];
    const cx = 75,
      cy = 243;
    const radii = [0.012, 0.35, 0.56, 0.69, 0.82, 1, 0.93, 0.62, 0.025];
    const depth = [-6, -8, -10, -13, -13, -4, 3, 7, 8];
    for (let k = 0; k < radii.length; k++)
      for (let i = 0; i < outline.length; i++) {
        const f = radii[k],
          x = cx + (outline[i].x - cx) * f,
          y = cy + (outline[i].y - cy) * f,
          u = 556 + (x - 45) * 0.79 + depth[k];
        rings.push(...V(s * x, y, u).toArray());
        tex.push(i / (outline.length - 1), k / (radii.length - 1));
        const color = new T.Color(
          k < 3 ? 0xbc605f : k === 3 ? 0x82535a : 0x49434c,
        );
        cols.push(color.r, color.g, color.b);
      }
    const N = outline.length;
    for (let k = 0; k < radii.length - 1; k++)
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N,
          a = k * N + i,
          b = k * N + j,
          c = a + N,
          d = b + N;
        inds.push(a, c, b, b, c, d);
      }
    // Close the tiny end rings, keeping the outer surface winding positive on both sides.
    for (let i = 1; i < N - 1; i++) {
      inds.push(0, i, i + 1);
      const last = (radii.length - 1) * N;
      inds.push(last, last + i + 1, last + i);
    }
    if (s === 1)
      for (let i = 0; i < inds.length; i += 3)
        [inds[i + 1], inds[i + 2]] = [inds[i + 2], inds[i + 1]];
    const ear = new T.BufferGeometry();
    ear.setAttribute("position", new T.Float32BufferAttribute(rings, 3));
    ear.setAttribute("color", new T.Float32BufferAttribute(cols, 3));
    ear.setAttribute("uv", new T.Float32BufferAttribute(tex, 2));
    ear.setIndex(inds);
    ear.computeVertexNormals();
    const e = add("Ear_" + L, "fur", ear, "ears", false);
    e.material = new T.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.8,
      side: T.DoubleSide,
    });
  });
  // The head and face have separate, fully rounded volumes for the jaw, mask, cheeks and muzzle.
  loft(
    "Face",
    "skin",
    [
      [222, -9, 9, 517, 560],
      [232, -29, 29, 508, 563],
      [250, -43, 43, 514, 555],
      [266, -51, 51, 512, 554],
      [280, -52, 52, 495, 553],
      [292, -49, 49, 488, 549],
      [310, -39, 39, 488, 540],
      [325, -26, 26, 504, 534],
      [333, -8, 8, 515, 526],
    ],
    { category: "face", N: 56, step: 2.4 },
  );
  both((s, L) => {
    ball("Cheek_" + L, "skin", s * 39, 284, 524, 18, 22, 24, s * 0.23, "face");
    makeEye(s, L);
    const brow = ball(
      "Brow_" + L,
      "skin",
      0,
      823,
      590,
      24.2,
      11.6,
      13.8,
      0,
      "brows",
    );
    brow.geometry.rotateY(s * 0.54);
    brow.geometry.rotateZ(s * 0.25);
    const anchor = V(s * 27.4, 253.5, 511.1);
    brow.geometry.translate(anchor.x, anchor.y, anchor.z);
  });
  loft(
    "NoseBridge",
    "skin",
    [
      [249, -6, 6, 512, 523],
      [258, -11, 11, 504, 531],
      [272, -13, 13, 494, 524],
      [281, -16, 16, 485, 516],
      [291, -20, 20, 471, 506],
      [300, -17, 17, 469, 502],
      [309, -5, 5, 483, 503],
    ],
    { category: "face", step: 2.2 },
  );
  ball("LowerJaw", "skin", 0, 324, 512, 34, 19, 27, 0, "mouth");
  ball("MouthOpening", "black", 0, 320, 493, 30, 10, 12, 0, "mouth");
  both((s, L) => {
    ball(
      "Muzzle_" + L,
      "skin",
      s * 16,
      306,
      492,
      24,
      18,
      24,
      -s * 0.08,
      "muzzle",
    );
    loft(
      "Fang_" + L,
      "ivory",
      [
        [313, 25, 32, 485, 494],
        [318, 25, 34, 483, 493],
        [324, 26, 33, 485, 493],
        [332, 27, 31, 488, 492],
        [336, 28, 28.6, 490, 490.7],
      ],
      { side: s, category: "fangs", N: 22, step: 1.5 },
    );
  });
  loft(
    "Nose",
    "black",
    [
      [289, -9, 9, 469, 484],
      [292, -18, 18, 464, 486],
      [296, -19, 19, 464, 486],
      [302, -12, 12, 467, 483],
      [307, -3, 3, 472, 478],
    ],
    { category: "nose", exp: 0.75, step: 1.5 },
  );
  loft(
    "Tongue",
    "tongue",
    [
      [324, -4, 6, 488, 498],
      [330, -8, 10, 483, 494],
      [340, -9, 9, 477, 491],
      [350, -8, 8, 477, 489],
      [356, -4, 5, 480, 487],
      [360, -1, 1, 483, 486],
    ],
    { category: "tongue", step: 1.8, N: 28 },
  );
  // Locks follow the torso surface. Only the taper projects beyond its underlying pelt.
  function strand(name, rows, s, category) {
    return loft(name, "fur", rows, { side: s, category, N: 24, step: 3.5 });
  }
  both((s, L) => {
    strand(
      "BangsOuter_" + L,
      [
        [199, 13, 22, 537, 553],
        [207, 14, 32, 521, 548],
        [219, 17, 34, 511, 541],
        [233, 18, 33, 502, 534],
        [244, 21, 27, 502, 523],
        [249, 23, 24, 506, 516],
      ],
      s,
      "mane",
    );
    strand(
      "BangsInner_" + L,
      [
        [194, 0, 10, 549, 565],
        [204, -1, 17, 528, 554],
        [222, -1, 20, 509, 546],
        [237, 2, 16, 503, 533],
        [248, 8, 11, 504, 519],
        [252, 9, 10, 507, 515],
      ],
      s,
      "mane",
    );
    strand(
      "SideMane_" + L,
      [
        [235, 44, 59, 561, 614],
        [253, 45, 68, 553, 629],
        [275, 47, 73, 542, 640],
        [287, 53, 79, 540, 648],
        [300, 66, 89, 545, 652],
        [307, 81, 88, 553, 646],
      ],
      s,
      "mane",
    );
    strand(
      "ManeShoulder_" + L,
      [
        [263, 49, 61, 568, 616],
        [285, 50, 74, 552, 639],
        [305, 47, 87, 544, 652],
        [321, 52, 103, 538, 662],
        [339, 63, 124, 535, 669],
        [357, 78, 134, 541, 663],
        [377, 94, 139, 550, 652],
        [396, 106, 133, 560, 636],
        [411, 112, 123, 569, 609],
        [419, 114, 116, 578, 596],
      ],
      s,
      "mane",
    );
    strand(
      "ManeChestOuter_" + L,
      [
        [298, 29, 58, 547, 602],
        [320, 31, 77, 526, 579],
        [342, 30, 91, 510, 562],
        [363, 27, 94, 503, 550],
        [388, 21, 83, 500, 538],
        [407, 20, 69, 501, 529],
        [425, 23, 50, 504, 525],
        [441, 26, 34, 512, 522],
        [445, 28, 29, 517, 520],
      ],
      s,
      "mane",
    );
    strand(
      "ManeChestInner_" + L,
      [
        [307, 0, 32, 531, 555],
        [330, 0, 47, 516, 549],
        [348, 0, 51, 506, 537],
        [364, 0, 56, 502, 531],
        [383, 0, 52, 497, 531],
        [401, 0, 44, 497, 526],
        [422, 2, 35, 501, 525],
        [439, 4, 24, 508, 528],
        [453, 5, 12, 516, 526],
        [459, 6, 7, 520, 524],
      ],
      s,
      "mane",
    );
    strand(
      "ManeNape_" + L,
      [
        [208, 9, 25, 599, 623],
        [232, 6, 43, 613, 640],
        [251, 13, 54, 615, 654],
        [257, 24, 56, 616, 655],
        [271, 28, 56, 615, 647],
        [286, 29, 60, 618, 650],
        [310, 37, 66, 624, 660],
        [327, 43, 65, 636, 665],
        [339, 52, 54, 647, 654],
      ],
      s,
      "mane",
    );
  });
  both((s, L) => {
    addHand(group, s, L);
    loft(
      "Cuff_" + L,
      "leather",
      [
        [519, 111, 151, 565, 617],
        [521, 110, 157, 563, 619],
        [532, 111, 156, 561, 615],
        [538, 115, 150, 564, 612],
      ],
      { side: s, category: "cuffs", N: 36, step: 2.1 },
    );
    for (let i = 0; i < 10; i++) {
      let a = (2 * Math.PI * i) / 10;
      ball(
        "Stud_" + L + i,
        "gold",
        s * (134 + 22.8 * Math.cos(a)),
        527,
        590 - 26 * Math.sin(a),
        2.3,
        2.3,
        2.3,
        0,
        "cuffs",
        false,
      );
    }
  });
  loft(
    "Belt",
    "leather",
    [
      [465, -66, 68, 521, 638],
      [467, -68, 70, 518, 640],
      [484, -70, 72, 518, 641],
      [487, -68, 71, 520, 639],
    ],
    { category: "belt", step: 1.8, N: 56 },
  );
  box("Buckle", "gold", 2, 478, 517, 34, 25, 7, 2, "belt", false);
  for (const s of [-1, 1])
    box(
      "BuckleInset" + s,
      "leather",
      2 + s * 7.5,
      478,
      512.9,
      10,
      14,
      2,
      0.8,
      "belt",
      false,
    );
  // Bell suspension, flared bronze shell and separate round clapper.
  for (const [i, x] of [-47, 3, 52].entries()) {
    const u = i === 1 ? 512 : 523;
    loop(
      "BellLoop" + i,
      "gold",
      V(x, 499, u),
      new T.Vector3(4.1 * S, 0, 0),
      new T.Vector3(0, 5.5 * S, 0),
      1.5,
      "bells",
    );
    const profile = [
      [503, 5],
      [506, 10],
      [513, 14],
      [525, 16],
      [528, 18.5],
      [531, 18.8],
      [533, 17],
      [534, 12],
    ];
    loft(
      "Bell" + i,
      "gold",
      profile.map(([y, r]) => [y, x - r, x + r, u - r, u + r]),
      { category: "bells", step: 1.4, N: 32 },
    );
    ball("Clapper" + i, "gold", x, 533, u, 6, 7, 6, 0, "bells", false);
  }
  const chainDepth = [
    [322, 561],
    [347, 554],
    [365, 532],
    [385, 514],
    [398, 504],
    [405, 499],
    [410, 501],
    [416, 505],
    [422, 511],
    [428, 516.5],
    [434, 524],
    [440, 531.5],
    [446, 543],
    [452, 551],
    [456, 554],
    [466, 557],
  ];
  // Relieve the sockets for the inset eyes and curve the mane against the upper ribcage.
  for (const piece of group.children) {
    const g = piece.geometry,
      p = g.attributes.position;
    const face = piece.name === "Face" || piece.name.startsWith("Cheek_");
    const chestFur =
      piece.userData.material === "fur" &&
      ["torso", "mane", "arms"].includes(piece.userData.category);
    const cuff = piece.name.startsWith("Cuff") || piece.name.startsWith("Stud");
    if (!face && !chestFur && !cuff) continue;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i) / S,
        y = 823 - p.getY(i) / S,
        u = 590 - p.getZ(i) / S;
      if (face && y > 239 && y < 303 && u < 554) {
        const socket =
          Math.exp(
            -(((Math.abs(x) - 28) / 23) ** 2 + ((y - 268) / 17.5) ** 2),
          ) * T.MathUtils.clamp((554 - u) / 22, 0, 1);
        u += 21 * socket;
        x -= Math.sign(x) * 6 * socket;
      }
      if (chestFur && y >= 322 && y <= 466 && u < 591) {
        const d = station(
          [
            [322, 0],
            [338, 28],
            [348, 45],
            [366, 35],
            [385, 20],
            [400, 10],
            [419, 2],
            [437, 0],
            [466, 0],
          ],
          y,
        )[0];
        const chainX = Math.abs(
          75 -
            (142 * (y - 347)) / 109 +
            3.2 * Math.sin((Math.PI * (y - 347)) / 109),
        );
        u +=
          d *
          Math.exp(-(Math.min(0, Math.abs(x) - chainX) ** 2) / 1000) *
          T.MathUtils.clamp((591 - u) / 45, 0, 1);
        const target = station(chainDepth, y)[0];
        const lateral = Math.abs(x) - chainX,
          blend =
            T.MathUtils.smoothstep(y, 327, 345) *
            (1 - T.MathUtils.smoothstep(y, 457, 466)) *
            T.MathUtils.smoothstep(lateral, -20, -2);
        const shell = target + 2 + 0.49 * lateral;
        u += Math.max(0, shell - u) * blend;
      }
      if (cuff) y += 0.17 * (u - 590) - 0.12 * (Math.abs(x) - 134);
      const v = V(x, y, u);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    if (g.userData.sectionGrid) {
      const [n, m] = g.userData.sectionGrid,
        norm = g.attributes.normal;
      for (let j = 0; j <= m; j++) {
        const a = j * (n + 1),
          b = a + n,
          v = new T.Vector3()
            .fromBufferAttribute(norm, a)
            .add(new T.Vector3().fromBufferAttribute(norm, b))
            .normalize();
        norm.setXYZ(a, v.x, v.y, v.z);
        norm.setXYZ(b, v.x, v.y, v.z);
      }
    }
  }
  const chest = group.children.filter(
    (m) =>
      m.userData.material === "fur" &&
      ["torso", "mane", "arms"].includes(m.userData.category),
  );
  const probe = new T.Raycaster(),
    chainPoints = [];
  group.updateMatrixWorld(true);
  for (let i = 0; i <= 24; i++) {
    const t = i / 24,
      x = 75 - 142 * t + 3.2 * Math.sin(Math.PI * t),
      y = 347 + 109 * t,
      origin = V(x, y, 380);
    probe.set(origin, new T.Vector3(0, 0, -1));
    const hit = probe.intersectObjects(chest, false)[0];
    const point = hit ? hit.point : V(x, y, 519);
    point.z = Math.max(point.z + 2.7 * S, V(x, y, station(chainDepth, y)[0]).z);
    chainPoints.push(point);
  }
  const chain = new T.CatmullRomCurve3(chainPoints);
  for (let i = 0; i < 22; i++) {
    const f = i / 21,
      c = chain.getPointAt(f),
      t = chain.getTangentAt(f).normalize();
    const normal = new T.Vector3((0.55 - f) * 0.8, 0, 1).normalize(),
      minor = new T.Vector3().crossVectors(t, normal).normalize();
    minor.applyAxisAngle(t, (i % 2 ? 1 : -1) * 0.65);
    loop(
      "ChainLink" + i,
      "gold",
      c,
      t.clone().multiplyScalar(7.4 * S),
      minor.multiplyScalar(4.8 * S),
      2.15,
      "chain",
    );
  }
  box("Gift", "teal", 0, 342, 684, 77, 112, 59, 6, "gift");
  box("GiftRibbonFrontRear", "gold", 0, 342, 684, 14, 113, 61, 2, "ribbon");
  box("GiftRibbonBelt", "gold", 0, 335, 684, 79, 16, 62, 2, "ribbon");
  for (const s of [-1, 1]) {
    const U = new T.Vector3(9.2 * S, s * 5.9 * S, 3 * S),
      W = new T.Vector3(-s * 3.6 * S, 6.8 * S, 1.5 * S);
    loop("Bow" + s, "gold", V(s * 12, 278, 682 + s * 9), U, W, 3.8, "ribbon");
    box("HarnessStay" + s, "strap", s * 27, 383, 658, 7, 90, 9, 3, "gift");
  }
  ball("BowKnot", "gold", 0, 285, 684, 7, 6, 8, 0, "ribbon", false);
  return group;
}
