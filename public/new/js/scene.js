// Tarusa Motorsport · The Pit Lane — procedural 3D Baja pit lane (Three.js)
import * as THREE from "three";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";
import { buildBuggy } from "./buggy.js";
import { buildProps } from "./props.js";

const SP = 12;            // distance between pits (metres)
const GW = SP - 0.4;      // garage width
const GD = 8;             // garage depth
const GH = 5;             // garage wall height
const FRONT_Z = -4;       // garage opening z
const WALL_Z = 9.5;       // pit wall z
const BRAND_GREEN = "#0F5F4B";
const BRAND_YELLOW = "#F5FB52";

// ---------------------------------------------------------------- helpers
function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) {
  let f = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < 4; i++) { f += amp * vnoise(x * freq, y * freq); freq *= 2.03; amp *= 0.5; }
  return f;
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// geometry placed by a matrix
function placed(geo, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
    new THREE.Vector3(...s)
  );
  return geo.clone().applyMatrix4(m);
}
function box(w, h, d, p, r) { return placed(new THREE.BoxGeometry(w, h, d), { p, r }); }

function merge(list) {
  const clean = list.map((g) => (g.index ? g.toNonIndexed() : g));
  clean.forEach((g) => { if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); });
  return mergeGeometries(clean, false);
}

function canvasTex(w, h, draw, renderer) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

// ---------------------------------------------------------------- garage shell
function buildGarageGeometries() {
  const walls = [], trim = [], floor = [], light = [], steel = [];
  const hw = GW / 2;
  floor.push(box(GW, 0.08, GD, [0, 0.04, FRONT_Z - GD / 2]));
  walls.push(box(GW + 0.4, GH, 0.3, [0, GH / 2, FRONT_Z - GD]));
  walls.push(box(0.3, GH, GD, [-hw, GH / 2, FRONT_Z - GD / 2]));
  walls.push(box(0.3, GH, GD, [hw, GH / 2, FRONT_Z - GD / 2]));
  walls.push(box(GW + 0.4, 0.35, GD + 1.35, [0, GH + 0.17, FRONT_Z + (1.05 - GD) / 2]));    // roof w/ overhang
  // front pillars in brand green
  trim.push(box(0.55, GH, 0.55, [-hw, GH / 2, FRONT_Z]));
  trim.push(box(0.55, GH, 0.55, [hw, GH / 2, FRONT_Z]));
  // wall stripe inside
  trim.push(box(GW - 0.4, 0.25, 0.02, [0, 1.1, FRONT_Z - GD + 0.17]));
  // fascia frame behind the sign
  walls.push(box(GW + 0.4, 1.45, 0.25, [0, GH - 0.025, FRONT_Z + 1.2]));
  // roller door drum
  steel.push(placed(new THREE.CylinderGeometry(0.22, 0.22, GW - 0.6, 14), { p: [0, GH - 0.35, FRONT_Z + 0.2], r: [0, 0, Math.PI / 2] }));
  // ceiling light strips
  light.push(box(GW - 2, 0.04, 0.18, [0, GH - 0.03, FRONT_Z - 2.2]));
  light.push(box(GW - 2, 0.04, 0.18, [0, GH - 0.03, FRONT_Z - 5.2]));
  // workbench along back wall
  steel.push(box(3.4, 0.08, 0.8, [-2.8, 1.0, FRONT_Z - GD + 0.6]));
  steel.push(box(0.08, 1.0, 0.7, [-4.4, 0.5, FRONT_Z - GD + 0.6]));
  steel.push(box(0.08, 1.0, 0.7, [-1.2, 0.5, FRONT_Z - GD + 0.6]));
  return {
    walls: merge(walls), trim: merge(trim), floor: merge(floor), light: merge(light), steel: merge(steel),
  };
}

// ---------------------------------------------------------------- main
export function createPitLane(canvas, years, cb = {}) {
  const isTouch = matchMedia("(pointer: coarse)").matches;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const tier = isTouch || small ? "low" : "high";
  const N = years.length;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier === "high", powerPreference: "high-performance", alpha: false });
  let maxDPR = tier === "high" ? 2 : 1.6;
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxDPR));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = tier === "high";
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const HAZE = new THREE.Color("#e8c79c");
  scene.fog = new THREE.Fog(HAZE, 60, 520);
  scene.background = HAZE;

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 900);

  // ---------- sky
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color("#4f86c6") },
        mid: { value: new THREE.Color("#a9c4d8") },
        bottom: { value: new THREE.Color("#f2cf98") },
        sunDir: { value: new THREE.Vector3(-0.35, 0.22, -1).normalize() },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir; varying vec3 vDir;
        void main(){ float h = vDir.y;
          vec3 c = mix(bottom, mid, smoothstep(-0.02, 0.18, h));
          c = mix(c, top, smoothstep(0.18, 0.75, h));
          float s = max(dot(normalize(vDir), sunDir), 0.0);
          c += vec3(1.0,0.82,0.55) * pow(s, 18.0) * 0.55 + vec3(1.0,0.95,0.8) * pow(s, 900.0) * 2.0;
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
  );
  scene.add(sky);

  // ---------- lights
  scene.add(new THREE.HemisphereLight("#cfe2ff", "#b98a58", 1.25));
  const sun = new THREE.DirectionalLight("#ffe2b8", 2.4);
  sun.position.set(-45, 30, 28);
  sun.castShadow = tier === "high";
  if (sun.castShadow) {
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -30; sc.right = 30; sc.top = 25; sc.bottom = -25; sc.near = 1; sc.far = 140;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
  }
  scene.add(sun, sun.target);

  const pitLight = new THREE.PointLight("#fff1d6", 0, 16, 1.6);
  pitLight.position.set(0, GH - 0.8, FRONT_Z - 3.5);
  scene.add(pitLight);

  const laneStart = -SP * 1.6;
  const laneEnd = SP * (N - 1) + SP * 1.6;
  const laneLen = laneEnd - laneStart;
  const laneMid = (laneStart + laneEnd) / 2;

  // ---------- desert ground
  {
    const W = 1100, D = 900;
    const segX = tier === "high" ? 220 : 130, segZ = tier === "high" ? 140 : 80;
    const g = new THREE.PlaneGeometry(W, D, segX, segZ);
    g.rotateX(-Math.PI / 2);
    g.translate(laneMid, 0, -190);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const cA = new THREE.Color("#e2bd86"), cB = new THREE.Color("#c99460"), cC = new THREE.Color("#f0d3a2"), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      // flat area around pit complex
      const dz = z > 0 ? z - (WALL_Z + 6) : -(z - (FRONT_Z - GD - 10));
      const dx = Math.max(laneStart - 14 - x, x - (laneEnd + 14), 0);
      const away = Math.max(dz, dx);
      const k = smooth(0, 40, away);
      const dunes = fbm(x * 0.012, z * 0.02) * 22 + Math.sin(x * 0.03 + z * 0.01) * 3;
      const y = -0.12 + k * dunes + smooth(0, 10, away) * fbm(x * 0.2, z * 0.2) * 0.5;
      pos.setY(i, y);
      const n = fbm(x * 0.05 + 10, z * 0.05);
      tmp.copy(cA).lerp(cB, smooth(0.35, 0.75, n)).lerp(cC, smooth(0.6, 1.0, y / 14));
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    ground.receiveShadow = true;
    scene.add(ground);
  }

  // ---------- distant mesas
  {
    const rnd = seeded(7);
    const parts = [];
    for (let i = 0; i < 18; i++) {
      const r = 20 + rnd() * 45, h = 18 + rnd() * 40;
      const geo = new THREE.CylinderGeometry(r * (0.55 + rnd() * 0.2), r, h, 7 + Math.floor(rnd() * 4), 1);
      parts.push(placed(geo, { p: [laneMid - 420 + i * 48 + rnd() * 30, h / 2 - 2, -230 - rnd() * 110], r: [0, rnd() * 3, 0], s: [1, 1, 0.6 + rnd() * 0.6] }));
    }
    const mesas = new THREE.Mesh(merge(parts), new THREE.MeshLambertMaterial({ color: "#b4734a", flatShading: true }));
    scene.add(mesas);
  }

  // ---------- lane surface texture (one tile per pit)
  const laneTex = canvasTex(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#a99a86"; ctx.fillRect(0, 0, w, h);
    const r = seeded(3);
    for (let i = 0; i < 9000; i++) { // grain
      const v = 130 + r() * 70;
      ctx.fillStyle = `rgba(${v},${v - 10},${v - 25},${0.15 + r() * 0.2})`;
      ctx.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3);
    }
    for (let i = 0; i < 18; i++) { // tyre marks
      ctx.strokeStyle = `rgba(40,30,20,${0.05 + r() * 0.08})`; ctx.lineWidth = 10 + r() * 14;
      ctx.beginPath(); const y0 = h * (0.45 + r() * 0.4);
      ctx.moveTo(0, y0); ctx.bezierCurveTo(w * 0.3, y0 + (r() - 0.5) * 80, w * 0.7, y0 + (r() - 0.5) * 80, w, y0); ctx.stroke();
    }
    // pit box (top part of texture = garage side)
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 10;
    ctx.strokeRect(w * 0.1, 8, w * 0.8, h * 0.32);
    ctx.fillStyle = "rgba(245,251,82,.9)";
    ctx.fillRect(0, h * 0.42, w, 12); // fast lane line
    ctx.fillStyle = "rgba(255,255,255,.75)";
    for (let x = 0; x < w; x += 128) ctx.fillRect(x + 20, h * 0.93, 80, 10);
  }, renderer);
  laneTex.wrapS = THREE.RepeatWrapping;

  {
    const laneDepth = WALL_Z - FRONT_Z; // garage front to pit wall
    const tiles = laneLen / SP;
    const g = new THREE.PlaneGeometry(laneLen, laneDepth, 1, 1);
    g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * tiles);
    const frac = (((-laneStart / SP) % 1) + 1) % 1;
    laneTex.offset.x = 0.5 - frac; // centre each painted pit box on its garage
    const lane = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: laneTex }));
    lane.position.set(laneMid, 0.02, (FRONT_Z + WALL_Z) / 2);
    lane.receiveShadow = true;
    scene.add(lane);
    // concrete apron behind the garages row
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(laneLen, GD + 3).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#b9a88f" }));
    apron.position.set(laneMid, 0.015, FRONT_Z - (GD + 3) / 2 + 0.5);
    apron.receiveShadow = true;
    scene.add(apron);
  }

  // ---------- pit wall + catch fence
  {
    const concrete = new THREE.MeshLambertMaterial({ color: "#d8d2c6" });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(laneLen, 1.1, 0.6), concrete);
    wall.position.set(laneMid, 0.55, WALL_Z);
    wall.castShadow = wall.receiveShadow = tier === "high";
    scene.add(wall);
    const stripeTex = canvasTex(256, 32, (ctx, w, h) => {
      ctx.fillStyle = BRAND_GREEN; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = BRAND_YELLOW; ctx.fillRect(0, 0, w / 2, h);
    }, renderer);
    stripeTex.wrapS = THREE.RepeatWrapping; stripeTex.repeat.x = laneLen / 2;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(laneLen, 0.18, 0.62), new THREE.MeshLambertMaterial({ map: stripeTex }));
    stripe.position.set(laneMid, 1.0, WALL_Z);
    scene.add(stripe);
    const postCount = Math.floor(laneLen / 4);
    const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 6), new THREE.MeshLambertMaterial({ color: "#6c6c6c" }), postCount);
    const m = new THREE.Matrix4();
    for (let i = 0; i < postCount; i++) { m.makeTranslation(laneStart + i * 4, 2.6, WALL_Z + 0.2); posts.setMatrixAt(i, m); }
    scene.add(posts);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, laneLen, 6).rotateZ(Math.PI / 2), posts.material);
    rail.position.set(laneMid, 4.1, WALL_Z + 0.2);
    scene.add(rail);
  }

  // ---------- shared materials
  const M = {
    walls: new THREE.MeshLambertMaterial({ color: "#e6ded0" }),
    trim: new THREE.MeshLambertMaterial({ color: BRAND_GREEN }),
    floor: new THREE.MeshLambertMaterial({ color: "#5c5a55" }),
    light: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.3) }),
    steel: new THREE.MeshLambertMaterial({ color: "#7f8486" }),
    frame: new THREE.MeshStandardMaterial({ color: "#2a2f2e", roughness: 0.5, metalness: 0.6 }),
    tyre: new THREE.MeshLambertMaterial({ color: "#1b1b1b" }),
    rim: new THREE.MeshStandardMaterial({ color: "#c9cfd0", roughness: 0.35, metalness: 0.7 }),
    dark: new THREE.MeshLambertMaterial({ color: "#262626" }),
    tyreStack: new THREE.MeshLambertMaterial({ color: "#1e1e1e" }),
  };
  const coverMat = new THREE.MeshLambertMaterial({ color: "#8d9a92" });
  const garageG = buildGarageGeometries();
  const buggyG = buildBuggy({ detail: tier });
  const detailMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35 });
  const propsG = buildProps({ detail: tier });
  const propsMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.25 });
  const trophyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.9 });
  const tyreMat = new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.95, metalness: 0 });

  // ---------- canvases for signs
  const fontStack = '"Gilroy", system-ui, sans-serif';
  // text that always fits: shrink, then wrap onto more lines, then (last resort) ellipsis
  function fitLines(ctx, text, maxW, maxLines, weight, size, minSize) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const wrap = (sz) => {
      ctx.font = `${weight} ${sz}px ${fontStack}`;
      const lines = []; let cur = "";
      for (const w of words) {
        const t = cur ? cur + " " + w : w;
        if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; }
      }
      if (cur) lines.push(cur);
      return lines;
    };
    // prefer breaking between " · " phrases ("AIR 1 · 3D PRINT SYNC") over breaking inside them
    const segs = String(text || "").split(/\s+·\s+/).filter(Boolean);
    if (segs.length > 1 && maxLines > 1) {
      for (let sz = size; sz >= Math.max(minSize, size * 0.72); sz -= 2) {
        ctx.font = `${weight} ${sz}px ${fontStack}`;
        const lines = []; let cur = ""; let ok = true;
        for (const g of segs) {
          if (ctx.measureText(g).width > maxW) { ok = false; break; }
          const t = cur ? cur + " · " + g : g;
          if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = g; }
        }
        if (cur) lines.push(cur);
        if (ok && lines.length <= maxLines) return { size: sz, lines };
      }
    }
    for (let sz = size; sz >= minSize; sz -= 2) {
      const lines = wrap(sz);
      if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxW)) return { size: sz, lines };
    }
    const lines = wrap(minSize).slice(0, maxLines);
    let last = lines[lines.length - 1] || "";
    while (last.length > 1 && ctx.measureText(last + "…").width > maxW) last = last.slice(0, -1);
    lines[lines.length - 1] = last + (wrap(minSize).length > maxLines || ctx.measureText(last).width > maxW ? "…" : "");
    return { size: minSize, lines };
  }
  function drawFitted(ctx, text, x, y, maxW, maxLines, weight, size, minSize, lineH = 1.02, valign = "middle") {
    const f = fitLines(ctx, text, maxW, maxLines, weight, size, minSize);
    ctx.font = `${weight} ${f.size}px ${fontStack}`;
    const lh = f.size * lineH;
    const top = valign === "middle" ? y - (lh * (f.lines.length - 1)) / 2 : y;
    f.lines.forEach((l, i) => ctx.fillText(l, x, top + i * lh));
    return f;
  }
  const TS = tier === "high" ? 2 : 1.25; // texture resolution scale

  function signTexture(y) {
    return canvasTex(1024 * TS, 160 * TS, (ctx, w, h) => {
      ctx.scale(TS, TS); w /= TS; h /= TS;
      ctx.fillStyle = "#0b1a15"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = BRAND_GREEN; ctx.fillRect(0, 0, 330, h);
      ctx.fillStyle = BRAND_YELLOW; ctx.fillRect(0, h - 8, w, 8);
      ctx.textBaseline = "middle";
      ctx.fillStyle = BRAND_YELLOW; drawFitted(ctx, String(y.year), 26, h / 2 + 2, 290, 1, 900, 118, 80);
      ctx.fillStyle = "#ffffff";
      const sub = (y.event || "").toUpperCase();
      drawFitted(ctx, y.title.toUpperCase(), 366, sub ? h / 2 - 20 : h / 2, 1024 - 366 - 28, sub ? 1 : 2, 800, 56, 30);
      if (sub) { ctx.fillStyle = "#9fbcb2"; drawFitted(ctx, sub, 368, h / 2 + 34, 1024 - 368 - 28, 1, 600, 30, 20); }
    }, renderer);
  }
  function bannerTexture(y) {
    return canvasTex(1024 * TS, 300 * TS, (ctx, w, h) => {
      ctx.scale(TS, TS); w /= TS; h /= TS;
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, BRAND_GREEN); g.addColorStop(1, "#0b3d31");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(245,251,82,.10)";
      ctx.font = `900 300px ${fontStack}`; ctx.textBaseline = "middle"; ctx.textAlign = "right";
      ctx.fillText(String(y.year).slice(2), w + 10, h / 2 + 20);
      ctx.textAlign = "left";
      ctx.fillStyle = BRAND_YELLOW; ctx.font = `800 30px ${fontStack}`;
      ctx.fillText("TARUSA MOTORSPORT · " + y.year, 50, 56);
      ctx.fillStyle = "#fff";
      const main = String(y.result || y.event || y.title).toUpperCase();
      drawFitted(ctx, main, 48, 150, w - 96, 2, 900, 74, 38, 1.0);
      if (y.vehicle) { ctx.fillStyle = "#cde2da"; drawFitted(ctx, String(y.vehicle).toUpperCase(), 50, 252, w - 100, 1, 600, 32, 20); }
    }, renderer);
  }
  const flagTex = canvasTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = BRAND_GREEN; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = BRAND_YELLOW; ctx.fillRect(0, h * 0.62, w, h * 0.16);
    ctx.fillStyle = "#fff"; ctx.font = `900 40px ${fontStack}`; ctx.fillText("TARUSA", 18, 62);
  }, renderer);

  // ---------- flag geometry (animated)
  const flagGeo = new THREE.PlaneGeometry(1.6, 1.0, 12, 4);
  flagGeo.translate(0.8, 0, 0);
  const flagBase = Float32Array.from(flagGeo.attributes.position.array);
  const flagMat = new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide });
  const poleGeo = new THREE.CylinderGeometry(0.04, 0.04, 6, 6);

  // ---------- pegboard texture + wall photo loader
  const pegTex = canvasTex(512, 340, (ctx, w, h) => {
    ctx.fillStyle = "#3d4a45"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    for (let y = 14; y < h; y += 22) for (let x = 14; x < w; x += 22) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#d9dedd";
    const wrench = (x, y, l, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillRect(-5, 0, 10, l); ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.fillStyle = "#3d4a45"; ctx.fillRect(-5, -16, 10, 14); ctx.fillStyle = "#d9dedd"; ctx.restore(); };
    for (let i = 0; i < 6; i++) wrench(60 + i * 34, 60, 90 + i * 14, 0);
    ctx.fillStyle = BRAND_YELLOW; ctx.fillRect(300, 50, 150, 26); ctx.fillStyle = "#222"; ctx.fillRect(300, 76, 150, 70);
    ctx.fillStyle = "#c33"; ctx.fillRect(310, 200, 40, 100); ctx.fillStyle = "#d9dedd"; ctx.fillRect(380, 210, 90, 16); ctx.fillRect(380, 250, 70, 16);
  }, renderer);
  const texLoader = new THREE.TextureLoader();
  function loadWallPhoto(url, mat, planeAspect) {
    texLoader.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const a = t.image.width / t.image.height;
      if (a > planeAspect) { t.repeat.set(planeAspect / a, 1); t.offset.set((1 - planeAspect / a) / 2, 0); }
      else { t.repeat.set(1, a / planeAspect); t.offset.set(0, (1 - a / planeAspect) / 2); }
      mat.map = t; mat.needsUpdate = true;
    }, undefined, () => {});
  }

  // ---------- build pits
  const pits = [];
  const hitTargets = [];
  const tyreStackMatrices = [];
  const tyreGeo = new THREE.TorusGeometry(0.4, 0.17, 8, 18).rotateX(Math.PI / 2);
  const shadowy = (o) => { o.castShadow = tier === "high"; o.receiveShadow = tier === "high"; return o; };

  years.forEach((y, i) => {
    const grp = new THREE.Group();
    grp.position.x = i * SP;
    scene.add(grp);
    for (const k of ["walls", "trim", "floor", "steel"]) grp.add(shadowy(new THREE.Mesh(garageG[k], M[k])));
    const lightMat = M.light.clone();
    grp.add(new THREE.Mesh(garageG.light, lightMat));

    // year sign on fascia
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.25 * (1024 / 160), 1.25), new THREE.MeshBasicMaterial({ map: signTexture(y), toneMapped: false }));
    sign.position.set(0, GH - 0.025, FRONT_Z + 1.34);
    grp.add(sign);

    // back wall banner
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6 * (300 / 1024)), new THREE.MeshLambertMaterial({ map: bannerTexture(y) }));
    banner.position.set(1.9, 3.3, FRONT_Z - GD + 0.17);

    // framed photo on the back wall: photos/<year>_team.jpg if present, otherwise a tool pegboard
    const frame = shadowy(new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.0, 0.08), M.dark));
    frame.position.set(-3.3, 2.6, FRONT_Z - GD + 0.2);
    grp.add(frame);
    const picMat = new THREE.MeshLambertMaterial({ map: pegTex });
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.8), picMat);
    pic.position.set(-3.3, 2.6, FRONT_Z - GD + 0.25);
    grp.add(pic);
    loadWallPhoto(`photos/${y.year}_team.jpg`, picMat, 2.7 / 1.8);
    grp.add(banner);

    // buggy (years without a new car show last car under a dust cover)
    const covered = !years[i].vehicle;
    const car = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: y.carColor || BRAND_GREEN, roughness: 0.45, metalness: 0.2 });
    const parts = covered
      ? [[buggyG.detail, coverMat], [buggyG.body, coverMat], [buggyG.tyre, tyreMat]]
      : [[buggyG.detail, detailMat], [buggyG.body, bodyMat], [buggyG.tyre, tyreMat]];
    for (const [g, m] of parts) car.add(shadowy(new THREE.Mesh(g, m)));
    if (covered) {
      // the cover itself: a soft draped shell over the cage
      const shell = shadowy(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), coverMat));
      shell.scale.set(1.45, 1.05, 0.62);
      shell.position.set(0.05, 0.42, 0);
      car.add(shell);
    }
    car.scale.setScalar(1.35);
    car.position.set(0.4, 0.04, FRONT_Z - 3.6);
    car.rotation.y = -Math.PI / 2 + 0.55; // nose out toward the lane
    grp.add(car);

    // garage props: tool chest, jack, extinguisher, bench clutter, helmets, cones … (shared geometry)
    grp.add(shadowy(new THREE.Mesh(propsG.base, propsMat)));
    if (y.year < 2023) grp.add(shadowy(new THREE.Mesh(propsG.cans, propsMat))); // petrol era: fuel cans
    // trophies on the shelf for every "AIR n" in the result line
    const ranks = [...String(y.result || "").matchAll(/AIR\s*(\d+)/gi)].map((m) => +m[1]);
    const tg = propsG.trophies(ranks);
    if (tg) grp.add(shadowy(new THREE.Mesh(tg, trophyMat)));

    // tyre stacks (instanced later)
    const stacks = [[-4.4, FRONT_Z - 2.0, 4], [-4.4, FRONT_Z - 3.1, 3], [4.4, FRONT_Z - 6.6, 4]];
    for (const [sx, sz, n] of stacks) for (let k = 0; k < n; k++) {
      tyreStackMatrices.push(new THREE.Matrix4().makeTranslation(i * SP + sx, 0.2 + k * 0.34, sz));
    }

    // gas cylinders for hydrogen-era pits
    if (y.year >= 2023) {
      const cylMat = new THREE.MeshStandardMaterial({ color: "#e9eef0", roughness: 0.3, metalness: 0.4 });
      for (let k = 0; k < 3; k++) {
        const c = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.6, 12), cylMat));
        c.position.set(4.6 - k * 0.5, 0.84, FRONT_Z - GD + 0.5);
        grp.add(c);
      }
    }

    // flag on pole at the lane edge
    const pole = new THREE.Mesh(poleGeo, M.steel);
    pole.position.set(GW / 2 - 0.3, 3, WALL_Z - 0.6);
    grp.add(pole);
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(GW / 2 - 0.3, 5.4, WALL_Z - 0.6);
    grp.add(flag);

    // invisible hit box for taps
    const hit = new THREE.Mesh(new THREE.BoxGeometry(GW, GH + 1, GD + 4), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, GH / 2, FRONT_Z - GD / 2 + 2);
    hit.userData.index = i;
    grp.add(hit);
    hitTargets.push(hit);

    pits.push({ grp, lightMat, sign, car, year: y });
  });

  {
    const inst = new THREE.InstancedMesh(tyreGeo, M.tyreStack, tyreStackMatrices.length);
    tyreStackMatrices.forEach((mm, k) => inst.setMatrixAt(k, mm));
    inst.castShadow = tier === "high";
    scene.add(inst);
  }

  // ---------- entrance & exit billboards (face the lane)
  function billboard(x, text, sub) {
    const g = new THREE.Group();
    const W = 9.5, H = 2.4;
    for (const lx of [-W / 2 + 0.8, W / 2 - 0.8]) {
      const leg = shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.35, 6.4, 0.35), M.trim));
      leg.position.set(lx, 3.2, 0);
      g.add(leg);
    }
    const back = shadowy(new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, H + 0.3, 0.25), M.trim));
    back.position.set(0, 6.4, -0.05);
    const t = canvasTex(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = "#0b1a15"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = BRAND_YELLOW; ctx.fillRect(0, h - 16, w, 16);
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      drawFitted(ctx, text, w / 2, h / 2 - 26, w - 80, 1, 900, 96, 50);
      ctx.fillStyle = BRAND_YELLOW;
      drawFitted(ctx, sub, w / 2, h / 2 + 52, w - 80, 1, 700, 38, 22);
    }, renderer);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    face.position.set(0, 6.4, 0.09);
    g.add(back, face);
    g.position.set(x, 0, FRONT_Z - 1.5);
    scene.add(g);
  }
  billboard(-SP * 1.05, "TARUSA PIT LANE", "2017 — 2026 · WALK THE HISTORY");
  billboard(SP * (N - 1) + SP * 1.05, "THE STORY CONTINUES", "2027 · BUILDING WHAT'S NEXT");

  // ---------- cacti + rocks
  {
    const rnd = seeded(42);
    const arm = (x, y, s) => [
      placed(new THREE.CapsuleGeometry(0.16, 0.6, 3, 8), { p: [x * 0.45, y, 0], r: [0, 0, Math.PI / 2] }),
      placed(new THREE.CapsuleGeometry(0.15, 0.8 * s, 3, 8), { p: [x * 0.8, y + 0.45 * s, 0] }),
    ];
    const cactusGeo = merge([
      placed(new THREE.CapsuleGeometry(0.28, 3.2, 4, 10), { p: [0, 1.9, 0] }),
      ...arm(1, 1.6, 1), ...arm(-1, 2.2, 0.8),
    ]);
    const cactusMat = new THREE.MeshLambertMaterial({ color: "#5f7d45" });
    const count = tier === "high" ? 70 : 40;
    const cacti = new THREE.InstancedMesh(cactusGeo, cactusMat, count);
    const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: "#9c6b48", flatShading: true }), count * 2);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    const spot = () => {
      // anywhere but the pit complex
      for (;;) {
        const x = laneStart - 80 + rnd() * (laneLen + 160);
        const z = -150 + rnd() * 190;
        const inComplex = x > laneStart - 6 && x < laneEnd + 6 && z > FRONT_Z - GD - 8 && z < WALL_Z + 4;
        if (!inComplex) return [x, z];
      }
    };
    for (let i = 0; i < count; i++) {
      const [x, z] = spot();
      const sc = 0.7 + rnd() * 0.9;
      p.set(x, -0.1, z); q.setFromEuler(e.set(0, rnd() * 6.28, 0)); s.set(sc, sc * (0.8 + rnd() * 0.5), sc);
      cacti.setMatrixAt(i, m.compose(p, q, s));
    }
    for (let i = 0; i < count * 2; i++) {
      const [x, z] = spot();
      const sc = 0.3 + rnd() * 1.6;
      p.set(x, sc * 0.2, z); q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd() * 3)); s.set(sc * (1 + rnd()), sc * 0.6, sc);
      rocks.setMatrixAt(i, m.compose(p, q, s));
    }
    cacti.castShadow = rocks.castShadow = tier === "high";
    scene.add(cacti, rocks);
  }

  // ---------- clouds (sprites, far away)
  {
    const cloudTex = canvasTex(256, 128, (ctx, w, h) => {
      const r = seeded(11);
      for (let i = 0; i < 14; i++) {
        const x = 40 + r() * (w - 80), y = 50 + r() * 40, rad = 20 + r() * 34;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, "rgba(255,248,236,.9)"); g.addColorStop(1, "rgba(255,248,236,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
    }, renderer);
    const rnd = seeded(5);
    for (let i = 0; i < 9; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, fog: false, transparent: true, opacity: 0.55 + rnd() * 0.3, depthWrite: false }));
      const sc = 90 + rnd() * 90;
      sp.scale.set(sc, sc * 0.4, 1);
      sp.position.set(laneMid - 300 + i * 75 + rnd() * 40, 70 + rnd() * 70, -330 - rnd() * 120);
      scene.add(sp);
    }
  }

  // ---------- dust particles
  const dustCount = tier === "high" ? 500 : 220;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 60;
    dustPos[i * 3 + 1] = Math.random() * 7;
    dustPos[i * 3 + 2] = FRONT_Z - 6 + Math.random() * 22;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustTex = canvasTex(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,240,215,1)"); g.addColorStop(1, "rgba(255,240,215,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  }, renderer);
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.09, map: dustTex, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(dust);

  // ---------- real car models (optional): years[i].model = "assets/models/x.glb"
  // Loaded only when the visitor gets close to that pit, then swapped in for the procedural buggy.
  const modelJobs = new Map();
  async function loadModel(i) {
    const p = pits[i];
    const url = p.year.model;
    if (!url || modelJobs.has(i)) return;
    modelJobs.set(i, true);
    try {
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
        import("./vendor/GLTFLoader.js"), import("./vendor/meshopt_decoder.module.js"),
      ]);
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const gltf = await loader.loadAsync(url);
      const obj = gltf.scene;
      obj.traverse((m) => {
        if (m.isMesh) {
          m.castShadow = tier === "high"; m.receiveShadow = false;
          if (m.material) m.material.envMapIntensity = 0.8;
        }
      });
      const fit = p.year.modelFit || {};
      const b = new THREE.Box3().setFromObject(obj);
      const size = b.getSize(new THREE.Vector3());
      const sc = (fit.length || 3.4) / Math.max(size.x, size.z);
      obj.scale.setScalar(sc);
      const b2 = new THREE.Box3().setFromObject(obj);
      const c = b2.getCenter(new THREE.Vector3());
      obj.position.set(-c.x, -b2.min.y, -c.z);
      const holder = new THREE.Group();
      holder.add(obj);
      holder.rotation.y = (fit.rotateY || 0);
      holder.position.copy(p.car.position);
      holder.position.y = 0.06;
      holder.userData.baseRot = p.car.rotation.y;
      holder.rotation.y += p.car.rotation.y / 1; // same heading as the buggy it replaces
      p.grp.add(holder);
      p.car.visible = false;
      p.model = holder;
    } catch (err) {
      console.warn("car model could not load", url, err);
    }
  }

  // ================================================================ camera rig
  const state = {
    target: -0.9, pos: -1.6, vel: 0,
    inside: 0, insideTarget: 0,
    lastInput: 0, active: -1, walk: 0,
    px: 0, py: 0, sx: 0, sy: 0,
    paused: false,
  };
  const minT = -0.9, maxT = N - 1 + 0.6;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  const outPos = new THREE.Vector3(), outLook = new THREE.Vector3(), inPos = new THREE.Vector3(), inLook = new THREE.Vector3();

  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 74 : camera.aspect < 1.2 ? 62 : 50;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);

  // ---------- input
  const nudge = (d) => { state.target = clamp(state.target + d, minT, maxT); state.lastInput = performance.now(); };
  const onWheel = (e) => {
    if (state.insideTarget > 0.5) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 600 : 1;
    const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
    nudge(clamp(d, -120, 120) * 0.0032);
  };
  canvas.addEventListener("wheel", onWheel, { passive: false });

  let drag = null;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  canvas.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), lastX: e.clientX, lastY: e.clientY, lastT: performance.now(), moved: 0, v: 0, id: e.pointerId };
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    state.px = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.py = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (!drag || state.insideTarget > 0.5) return;
    const dx = e.clientX - drag.lastX, dy = e.clientY - drag.lastY;
    const now = performance.now();
    const d = Math.abs(dx) > Math.abs(dy) ? -dx : -dy;
    const scale = 1 / Math.max(260, Math.min(r.width, 520));
    nudge(d * scale * 1.15);
    drag.v = (d * scale) / Math.max(1, now - drag.lastT) * 16;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.lastX = e.clientX; drag.lastY = e.clientY; drag.lastT = now;
  });
  const endDrag = (e) => {
    if (!drag) return;
    const tap = drag.moved < 10 && performance.now() - drag.t < 450;
    if (!tap && state.insideTarget < 0.5) {
      state.target = clamp(state.target + drag.v * 6, minT, maxT);
    }
    if (tap) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(hitTargets, false)[0];
      if (hit) cb.onPitTap?.(hit.object.userData.index);
    }
    drag = null;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", () => { drag = null; });

  const onKey = (e) => {
    if (state.paused || state.insideTarget > 0.5 || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (["ArrowRight", "ArrowDown", "d", "D", "PageDown"].includes(e.key)) { api.goTo(Math.round(state.target) + 1); e.preventDefault(); }
    if (["ArrowLeft", "ArrowUp", "a", "A", "PageUp"].includes(e.key)) { api.goTo(Math.round(state.target) - 1); e.preventDefault(); }
    if (e.key === "Enter" && state.active >= 0) cb.onPitTap?.(state.active);
  };
  addEventListener("keydown", onKey);

  // ---------- loop
  const clock = new THREE.Clock();
  let raf = 0;
  const fpsSamples = [];
  function frame() {
    raf = requestAnimationFrame(frame);
    if (state.paused) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const now = performance.now();
    const time = clock.elapsedTime;

    if (fpsSamples.length < 400) fpsSamples.push(dt);

    // snap to nearest pit when idle
    if (!drag && now - state.lastInput > 380 && state.insideTarget < 0.5) {
      const snapTo = clamp(Math.round(state.target), 0, N - 1);
      state.target += (snapTo - state.target) * (1 - Math.exp(-dt * 6));
    }
    const prev = state.pos;
    state.pos += (state.target - state.pos) * (1 - Math.exp(-dt * 4.2));
    const speed = Math.abs(state.pos - prev) / Math.max(dt, 1e-3);
    state.walk += speed * dt * 9;
    state.inside += (state.insideTarget - state.inside) * (1 - Math.exp(-dt * 3.2));

    const act = clamp(Math.round(state.pos), 0, N - 1);
    if (act !== state.active && Math.abs(state.pos - act) < 0.45) {
      state.active = act;
      cb.onActiveChange?.(act);
    }
    // fetch a pit's real model once the visitor is within two pits of it
    for (let k = Math.max(0, act - 2); k <= Math.min(N - 1, act + 2); k++) if (pits[k].year.model && !modelJobs.has(k)) loadModel(k);

    // camera: lane view
    const x = state.pos * SP;
    const portrait = camera.aspect < 0.8;
    const bob = Math.sin(state.walk) * 0.05 * Math.min(1, speed * 2);
    state.sx += (state.px - state.sx) * 0.05; state.sy += (state.py - state.sy) * 0.05;
    const par = tier === "high" ? 1 : 0;
    outPos.set(x - (portrait ? 3.6 : 3.2) + state.sx * 0.6 * par, (portrait ? 2.3 : 2.55) + bob - state.sy * 0.25 * par, WALL_Z - (portrait ? 0.9 : 1.3));
    outLook.set(x + (portrait ? 1.0 : 0.9), portrait ? 2.2 : 1.9, FRONT_Z - 4.5);
    // camera: inside the pit (desktop keeps room for the side panel)
    const wide = camera.aspect > 1.2;
    const ax = act * SP;
    inPos.set(ax + (wide ? 3.0 : 0.6), wide ? 2.5 : 2.8, FRONT_Z + (wide ? 4.6 : 4.8));
    inLook.set(ax + (wide ? 2.0 : 0.4), wide ? 1.3 : 0.9, FRONT_Z - 4.4);
    const k = state.inside * state.inside * (3 - 2 * state.inside);
    camPos.lerpVectors(outPos, inPos, k);
    camLook.lerpVectors(outLook, inLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // lights follow
    sun.position.set(x - 45, 30, 28);
    sun.target.position.set(x, 0, -4);
    pitLight.position.x = ax;
    const prox = 1 - Math.min(1, Math.abs(state.pos - act) * 2);
    pitLight.intensity = (14 + 26 * k) * prox;
    pits.forEach((p, i) => {
      const on = i === act ? 0.6 + 0.8 * prox : 0.55;
      p.lightMat.color.setRGB(1.5 * on + 0.2, 1.42 * on + 0.18, 1.25 * on + 0.15);
      const wob = i === act ? Math.sin(time * 0.4) * 0.05 * k : 0;
      p.car.rotation.y = -Math.PI / 2 + 0.55 + wob;
      if (p.model) p.model.rotation.y = (p.year.modelFit?.rotateY || 0) + p.car.rotation.y;
    });

    // flag wave
    const fp = flagGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const bx = flagBase[i * 3], by = flagBase[i * 3 + 1];
      fp.setZ(i, Math.sin(bx * 3.2 - time * 4.5 + by * 0.8) * 0.12 * (bx / 1.6));
    }
    fp.needsUpdate = true;

    // dust drift around the camera
    const dp = dustGeo.attributes.position;
    for (let i = 0; i < dustCount; i++) {
      let px = dp.getX(i) + dt * (0.8 + (i % 7) * 0.12);
      let py = dp.getY(i) + Math.sin(time + i) * dt * 0.15;
      if (px > x + 30) px -= 60;
      if (px < x - 30) px += 60;
      if (py > 7) py = 0; if (py < 0) py = 7;
      dp.setXY(i, px, py);
    }
    dp.needsUpdate = true;

    renderer.render(scene, camera);
  }

  // ---------- public api
  const api = {
    start() { clock.start(); frame(); },
    goTo(i) { state.target = clamp(i, 0, N - 1); state.lastInput = performance.now() - 1000; },
    next() { api.goTo(clamp(Math.round(state.target), 0, N - 1) + 1); },
    prev() { api.goTo(clamp(Math.round(state.target), 0, N - 1) - 1); },
    jump(i) { state.target = state.pos = clamp(i, 0, N - 1); state.lastInput = 0; },
    setInside(v) { state.insideTarget = v ? 1 : 0; },
    setPaused(v) { state.paused = v; if (!v) clock.getDelta(); },
    avgFps() { if (fpsSamples.length < 60) return 60; const s = fpsSamples.slice(20); return s.length / s.reduce((a, b) => a + b, 0); },
    resetFps() { fpsSamples.length = 0; },
    lowerQuality() { maxDPR = 1; renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; resize(); },
    get active() { return state.active; },
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("keydown", onKey);
      renderer.dispose();
    },
  };
  return api;
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}
