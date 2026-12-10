// Tarusa Motorsport · procedural Baja buggy
// Every part is built from primitives. Parts that share a material are merged into one mesh,
// and the many small coloured parts carry vertex colours, so a whole car is only 4 draw calls.
import * as THREE from "three";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";

const _up = new THREE.Vector3(0, 1, 0);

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
function place(geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));
  return geo.applyMatrix4(m);
}
const box = (w, h, d, p, r) => place(new THREE.BoxGeometry(w, h, d), p, r);
const cyl = (rt, rb, h, seg, p, r) => place(new THREE.CylinderGeometry(rt, rb, h, seg), p, r);
function tube(a, b, r = 0.022, seg = 7) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const g = new THREE.CylinderGeometry(r, r, dir.length(), seg, 1, true);
  g.applyMatrix4(new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize()), new THREE.Vector3(1, 1, 1)));
  return g;
}
function curve(points, r = 0.022, seg = 24) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(c, seg, r, 7, false);
}
function spring(a, b, radius = 0.05, turns = 7, wire = 0.011) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  class Helix extends THREE.Curve {
    getPoint(t, o = new THREE.Vector3()) { const ang = t * turns * Math.PI * 2; return o.set(Math.cos(ang) * radius, t * len - len / 2, Math.sin(ang) * radius); }
  }
  const g = new THREE.TubeGeometry(new Helix(), turns * 12, wire, 5, false);
  g.applyMatrix4(new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(_up, vb.clone().sub(va).normalize()), new THREE.Vector3(1, 1, 1)));
  return g;
}

// tyre: lathe profile (rounded shoulders) + tread blocks, axis along z
function tyreGeometry(r, w, treadPerRow) {
  const prof = [];
  const rimR = r * 0.58, hw = w / 2;
  const pts = [[rimR, -hw * 0.82], [r * 0.83, -hw], [r * 0.95, -hw * 0.92], [r, -hw * 0.62], [r, hw * 0.62], [r * 0.95, hw * 0.92], [r * 0.83, hw], [rimR, hw * 0.82]];
  for (const [x, y] of pts) prof.push(new THREE.Vector2(x, y));
  const parts = [new THREE.LatheGeometry(prof, 28)];
  for (let row = 0; row < 2; row++) {
    for (let k = 0; k < treadPerRow; k++) {
      const a = (k + row * 0.5) / treadPerRow * Math.PI * 2;
      const zOff = (row ? 1 : -1) * w * 0.2;
      const b = new THREE.BoxGeometry(0.028, w * 0.36, 0.05); // lathe axis is y: blocks sit on the x/z circle
      b.translate(r + 0.008, zOff, 0);
      b.applyMatrix4(new THREE.Matrix4().makeRotationY(a));
      parts.push(b);
    }
  }
  const t = mergeGeometries(parts.map(prep), false);
  t.rotateX(Math.PI / 2); // axis y -> z
  return t;
}

function rimGeometry(r, w) {
  const parts = [];
  parts.push(paint(cyl(r, r, w * 0.82, 20, [0, 0, 0], [Math.PI / 2, 0, 0]), "#2c2f31"));          // barrel
  parts.push(paint(cyl(r * 1.04, r * 1.04, 0.025, 20, [0, 0, w * 0.42], [Math.PI / 2, 0, 0]), "#d4d8d9")); // beadlock ring
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    parts.push(paint(box(0.032, r * 0.86, 0.03, [Math.sin(a) * r * 0.45, Math.cos(a) * r * 0.45, w * 0.4], [0, 0, -a]), "#c9cfd0"));
  }
  parts.push(paint(cyl(r * 0.25, r * 0.25, 0.08, 12, [0, 0, w * 0.4], [Math.PI / 2, 0, 0]), "#9aa1a3"));   // hub
  parts.push(paint(cyl(r * 0.62, r * 0.62, 0.012, 20, [0, 0, -w * 0.05], [Math.PI / 2, 0, 0]), "#8d9496")); // brake disc
  parts.push(paint(box(0.09, 0.07, 0.06, [r * 0.38, r * 0.42, -w * 0.05]), "#c1272d"));                    // caliper
  return mergeGeometries(parts, false);
}

export function buildBuggy({ detail = "high" } = {}) {
  const hi = detail === "high";
  const FR = "#2a2f2e", STEEL = "#7e8587", ALU = "#b9bec0", BLACK = "#161718", SPRING = "#d23b2c", GREEN = "#0F5F4B", YEL = "#F5FB52";
  const D = [];   // vertex-coloured details
  const B = [];   // body panels (per-year colour)
  const s = [-1, 1];

  // ---------- roll cage (tubular frame)
  const fr = (a, b, r = 0.024) => D.push(paint(tube(a, b, r), FR));
  for (const z of s) {
    fr([-1.0, 0.36, 0.4 * z], [0.7, 0.36, 0.36 * z]);               // lower frame member
    fr([0.7, 0.36, 0.36 * z], [1.22, 0.5, 0.2 * z]);                 // lower front
    fr([-0.58, 0.36, 0.44 * z], [-0.46, 1.5, 0.37 * z]);             // rear roll hoop
    D.push(paint(curve([[-0.46, 1.5, 0.37 * z], [-0.2, 1.55, 0.36 * z], [0.18, 1.5, 0.34 * z], [0.32, 1.42, 0.33 * z]], 0.024, 16), FR)); // roof bar (bent)
    fr([0.32, 1.42, 0.33 * z], [0.8, 0.64, 0.33 * z]);               // front bracing member
    fr([0.8, 0.64, 0.33 * z], [1.22, 0.64, 0.2 * z]);
    fr([0.8, 0.64, 0.33 * z], [0.7, 0.36, 0.36 * z]);
    fr([1.22, 0.5, 0.2 * z], [1.22, 0.64, 0.2 * z]);
    fr([-0.55, 0.8, 0.46 * z], [0.62, 0.8, 0.39 * z]);               // side impact member
    fr([-0.1, 0.36, 0.42 * z], [-0.1, 0.8, 0.44 * z], 0.018);        // vertical link
    fr([-0.46, 1.5, 0.37 * z], [-1.08, 0.88, 0.32 * z]);             // rear bracing
    fr([-1.08, 0.88, 0.32 * z], [-1.0, 0.36, 0.4 * z]);
    fr([-0.57, 0.8, 0.45 * z], [-1.08, 0.88, 0.32 * z]);
    fr([0.32, 1.42, 0.33 * z], [0.62, 0.8, 0.39 * z], 0.016);       // fore-aft brace
  }
  for (const [x, y, w] of [[-0.46, 1.5, 0.37], [0.32, 1.42, 0.33], [1.22, 0.5, 0.2], [1.22, 0.64, 0.2], [-1.0, 0.36, 0.4], [-1.08, 0.88, 0.32], [-0.58, 0.36, 0.44], [-0.55, 1.02, 0.42], [0.7, 0.36, 0.36]]) fr([x, y, -w], [x, y, w]);
  fr([-0.58, 0.36, -0.44], [-0.46, 1.5, 0.37], 0.018);               // hoop diagonal
  fr([-0.2, 1.55, -0.36], [-0.2, 1.55, 0.36], 0.018);

  // ---------- floor, skid plate, firewall
  D.push(paint(box(1.7, 0.02, 0.76, [-0.15, 0.36, 0]), "#3a3d3e"));
  D.push(paint(box(0.55, 0.02, 0.38, [1.02, 0.4, 0], [0, 0, 0.28]), "#545a5c"));
  D.push(paint(box(0.03, 0.95, 0.8, [-0.55, 0.88, 0], [0, 0, 0.1]), ALU));

  // ---------- body panels (team colour)
  for (const z of s) {
    B.push(prep(box(1.22, 0.36, 0.025, [0.05, 0.6, 0.43 * z], [0, 0.04 * z, 0])));
    B.push(prep(box(0.5, 0.2, 0.022, [0.98, 0.56, 0.3 * z], [0, 0.32 * z, 0])));
  }
  B.push(prep(box(0.62, 0.03, 0.6, [1.0, 0.67, 0], [0, 0, -0.14])));          // hood
  B.push(prep(box(0.8, 0.025, 0.74, [-0.08, 1.56, 0], [0, 0, 0.04])));        // roof panel
  B.push(prep(box(0.04, 0.24, 0.44, [1.28, 0.58, 0])));                       // nose
  D.push(paint(box(0.012, 0.18, 0.26, [1.305, 0.6, 0]), "#f4f4f0"));         // number plate
  for (const z of s) D.push(paint(box(1.0, 0.05, 0.004, [0.1, 0.7, 0.445 * z], [0, 0.04 * z, 0]), YEL)); // livery stripe

  // ---------- seat + harness + steering
  D.push(paint(box(0.42, 0.07, 0.46, [-0.18, 0.46, 0]), BLACK));
  D.push(paint(box(0.08, 0.72, 0.46, [-0.42, 0.84, 0], [0, 0, 0.22]), BLACK));
  for (const z of s) {
    D.push(paint(box(0.38, 0.12, 0.06, [-0.2, 0.54, 0.22 * z]), BLACK));      // bolsters
    D.push(paint(box(0.08, 0.55, 0.06, [-0.4, 0.86, 0.22 * z], [0, 0, 0.22]), BLACK));
    D.push(paint(box(0.012, 0.62, 0.05, [-0.34, 0.86, 0.1 * z], [0, 0, 0.32]), GREEN)); // shoulder straps
  }
  D.push(paint(box(0.012, 0.05, 0.3, [-0.08, 0.56, 0]), GREEN));             // lap belt
  D.push(paint(tube([0.62, 0.7, 0], [0.32, 0.98, 0], 0.018), STEEL));         // steering column
  D.push(paint(place(new THREE.TorusGeometry(0.15, 0.022, 8, 22), [0.31, 0.99, 0], [0, Math.PI / 2, 0.75]), BLACK));
  D.push(paint(box(0.04, 0.05, 0.22, [0.31, 0.99, 0], [0, 0, 0.75]), BLACK));
  D.push(paint(box(0.06, 0.12, 0.2, [0.62, 0.82, 0], [0, 0, 0.5]), "#202224")); // dash
  D.push(paint(cyl(0.018, 0.018, 0.01, 10, [0.64, 0.86, 0.06], [0, 0, 1.07]), "#c1272d"));    // kill switch

  // ---------- engine, CVT, exhaust, tank
  D.push(paint(box(0.32, 0.28, 0.28, [-0.82, 0.58, 0.04]), "#3b3f41"));      // block
  if (hi) for (let k = 0; k < 6; k++) D.push(paint(box(0.3, 0.012, 0.3, [-0.82, 0.74 + k * 0.025, 0.04]), "#55595b")); // fins
  D.push(paint(box(0.24, 0.1, 0.22, [-0.82, 0.92, 0.04]), "#6c7173"));       // head
  D.push(paint(place(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 22), [-0.8, 0.56, -0.3], [Math.PI / 2, 0, 0]), ALU)); // CVT cover
  D.push(paint(box(0.4, 0.2, 0.08, [-0.66, 0.5, -0.3]), ALU));
  D.push(paint(curve([[-0.7, 0.86, 0.16], [-0.78, 0.98, 0.26], [-0.98, 1.0, 0.28], [-1.12, 0.96, 0.26]], 0.024, 14), "#8a6f5a")); // header
  D.push(paint(cyl(0.065, 0.065, 0.32, 14, [-1.16, 0.96, 0.24], [0, 0, Math.PI / 2]), "#4b4e50"));  // muffler
  D.push(paint(cyl(0.05, 0.05, 0.1, 12, [-0.62, 0.98, -0.12], [0.3, 0, 0]), "#1d1f20"));            // air filter
  D.push(paint(cyl(0.1, 0.1, 0.5, 16, [-0.88, 1.12, -0.04], [Math.PI / 2, 0, 0]), "#e9eef0"));       // tank
  D.push(paint(cyl(0.102, 0.102, 0.06, 16, [-0.88, 1.12, -0.04], [Math.PI / 2, 0, 0]), "#2e86c1"));  // tank band
  D.push(paint(box(0.12, 0.08, 0.1, [-0.98, 0.42, 0]), "#2b2e30"));         // gearbox

  // ---------- lights + flag
  for (const z of s) D.push(paint(cyl(0.04, 0.04, 0.03, 12, [1.3, 0.7, 0.12 * z], [0, 0, Math.PI / 2]), "#fff6d8"));
  D.push(paint(box(0.02, 0.05, 0.14, [-1.1, 1.0, 0]), "#e23a2c"));           // brake light
  D.push(paint(tube([-1.02, 0.92, 0.3], [-1.08, 2.35, 0.32], 0.007), "#cfcfcf"));
  D.push(paint(place(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.16, 0), new THREE.Vector3(-0.24, -0.08, 0)]), [-1.08, 2.34, 0.32]), "#ff7a1a"));

  // ---------- suspension + wheels
  const TY = [], RIMS = [];
  const tyre = tyreGeometry(0.34, 0.27, hi ? 26 : 16);
  const rim = rimGeometry(0.19, 0.27);
  const wheels = [[0.96, 0.34, 0.8, 1], [0.96, 0.34, -0.8, 1], [-0.86, 0.34, 0.82, 0], [-0.86, 0.34, -0.82, 0]];
  for (const [x, y, z, front] of wheels) {
    const sz = Math.sign(z);
    TY.push(tyre.clone().applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, z)));
    const r = rim.clone();
    if (sz < 0) r.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI));
    RIMS.push(r.applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, z)));
    const zi = 0.36 * sz, zu = z * 0.78;
    D.push(paint(box(0.08, 0.2, 0.05, [x, y, zu]), "#55595b"));               // upright
    if (front) {
      for (const [h, dy] of [[0.4, -0.08], [0.62, 0.1]]) {                     // double A-arms
        D.push(paint(tube([x - 0.2, h, zi], [x, y + dy, zu], 0.016), STEEL));
        D.push(paint(tube([x + 0.16, h, zi * 0.8], [x, y + dy, zu], 0.016), STEEL));
      }
      D.push(paint(tube([x + 0.2, 0.48, 0.12 * sz], [x + 0.02, y + 0.02, zu], 0.012), STEEL)); // tie rod
    } else {
      D.push(paint(tube([-0.45, 0.4, 0.4 * sz], [x, y - 0.05, zu], 0.02), STEEL)); // trailing arm
      D.push(paint(tube([x + 0.05, 0.42, zi], [x, y - 0.06, zu], 0.014), STEEL));
      D.push(paint(tube([x - 0.08, 0.62, zi], [x, y + 0.1, zu], 0.014), STEEL));
      D.push(paint(tube([-0.98, 0.42, 0], [x, y, zu], 0.022), "#3a3d3e"));      // drive shaft
    }
    const top = front ? [x - 0.08, 1.02, 0.3 * sz] : [x + 0.12, 1.0, 0.33 * sz];
    const bot = [x, y + 0.06, zu * 0.96];
    D.push(paint(spring(bot, top, 0.042, 8, 0.009), SPRING));                 // coil-over spring
    D.push(paint(tube(bot, top, 0.022), "#1b1c1d"));                         // damper body
    D.push(paint(tube([top[0], top[1], top[2]], [top[0] - 0.05, top[1] - 0.12, top[2] * 0.8], 0.02), "#d8a42a")); // reservoir
  }

  return {
    detail: mergeGeometries([...D, ...RIMS], false),
    body: mergeGeometries(B, false),
    tyre: mergeGeometries(TY, false),
  };
}
