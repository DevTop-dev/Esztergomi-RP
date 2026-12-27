// A weboldal 3D modelljeit állítja elő GLB fájlokba: npm run models
import { writeFile, mkdir } from "node:fs/promises";
import * as THREE from "three";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, quantize } from "@gltf-transform/functions";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend?.(); }); }
};

const std = (name, color, roughness, metalness = 0, extra = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra }); m.name = name; return m;
};
const paint = (name, color) => {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }); m.name = name; return m;
};
const glow = (name, color, k = 3) => std(name, "#000000", 0.4, 0, { emissive: color, emissiveIntensity: k });

/** Anyagonként egyetlen hálóba gyűjt, hogy kevés legyen a rajzolási hívás. */
class Model {
  parts = new Map();
  add(mat, geo, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], scale) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute("uv"); // nincs textúra az anyagokon
    if (scale) g.scale(...scale);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
    g.translate(x, y, z);
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat).push(g);
    return this;
  }
  build(name) {
    const group = new THREE.Group(); group.name = name;
    for (const [mat, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeVertices(mergeGeometries(list)), mat);
      mesh.name = `${name}_${mat.name}`; group.add(mesh);
    }
    return group;
  }
}

const box = (w, h, d, r = 0) => (r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d));
const cyl = (a, b, h, s = 24) => new THREE.CylinderGeometry(a, b, h, s);

function extrude(points, width, bevel = 0.06) {
  const s = new THREE.Shape();
  points(s);
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 16 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  return g;
}
const poly = (pts) => (s) => { s.moveTo(...pts[0]); pts.slice(1).forEach((p) => s.lineTo(...p)); };

const WHEEL_X = 0.86, R = 0.31;
/** Karosszéria oldalprofilja valódi kerékívekkel. */
const lower = (nose) => (s) => {
  s.moveTo(-1.42, 0.28);
  s.lineTo(-WHEEL_X - 0.38, 0.28); s.absarc(-WHEEL_X, 0.28, 0.38, Math.PI, 0, true);
  s.lineTo(WHEEL_X - 0.38, 0.28); s.absarc(WHEEL_X, 0.28, 0.38, Math.PI, 0, true);
  s.lineTo(1.38, 0.28); s.quadraticCurveTo(1.5, 0.36, 1.46, 0.54);
  s.quadraticCurveTo(1.2, nose, 0.62, 0.8);
  s.lineTo(-1.28, 0.82); s.quadraticCurveTo(-1.48, 0.76, -1.46, 0.55);
};

function car(kind) {
  const white = paint("paint_white", "#e6e9ee");
  const body = kind === "sedan" ? paint("paint_graphite", "#2a313d") : white;
  const glass = std("glass", "#0b121c", 0.06, 0.95);
  const rubber = std("rubber", "#0a0b0d", 0.85);
  const rim = std("rim", "#c3c9d2", 0.25, 1);
  const trim = std("trim", "#12151a", 0.55, 0.4);
  const head = glow("headlight", "#fff2d0", 4), tail = glow("taillight", "#ff1f30", 2.5);
  const m = new Model();
  const van = kind === "ambulance";
  m.add(body, extrude(lower(0.74), 1.24), [0, 0, 0]);
  m.add(trim, box(2.5, 0.12, 1.14), [0, 0.3, 0]);
  if (van) {
    m.add(body, box(1.82, 1.02, 1.3, 0.09), [-0.52, 1.28, 0]);
    m.add(body, extrude(poly([[0.36, 0.76], [1.1, 0.76], [0.82, 1.42], [0.36, 1.46]]), 1.2));
    m.add(glass, extrude(poly([[0.56, 0.86], [1.04, 0.86], [0.82, 1.34], [0.56, 1.36]]), 1.23, 0.015));
    const red = std("stripe_red", "#c4172b", 0.4, 0.2, { emissive: "#5a0710" });
    for (const z of [-0.655, 0.655]) {
      m.add(red, box(1.72, 0.14, 0.012), [-0.52, 0.98, z]);
      m.add(red, box(0.34, 0.11, 0.012), [-0.52, 1.42, z]).add(red, box(0.11, 0.34, 0.012), [-0.52, 1.42, z]);
    }
  } else {
    m.add(glass, extrude(poly([[-0.92, 0.8], [0.64, 0.79], [0.14, 1.23], [-0.56, 1.25]]), 1.08, 0.04));
    m.add(body, box(0.78, 0.07, 1.06, 0.03), [-0.22, 1.27, 0]);
    for (const z of [-0.545, 0.545]) m.add(trim, box(0.07, 0.46, 0.015), [-0.2, 1.02, z]);
    if (kind === "police") {
      const blue = std("livery_blue", "#1546b8", 0.35, 0.3, { emissive: "#081e55" });
      for (const z of [-0.628, 0.628]) m.add(blue, box(0.86, 0.2, 0.012), [0, 0.58, z]).add(blue, box(2.4, 0.055, 0.012), [-0.02, 0.72, z]);
    }
  }
  for (const z of [-0.63, 0.63]) m.add(trim, box(0.16, 0.08, 0.12, 0.03), [0.56, 0.9, z]);
  for (const z of [-0.4, 0.4]) {
    m.add(head, box(0.05, 0.1, 0.28, 0.02), [1.475, 0.57, z]);
    m.add(tail, box(0.05, 0.09, 0.3, 0.02), [-1.49, 0.64, z]);
  }
  m.add(trim, box(0.05, 0.14, 0.42), [1.5, 0.42, 0]);
  if (kind !== "sedan") {
    const [x, y] = van ? [0.12, 1.84] : [-0.22, 1.36];
    m.add(trim, box(0.26, 0.05, 0.98, 0.02), [x, y - 0.03, 0]);
    m.add(glow("beacon_a", "#2f6bff", 5), box(0.2, 0.11, 0.36, 0.04), [x, y + 0.04, -0.27]);
    m.add(glow("beacon_b", kind === "police" ? "#ff2a3c" : "#2f6bff", 5), box(0.2, 0.11, 0.36, 0.04), [x, y + 0.04, 0.27]);
  }
  const group = m.build(kind);
  // A kerekek külön csomópontok, hogy menet közben foroghassanak.
  for (const [i, x] of [-WHEEL_X, WHEEL_X].entries())
    for (const [j, z] of [-0.56, 0.56].entries()) {
      const w = new Model();
      w.add(rubber, new THREE.TorusGeometry(R - 0.09, 0.095, 12, 32));
      w.add(rim, cyl(0.19, 0.19, 0.13, 28), [0, 0, 0], [Math.PI / 2, 0, 0]);
      for (let k = 0; k < 5; k++) w.add(trim, box(0.045, 0.14, 0.14), [Math.sin((k * 2 * Math.PI) / 5) * 0.1, Math.cos((k * 2 * Math.PI) / 5) * 0.1, 0], [0, 0, (-k * 2 * Math.PI) / 5]);
      w.add(rim, cyl(0.05, 0.05, 0.16, 16), [0, 0, 0], [Math.PI / 2, 0, 0]);
      const wheel = w.build(`wheel_${i}${j}`); wheel.position.set(x, R, z); group.add(wheel);
    }
  return group;
}

function lamp() {
  const pole = std("pole", "#262c35", 0.45, 0.8);
  return new Model()
    .add(pole, cyl(0.045, 0.085, 3.1, 10), [0, 1.55, 0])
    .add(pole, cyl(0.14, 0.17, 0.18, 12), [0, 0.09, 0])
    .add(pole, new THREE.TorusGeometry(0.32, 0.03, 8, 20, Math.PI / 2), [0.32, 3.08, 0], [0, 0, Math.PI / 2])
    .add(pole, cyl(0.06, 0.2, 0.14, 14), [0.36, 3.38, 0])
    .add(glow("lamp_light", "#ffbe72", 6), new THREE.SphereGeometry(0.1, 12, 8), [0.36, 3.29, 0])
    .build("lamp");
}

/** Az esztergomi bazilika stilizált modellje. */
function basilica() {
  const stone = std("stone", "#d6d0c3", 0.78, 0.02, { emissive: "#3a3224" });
  const stoneLit = std("stone_lit", "#e2dbcb", 0.7, 0.02, { emissive: "#6b5a3c" });
  const shade = std("stone_shade", "#8d877b", 0.9);
  const copper = std("copper", "#5f857e", 0.34, 0.75, { emissive: "#0c1f1c" });
  const window_ = glow("window", "#ffb867", 1.4);
  const gold = std("gold", "#f4d890", 0.25, 1, { emissive: "#7a5a1c" });
  const rock = std("rock", "#141920", 0.95);
  const m = new Model();
  const column = (x, y, z, h, r) => {
    m.add(stoneLit, cyl(r * 0.85, r, h, 14), [x, y, z]);
    m.add(stoneLit, box(r * 2.7, r * 0.8, r * 2.7), [x, y + h / 2, z]);
    m.add(stoneLit, box(r * 2.7, r * 0.8, r * 2.7), [x, y - h / 2, z]);
  };
  const dome = (r, x, y, z, ribs) => {
    m.add(copper, new THREE.SphereGeometry(r, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), [x, y, z], [0, 0, 0], [1, 1.14, 1]);
    for (let i = 0; i < ribs; i++) m.add(stone, new THREE.TorusGeometry(r * 1.004, r * 0.011, 5, 24, Math.PI / 2), [x, y, z], [0, (i / ribs) * Math.PI * 2, 0], [1, 1.14, 1]);
  };
  m.add(rock, cyl(12.5, 16, 2.4, 14), [0, 1.2, -1]);
  m.add(shade, box(14, 0.4, 8), [0, 2.55, -0.6]);
  for (let i = 0; i < 5; i++) m.add(stone, box(8.8 - i * 0.2, 0.12, 0.4), [0, 2.4 + i * 0.12, 4.9 - i * 0.34]);
  m.add(stone, box(12.6, 3.8, 5.6), [0, 4.6, -1.2]);
  m.add(shade, box(13, 0.34, 6), [0, 6.6, -1.2]);
  for (const x of [-5.4, -4.4, 4.4, 5.4]) {
    m.add(window_, box(0.45, 1.2, 0.05), [x, 4.6, 1.63]);
    m.add(stoneLit, box(0.68, 0.12, 0.14), [x, 5.28, 1.66]);
  }
  for (let i = 0; i < 8; i++) column(-3.7 + i * (7.4 / 7), 4.65, 3.1, 3.5, 0.22);
  m.add(window_, box(1.1, 2, 0.05), [0, 3.9, 1.63]);
  m.add(stone, box(8.5, 0.55, 2.3), [0, 6.68, 2.5]);
  const tri = new THREE.Shape(); tri.moveTo(-4.25, 0); tri.lineTo(4.25, 0); tri.lineTo(0, 1.4);
  m.add(stone, new THREE.ExtrudeGeometry(tri, { depth: 2.1, bevelEnabled: false }), [0, 6.95, 1.5]);
  for (const x of [-8, 8]) {
    m.add(stone, box(2.5, 6.6, 2.5, 0.08), [x, 5.7, 0]);
    for (const y of [5, 7.6]) m.add(window_, box(0.5, 0.95, 0.05), [x, y, 1.27]);
    for (const y of [6.3, 9.05]) m.add(shade, box(2.85, 0.26, 2.85), [x, y, 0]);
    m.add(stoneLit, cyl(0.85, 0.95, 1.4, 20), [x, 9.85, 0]);
    dome(1.08, x, 10.55, 0, 8);
    m.add(gold, box(0.07, 0.8, 0.07), [x, 12.1, 0]).add(gold, box(0.36, 0.07, 0.07), [x, 12.22, 0]);
  }
  m.add(stone, cyl(4.7, 4.9, 1.8, 48), [0, 7.6, -1.6]);
  m.add(window_, cyl(3.45, 3.45, 2.5, 48), [0, 9.7, -1.6]);
  m.add(shade, cyl(3.5, 3.5, 0.5, 48), [0, 10.7, -1.6]);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; column(Math.cos(a) * 4.2, 9.75, -1.6 + Math.sin(a) * 4.2, 2.3, 0.17); }
  m.add(stone, cyl(4.55, 4.55, 0.42, 48), [0, 11.15, -1.6]);
  m.add(shade, cyl(4.15, 4.3, 0.5, 48), [0, 11.55, -1.6]);
  dome(4, 0, 11.75, -1.6, 20);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; column(Math.cos(a) * 0.7, 16.9, -1.6 + Math.sin(a) * 0.7, 1.2, 0.09); }
  m.add(window_, cyl(0.45, 0.45, 1.2, 16), [0, 16.9, -1.6]);
  m.add(stone, cyl(0.95, 0.95, 0.2, 24), [0, 17.62, -1.6]);
  dome(0.8, 0, 17.7, -1.6, 8);
  m.add(gold, new THREE.SphereGeometry(0.18, 16, 10), [0, 18.75, -1.6]);
  m.add(gold, box(0.13, 1.5, 0.13), [0, 19.55, -1.6]).add(gold, box(0.75, 0.13, 0.13), [0, 19.85, -1.6]);
  return m.build("basilica");
}

await mkdir("public/models", { recursive: true });
for (const [name, obj] of Object.entries({ police: car("police"), ambulance: car("ambulance"), sedan: car("sedan"), lamp: lamp(), basilica: basilica() })) {
  const glb = await new GLTFExporter().parseAsync(obj, { binary: true });
  // Kvantálás: kisebb fájl és kevesebb videomemória, külön dekóder nélkül
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const doc = await io.readBinary(new Uint8Array(glb));
  await doc.transform(dedup(), prune(), quantize());
  const small = await io.writeBinary(doc);
  await writeFile(`public/models/${name}.glb`, small);
  console.log(name, (small.byteLength / 1024).toFixed(0), "kB");
}
