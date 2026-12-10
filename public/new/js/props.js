// Tarusa Motorsport · procedural garage props
// Tool chest, floor jack, fire extinguisher, bench clutter, compressor, hose reel, shelf with helmets,
// cones, pit board and fuel cans. Everything is merged into a few vertex-coloured meshes that every
// pit shares, so the extra detail costs one draw call per pit. Coordinates are garage-local:
// x across the garage (walls at ±5.8), z from the opening (-4) to the back wall (-12), floor top at y 0.08.
import * as THREE from "three";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";

const _up = new THREE.Vector3(0, 1, 0);
const FLOOR = 0.08;

function prep(g) {
  const geo = g.index ? g.toNonIndexed() : g;
  if (!geo.attributes.uv) geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  if (!geo.attributes.normal) geo.computeVertexNormals();
  for (const k of Object.keys(geo.attributes)) if (!["position", "normal", "uv", "color"].includes(k)) geo.deleteAttribute(k);
  return geo;
}
function paint(g, color) {
  const geo = prep(g);
  const c = new THREE.Color(color);
  const n = geo.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return geo;
}
const M4 = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));
const box = (w, h, d, p, r) => new THREE.BoxGeometry(w, h, d).applyMatrix4(M4(p, r));
const cyl = (rt, rb, h, seg, p, r) => new THREE.CylinderGeometry(rt, rb, h, seg).applyMatrix4(M4(p, r));
const sph = (rad, ws, hs, p, s) => new THREE.SphereGeometry(rad, ws, hs).applyMatrix4(M4(p, [0, 0, 0], s));
function tube(a, b, r = 0.02, seg = 6) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const g = new THREE.CylinderGeometry(r, r, dir.length(), seg, 1, true);
  return g.applyMatrix4(new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize()), new THREE.Vector3(1, 1, 1)));
}

// a little builder: collect coloured parts in a local frame, then move the whole group into place
function group() {
  const parts = [];
  return {
    add(geo, color) { parts.push(paint(geo, color)); return this; },
    build(p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
      const g = mergeGeometries(parts, false);
      return g.applyMatrix4(M4(p, r, s));
    },
  };
}

// ---------------------------------------------------------------- individual props
function toolChest(seg) {
  const g = group();
  const red = "#b8231c", redDark = "#8f1711", steel = "#c9cdd0", black = "#161616";
  const W = 0.98, D = 0.56;
  // lower roll cab
  g.add(box(W, 0.86, D, [0, 0.16 + 0.43, 0]), red);
  // drawers: fronts sit slightly proud, each with a long steel handle
  const rows = [0.17, 0.17, 0.12, 0.12, 0.12];
  let y = 0.2;
  for (const h of rows) {
    g.add(box(W - 0.06, h - 0.02, 0.02, [0, y + h / 2, D / 2 + 0.01]), redDark);
    g.add(box(W * 0.62, 0.018, 0.03, [0, y + h - 0.035, D / 2 + 0.035]), steel);
    y += h;
  }
  // worktop + top chest with lid and its own drawers
  g.add(box(W + 0.04, 0.035, D + 0.04, [0, 1.04, 0]), "#3a3d40");
  g.add(box(W - 0.04, 0.42, D - 0.1, [0, 1.06 + 0.21, -0.03]), red);
  for (let k = 0; k < 3; k++) {
    g.add(box(W - 0.1, 0.1, 0.02, [0, 1.12 + k * 0.12, D / 2 - 0.07]), redDark);
    g.add(box(W * 0.5, 0.014, 0.025, [0, 1.15 + k * 0.12, D / 2 - 0.05]), steel);
  }
  g.add(box(W, 0.04, D - 0.06, [0, 1.5, -0.03]), redDark);
  // side push handle
  g.add(tube([W / 2 + 0.02, 0.86, 0.18], [W / 2 + 0.1, 0.86, 0.18], 0.014), steel);
  g.add(tube([W / 2 + 0.02, 0.86, -0.18], [W / 2 + 0.1, 0.86, -0.18], 0.014), steel);
  g.add(tube([W / 2 + 0.1, 0.86, -0.2], [W / 2 + 0.1, 0.86, 0.2], 0.016), steel);
  // casters
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(box(0.07, 0.05, 0.07, [sx * (W / 2 - 0.08), 0.135, sz * (D / 2 - 0.08)]), steel);
    g.add(cyl(0.055, 0.055, 0.04, seg, [sx * (W / 2 - 0.08), 0.06, sz * (D / 2 - 0.08)], [0, 0, Math.PI / 2]), black);
  }
  // a wrench and a can left on top
  g.add(box(0.3, 0.012, 0.035, [-0.15, 1.53, 0.12], [0, 0.4, 0]), steel);
  g.add(cyl(0.04, 0.04, 0.14, seg, [0.3, 1.59, 0.1]), "#2b6fd1");
  return g;
}

function floorJack(seg) {
  const g = group();
  const body = "#d22b1f", black = "#151515", steel = "#b8bcc0";
  g.add(box(0.28, 0.12, 0.9, [0, 0.13, 0]), body);
  g.add(box(0.22, 0.06, 0.6, [0, 0.22, 0.05]), "#a91f15");
  // lift arm + saddle
  g.add(box(0.12, 0.06, 0.5, [0, 0.24, -0.38], [0.25, 0, 0]), body);
  g.add(cyl(0.08, 0.08, 0.04, seg, [0, 0.33, -0.6]), steel);
  // pump cylinder
  g.add(cyl(0.05, 0.05, 0.22, seg, [0, 0.26, 0.32], [Math.PI / 2.6, 0, 0]), steel);
  // long handle
  g.add(tube([0, 0.24, 0.42], [0, 0.95, 1.25], 0.02), steel);
  g.add(cyl(0.028, 0.028, 0.2, seg, [0, 0.98, 1.29], [0.9, 0, 0]), black);
  // wheels
  for (const sx of [-1, 1]) {
    g.add(cyl(0.07, 0.07, 0.05, seg, [sx * 0.17, 0.07, 0.36], [0, 0, Math.PI / 2]), black);
    g.add(cyl(0.05, 0.05, 0.04, seg, [sx * 0.15, 0.05, -0.38], [0, 0, Math.PI / 2]), black);
  }
  return g;
}

function extinguisher(seg) {
  const g = group();
  const red = "#d0261c", black = "#141414";
  g.add(cyl(0.11, 0.11, 0.5, seg, [0, 0.25, 0]), red);
  g.add(sph(0.11, seg, 6, [0, 0.5, 0], [1, 0.5, 1]), red);
  g.add(cyl(0.03, 0.035, 0.08, seg, [0, 0.58, 0]), black);
  g.add(box(0.16, 0.025, 0.04, [0.03, 0.63, 0], [0, 0, -0.25]), black);
  g.add(tube([0.05, 0.58, 0], [0.16, 0.42, 0.02], 0.012), black);
  g.add(tube([0.16, 0.42, 0.02], [0.13, 0.15, 0.04], 0.012), black);
  g.add(box(0.03, 0.18, 0.2, [-0.13, 0.4, 0]), "#202020"); // wall bracket (behind)
  g.add(box(0.012, 0.3, 0.3, [-0.135, 0.95, 0]), "#d0261c"); // fire sign
  g.add(box(0.014, 0.16, 0.16, [-0.13, 0.95, 0]), "#f4f4f4");
  return g;
}

function laptop() {
  const g = group();
  g.add(box(0.42, 0.018, 0.3, [0, 0.009, 0]), "#2a2d31");
  g.add(box(0.36, 0.004, 0.16, [0, 0.02, -0.03]), "#141618");
  g.add(box(0.42, 0.28, 0.014, [0, 0.15, -0.16], [-0.2, 0, 0]), "#2a2d31");
  g.add(box(0.38, 0.24, 0.004, [0, 0.15, -0.15], [-0.2, 0, 0]), "#5fb7d6"); // screen
  g.add(box(0.2, 0.015, 0.004, [-0.05, 0.2, -0.143], [-0.2, 0, 0]), "#f5fb52"); // telemetry trace
  g.add(box(0.26, 0.015, 0.004, [0.02, 0.13, -0.155], [-0.2, 0, 0]), "#eaf6f9");
  return g;
}

function benchClutter(seg) {
  const g = group();
  const top = 1.04;
  // bench vise
  g.add(box(0.18, 0.1, 0.16, [-4.15, top + 0.05, -11.2]), "#3b5c88");
  g.add(box(0.2, 0.12, 0.05, [-4.15, top + 0.16, -11.12]), "#3b5c88");
  g.add(box(0.2, 0.12, 0.05, [-4.15, top + 0.16, -11.24]), "#3b5c88");
  g.add(tube([-4.15, top + 0.12, -11.02], [-4.15, top + 0.12, -10.9], 0.01), "#c9cdd0");
  // parts bins
  const bins = ["#f2b705", "#2a7de1", "#e04f2a", "#2fa56b"];
  bins.forEach((c, k) => g.add(box(0.16, 0.1, 0.22, [-3.75 + k * 0.19, top + 0.05, -11.55]), c));
  // spare brake disc, sprocket and a CV joint
  g.add(cyl(0.11, 0.11, 0.012, seg, [-2.95, top + 0.006, -11.15]), "#9aa0a6");
  g.add(cyl(0.035, 0.035, 0.03, seg, [-2.95, top + 0.02, -11.15]), "#5a5f64");
  g.add(cyl(0.09, 0.09, 0.012, seg, [-2.7, top + 0.006, -11.3]), "#4a4e52");
  // coffee mug
  g.add(cyl(0.04, 0.035, 0.09, seg, [-1.45, top + 0.045, -11.1]), "#0F5F4B");
  // laptop
  const lp = laptop().build([-2.15, top, -11.15], [0, 0.18, 0]);
  return { g, extra: [lp] };
}

function stool(seg) {
  const g = group();
  g.add(cyl(0.2, 0.2, 0.07, seg, [0, 0.62, 0]), "#1c1c1c");
  g.add(cyl(0.025, 0.025, 0.5, seg, [0, 0.35, 0]), "#9aa0a6");
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    g.add(box(0.28, 0.03, 0.04, [Math.cos(a) * 0.14, 0.08, Math.sin(a) * 0.14], [0, -a, 0]), "#2b2b2b");
    g.add(sph(0.03, 6, 4, [Math.cos(a) * 0.27, 0.03, Math.sin(a) * 0.27]), "#111");
  }
  return g;
}

function compressor(seg) {
  const g = group();
  g.add(cyl(0.2, 0.2, 0.8, seg, [0, 0.3, 0], [0, 0, Math.PI / 2]), "#d22b1f");
  g.add(sph(0.2, seg, 6, [0.4, 0.3, 0], [0.35, 1, 1]), "#d22b1f");
  g.add(sph(0.2, seg, 6, [-0.4, 0.3, 0], [0.35, 1, 1]), "#d22b1f");
  g.add(box(0.36, 0.2, 0.24, [0.05, 0.6, 0]), "#2a2a2a");
  g.add(cyl(0.08, 0.08, 0.05, seg, [-0.2, 0.62, 0.13], [Math.PI / 2, 0, 0]), "#9aa0a6");
  g.add(cyl(0.035, 0.035, 0.02, seg, [0.3, 0.6, 0.12], [Math.PI / 2, 0, 0]), "#f4f4f4"); // gauge
  g.add(tube([-0.45, 0.55, 0], [-0.62, 0.75, 0], 0.016), "#9aa0a6");
  for (const sx of [-1, 1]) g.add(cyl(0.09, 0.09, 0.04, seg, [-0.25, 0.09, sx * 0.2], [Math.PI / 2, 0, 0]), "#151515");
  g.add(box(0.06, 0.1, 0.3, [0.3, 0.05, 0]), "#2a2a2a");
  return g;
}

function hoseReel(seg) {
  const g = group();
  g.add(box(0.04, 0.5, 0.5, [0, 0, 0]), "#2a2a2a");
  g.add(cyl(0.26, 0.26, 0.03, seg, [0.08, 0, 0], [0, 0, Math.PI / 2]), "#f2b705");
  g.add(cyl(0.26, 0.26, 0.03, seg, [0.3, 0, 0], [0, 0, Math.PI / 2]), "#f2b705");
  g.add(cyl(0.18, 0.18, 0.2, seg, [0.19, 0, 0], [0, 0, Math.PI / 2]), "#1a1a1a");
  for (let k = 0; k < 3; k++) g.add(new THREE.TorusGeometry(0.2, 0.015, 5, seg).applyMatrix4(M4([0.12 + k * 0.07, 0, 0], [0, Math.PI / 2, 0])), "#1a1a1a");
  g.add(tube([0.2, -0.2, 0.05], [0.24, -1.1, 0.25], 0.015), "#1a1a1a");
  return g;
}

function helmet(color, seg) {
  const g = group();
  g.add(sph(0.16, seg, 8, [0, 0.15, 0], [1, 0.95, 1.12]), color);
  g.add(box(0.2, 0.08, 0.02, [0, 0.16, 0.16], [-0.2, 0, 0]), "#151a1c"); // visor
  g.add(box(0.33, 0.03, 0.36, [0, 0.03, 0]), "#151515");
  g.add(box(0.025, 0.2, 0.3, [0, 0.27, -0.02], [0.2, 0, 0]), "#F5FB52"); // stripe
  return g;
}

function shelf(seg) {
  const g = group();
  g.add(box(2.6, 0.04, 0.36, [1.6, 1.75, -11.67]), "#4b4f53");
  for (const x of [0.5, 2.7]) g.add(box(0.03, 0.22, 0.3, [x, 1.63, -11.7]), "#2a2a2a");
  const h1 = helmet("#ffffff", seg).build([0.75, 1.77, -11.65], [0, 0.5, 0]);
  const h2 = helmet("#0F5F4B", seg).build([1.25, 1.77, -11.65], [0, -0.3, 0]);
  return { g, extra: [h1, h2] };
}

function cone(seg) {
  const g = group();
  g.add(box(0.36, 0.03, 0.36, [0, 0.015, 0]), "#e8551c");
  g.add(cyl(0.025, 0.14, 0.55, seg, [0, 0.3, 0]), "#f25a1d");
  g.add(cyl(0.085, 0.11, 0.1, seg, [0, 0.28, 0]), "#f4f4f4");
  g.add(cyl(0.05, 0.07, 0.06, seg, [0, 0.43, 0]), "#f4f4f4");
  return g;
}

function pitBoard() {
  const g = group();
  g.add(box(0.06, 0.9, 0.62, [0, 0.45, 0]), "#151515");
  g.add(box(0.02, 0.14, 0.42, [0.04, 0.72, 0]), "#F5FB52");
  g.add(box(0.02, 0.1, 0.32, [0.04, 0.5, -0.05]), "#f4f4f4");
  g.add(box(0.02, 0.1, 0.44, [0.04, 0.32, 0]), "#f4f4f4");
  g.add(box(0.03, 0.04, 0.62, [0, 0.92, 0]), "#9aa0a6");
  return g;
}

function jerryCan() {
  const g = group();
  g.add(box(0.17, 0.46, 0.34, [0, 0.23, 0]), "#c41e14");
  g.add(box(0.18, 0.04, 0.3, [0, 0.12, 0]), "#9e170f");
  g.add(box(0.18, 0.04, 0.3, [0, 0.32, 0]), "#9e170f");
  g.add(box(0.05, 0.05, 0.2, [0, 0.5, -0.04]), "#9e170f");
  g.add(cyl(0.03, 0.03, 0.06, 8, [0, 0.49, 0.12], [0.5, 0, 0]), "#1a1a1a");
  return g;
}

function trophy(color, scale, seg) {
  const g = group();
  const prof = [[0, 0], [0.09, 0], [0.09, 0.03], [0.03, 0.05], [0.022, 0.16], [0.05, 0.2], [0.1, 0.24], [0.115, 0.34], [0.12, 0.38], [0.11, 0.38], [0.1, 0.27], [0, 0.25]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  g.add(new THREE.LatheGeometry(prof, seg), color);
  for (const s of [-1, 1]) g.add(new THREE.TorusGeometry(0.05, 0.01, 5, 10, Math.PI).applyMatrix4(M4([s * 0.12, 0.32, 0], [0, 0, s * -Math.PI / 2])), color);
  g.add(box(0.16, 0.05, 0.16, [0, -0.025, 0]), "#1c1c1c");
  g.add(box(0.1, 0.025, 0.005, [0, -0.025, 0.081]), "#d9b44a");
  return g.build([0, 0.05, 0], [0, 0, 0], [scale, scale, scale]);
}

// ---------------------------------------------------------------- public
export function buildProps({ detail = "high" } = {}) {
  const seg = detail === "high" ? 16 : 10;
  const list = [];
  // rolling tool chest on the right, drawers facing into the garage
  list.push(toolChest(seg).build([4.75, FLOOR, -6.3], [0, -Math.PI / 2, 0]));
  // floor jack by the car, handle toward the lane
  list.push(floorJack(seg).build([2.9, FLOOR, -5.0], [0, 0.7, 0]));
  // extinguisher on the right wall near the opening
  list.push(extinguisher(seg).build([5.5, FLOOR + 0.3, -4.75]));
  // bench clutter, laptop, stool, compressor
  const bench = benchClutter(seg);
  list.push(bench.g.build(), ...bench.extra);
  list.push(stool(seg).build([-2.7, FLOOR, -10.35]));
  list.push(compressor(seg).build([-0.4, FLOOR, -11.35]));
  // hose reel on the left wall
  list.push(hoseReel(seg).build([-5.63, 2.0, -9.3]));
  // shelf with helmets on the back wall
  const sh = shelf(seg);
  list.push(sh.g.build(), ...sh.extra);
  // pit board leaning on the left wall, cones at the box corners
  list.push(pitBoard().build([-5.45, FLOOR, -4.9], [0, 0, -0.12]));
  list.push(cone(seg).build([-4.9, 0, -3.1]));
  list.push(cone(seg).build([4.9, 0, -3.1]));
  // rubber mat under the car
  list.push(paint(box(4.6, 0.012, 3.2, [0.4, FLOOR + 0.006, -7.6], [0, 0.55, 0]), "#1f2326"));

  const base = mergeGeometries(list, false);
  const cans = mergeGeometries([jerryCan().build([4.7, FLOOR, -11.35]), jerryCan().build([4.25, FLOOR, -11.4], [0, 0.2, 0])], false);

  // trophies for a season: ranks like [1, 7] → gold cup for AIR 1, silver for 2–3, bronze for the rest
  function trophies(ranks) {
    if (!ranks.length) return null;
    const parts = ranks.slice(0, 3).map((r, k) => {
      const color = r === 1 ? "#e3b53b" : r <= 3 ? "#c9ced3" : "#b8733a";
      const s = r === 1 ? 1.25 : 1;
      return trophy(color, s, seg).applyMatrix4(M4([2.05 + k * 0.32, 1.77, -11.65]));
    });
    return mergeGeometries(parts, false);
  }
  return { base, cans, trophies };
}
