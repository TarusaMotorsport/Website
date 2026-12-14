// Tarusa Motorsport · The Pit Lane — UI
import { years, photoSlots, PHOTO_DIR, MAX_EXTRA_PHOTOS } from "./content.js";
import { media, contact } from "./site.js";
import { initPages } from "./pages.js";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const N = years.length;
let pages = null;         // site pages controller (About, Team, Support …)
let overlay = false;      // a site page or the menu is covering the lane
const setHash = (h) => { if (pages?.isOpen()) return; try { history.replaceState(null, "", h); } catch { /* sandboxed frames */ } };

const els = {
  intro: $("#intro"), introBar: $("#introBar"), enter: $("#enterBtn"), hint: $("#introHint"),
  hud: $("#hud"), hudCard: $("#hudCard"), hudYear: $("#hudYear"), hudTitle: $("#hudTitle"), hudResult: $("#hudResult"),
  open: $("#openBtn"), rail: $("#rail"), prev: $("#prevBtn"), next: $("#nextBtn"),
  panel: $("#panel"), scrim: $("#scrim"), close: $("#closeBtn"),
  pEvent: $("#pEvent"), pYear: $("#pYear"), pTitle: $("#pTitle"), pBadges: $("#pBadges"), pBody: $("#pBody"),
  pPrev: $("#pPrev"), pNext: $("#pNext"),
  lb: $("#lightbox"), lbImg: $("#lbImg"), lbCap: $("#lbCap"),
  mode: $("#modeBtn"), stage: $("#stage"), lite: $("#lite"), liteTrack: $("#liteTrack"), toast: $("#toast"),
};

let pit = null;           // 3D api (null in lite mode)
let current = 0;          // index of the selected year
let openIndex = -1;       // index of the open panel
let tab = "story";
let mode = "3d";

// ------------------------------------------------------------------ team data (CSV)
function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  text = text.replace(/^\uFEFF/, "");
  const firstLine = text.split(/\r?\n/)[0] || "";
  const sep = firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}
function parseYears(s) {
  const out = new Set();
  String(s || "").split(/[,/&]| and /i).forEach((part) => {
    const m = part.match(/(\d{4})\s*[-–—to]+\s*(\d{2,4})/i);
    if (m) {
      let a = +m[1], b = +m[2]; if (b < 100) b += 2000;
      for (let y = a; y <= b && y - a < 20; y++) out.add(y);
    } else {
      const y = part.match(/\d{4}/); if (y) out.add(+y[0]);
    }
  });
  return out;
}
const photoName = (name) => name.trim().toLowerCase().replace(/\s+/g, "_") + ".jpg";

const teamReady = fetch("data/team.csv", { cache: "no-cache" })
  .then((r) => (r.ok ? r.text() : ""))
  .then((text) => {
    const rows = parseCSV(text);
    if (rows.length < 2) return [];
    const head = rows[0].map((h) => h.trim().toLowerCase());
    const col = (...keys) => head.findIndex((h) => keys.some((k) => h.includes(k)));
    const c = {
      years: col("year"), name: col("name"), role: col("role"), dept: col("depart", "dept"),
      batch: col("batch"), course: col("course", "branch"), linkedin: col("linkedin"),
      insta: col("insta"), bio: col("bio"), photo: col("photo"),
    };
    // "Full name" also matches "Photo file name" — make sure name points at the real name column
    c.name = head.findIndex((h) => h.includes("name") && !h.includes("photo") && !h.includes("file"));
    const get = (r, i) => (i >= 0 ? (r[i] || "").trim() : "");
    return rows.slice(1).map((r) => ({
      years: parseYears(get(r, c.years)),
      name: get(r, c.name), role: get(r, c.role), dept: get(r, c.dept) || "Team",
      batch: get(r, c.batch), course: get(r, c.course), linkedin: get(r, c.linkedin),
      insta: get(r, c.insta).replace(/^@/, ""), bio: get(r, c.bio),
      photo: get(r, c.photo) || (get(r, c.name) ? photoName(get(r, c.name)) : ""),
    })).filter((m) => m.name);
  })
  .catch((err) => { console.error("team.csv could not be read", err); return []; });

// ------------------------------------------------------------------ year photos (auto-detected)
const photoCache = new Map();
function probe(src) {
  return new Promise((res) => { const im = new Image(); im.onload = () => res(true); im.onerror = () => res(false); im.src = src; });
}
async function yearPhotos(i) {
  if (photoCache.has(i)) return photoCache.get(i);
  const job = (async () => {
    const y = years[i];
    const list = [];
    // named slots, checked in parallel
    const named = await Promise.all(photoSlots.map(async (slot) => {
      const src = `${PHOTO_DIR}${y.year}_${slot.key}.jpg`;
      return (await probe(src)) ? { src, caption: `${y.year} · ${slot.label}`, cat: media.categories[slot.key] || slot.label } : null;
    }));
    named.forEach((p) => p && list.push(p));
    // extras: 2024_extra_1.jpg, 2024_extra_2.jpg … until the first missing number
    for (let k = 1; k <= MAX_EXTRA_PHOTOS; k++) {
      const src = `${PHOTO_DIR}${y.year}_extra_${k}.jpg`;
      if (!(await probe(src))) break;
      list.push({ src, caption: `${y.year}`, cat: media.categories.extra });
    }
    (y.photos || []).forEach((p) => list.push({ cat: media.categories.extra, ...p }));
    return list;
  })();
  photoCache.set(i, job);
  return job;
}

// ------------------------------------------------------------------ HUD + rail
els.rail.innerHTML = years.map((y, i) =>
  `<button role="tab" data-i="${i}" class="${y.draft ? "is-draft" : ""}" aria-label="${y.year}${y.draft ? " (draft)" : ""}">${y.year}</button>`).join("");

let hintShown = false;
function hideHint() { const h = $("#walkHint"); if (h && !h.hidden) { h.classList.add("is-gone"); setTimeout(() => (h.hidden = true), 500); } }
function setActive(i, fromScene) {
  if (hintShown && i !== current) hideHint();
  current = i;
  const y = years[i];
  els.hudYear.textContent = y.year;
  els.hudTitle.textContent = y.title;
  els.hudResult.textContent = [y.event, y.result].filter(Boolean).join(" · ");
  els.hudCard.classList.remove("is-pulse"); void els.hudCard.offsetWidth; els.hudCard.classList.add("is-pulse");
  els.rail.querySelectorAll("button").forEach((b, k) => {
    b.classList.toggle("is-active", k === i);
    b.setAttribute("aria-selected", k === i);
  });
  els.rail.children[i]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  if (!fromScene && pit) pit.goTo(i);
  setHash(`#${y.year}`);
}

els.rail.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const i = +b.dataset.i;
  if (mode === "lite") { openPanel(i); return; }
  setActive(i);
});
els.prev.onclick = () => (pit ? pit.prev() : setActive(Math.max(0, current - 1)));
els.next.onclick = () => (pit ? pit.next() : setActive(Math.min(N - 1, current + 1)));
els.open.onclick = () => openPanel(current);

// ------------------------------------------------------------------ panel
function renderStory(y) {
  const stats = (y.stats || []).map((s) => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("");
  const paras = (y.story || []).map((p) => `<p${p.startsWith("[Placeholder]") ? ' class="ph"' : ""}>${esc(p)}</p>`).join("");
  const kv = [["Season", y.year], ["Event", y.event], ["Result", y.result], ["Vehicle", y.vehicle]]
    .filter(([, v]) => v).map(([k, v]) => `<div class="kv"><span>${k}</span><span>${esc(v)}</span></div>`).join("");
  return `${stats ? `<div class="stats">${stats}</div>` : ""}${paras}<div style="margin-top:18px">${kv}</div>`;
}

let galleryList = [];
async function renderPhotos(i) {
  const list = await yearPhotos(i);
  if (openIndex !== i || tab !== "photos") return;
  galleryList = list;
  els.pBody.innerHTML = list.length
    ? `<div class="gallery">${list.map((p, k) => `<button data-k="${k}" aria-label="Open photo ${k + 1}"><img src="${esc(p.src)}" alt="${esc(p.caption || "")}" loading="lazy" /></button>`).join("")}</div>`
    : `<p class="gallery-note">Photos from ${years[i].year} are on their way.</p>`;
}

async function renderTeam(i) {
  const all = await teamReady;
  if (openIndex !== i || tab !== "team") return;
  const y = years[i].year;
  const members = all.filter((m) => m.years.has(y));
  if (!members.length) {
    els.pBody.innerHTML = `<p class="gallery-note">The ${y} team list is on its way.</p>`;
    return;
  }
  const groups = new Map();
  members.forEach((m) => { if (!groups.has(m.dept)) groups.set(m.dept, []); groups.get(m.dept).push(m); });
  els.pBody.innerHTML = `<p class="gallery-note" style="margin-top:0!important">${members.length} members in ${y}</p>` +
    [...groups].map(([dept, list]) => `<div class="team-group"><h4>${esc(dept)}</h4>${list.map((m) => `
      <div class="member">
        <img class="member__photo" src="${PHOTO_DIR}team/${esc(m.photo)}" alt="${esc(m.name)}" onload="this.classList.add('is-loaded')" onerror="this.remove()" />
        <div class="member__info">
          <b>${esc(m.name)}</b>
          <span>${esc(m.role)}</span>
          ${m.batch || m.course ? `<span class="member__sub">${esc([m.course, m.batch].filter(Boolean).join(" · "))}</span>` : ""}
          ${m.bio ? `<span class="member__bio">${esc(m.bio)}</span>` : ""}
        </div>
        <div class="member__links">
          ${m.linkedin ? `<a href="${esc(m.linkedin)}" target="_blank" rel="noopener" aria-label="${esc(m.name)} on LinkedIn">in</a>` : ""}
          ${m.insta ? `<a href="https://instagram.com/${esc(m.insta)}" target="_blank" rel="noopener" aria-label="${esc(m.name)} on Instagram">ig</a>` : ""}
        </div>
      </div>`).join("")}</div>`).join("");
}

function renderTab() {
  const y = years[openIndex];
  document.querySelectorAll(".tab").forEach((t) => {
    const on = t.dataset.tab === tab;
    t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on);
  });
  els.pBody.scrollTop = 0;
  if (tab === "story") els.pBody.innerHTML = renderStory(y);
  if (tab === "photos") { els.pBody.innerHTML = ""; renderPhotos(openIndex); }
  if (tab === "team") { els.pBody.innerHTML = ""; renderTeam(openIndex); }
}
document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => { tab = t.dataset.tab; renderTab(); }));

function fillPanel(i) {
  openIndex = i;
  const y = years[i];
  els.pEvent.textContent = y.event || "Season";
  els.pYear.textContent = y.year;
  els.pTitle.textContent = y.title;
  els.pBadges.innerHTML = [
    y.result && `<span class="badge badge--result">${esc(y.result)}</span>`,
    y.vehicle && `<span class="badge">${esc(y.vehicle)}</span>`,
    y.draft && `<span class="badge badge--draft">Draft content</span>`,
  ].filter(Boolean).join("");
  const p = years[i - 1], n = years[i + 1];
  els.pPrev.style.visibility = p ? "visible" : "hidden";
  els.pNext.style.visibility = n ? "visible" : "hidden";
  if (p) els.pPrev.querySelector("span").textContent = p.year;
  if (n) els.pNext.querySelector("span").textContent = n.year;
  renderTab();
  // warm caches
  yearPhotos(i);
}

let lastFocus = null;
function openPanel(i) {
  lastFocus = document.activeElement;
  if (pit && i !== current) { setActive(i); }
  current = i;
  tab = "story";
  fillPanel(i);
  els.panel.hidden = false; els.scrim.hidden = false;
  requestAnimationFrame(() => { els.panel.classList.add("is-open"); els.scrim.classList.add("is-open"); });
  document.body.classList.add("panel-open");
  els.hud.classList.add("is-hidden");
  pit?.setInside(true);
  setHash(`#${years[i].year}/open`);
  setTimeout(() => els.close.focus({ preventScroll: true }), 300);
}
function closePanel() {
  if (openIndex < 0) return;
  els.panel.classList.remove("is-open"); els.scrim.classList.remove("is-open");
  document.body.classList.remove("panel-open");
  els.hud.classList.remove("is-hidden");
  pit?.setInside(false);
  setHash(`#${years[current].year}`);
  openIndex = -1;
  setTimeout(() => { if (openIndex < 0) { els.panel.hidden = true; els.scrim.hidden = true; } }, 550);
  lastFocus?.focus?.({ preventScroll: true });
}
els.close.onclick = closePanel;
els.scrim.onclick = closePanel;
els.pPrev.onclick = () => { if (openIndex > 0) { const i = openIndex - 1; if (pit) setActive(i); current = i; const t = tab; fillPanel(i); tab = t; renderTab(); } };
els.pNext.onclick = () => { if (openIndex < N - 1) { const i = openIndex + 1; if (pit) setActive(i); current = i; const t = tab; fillPanel(i); tab = t; renderTab(); } };

// swipe the sheet down to close (mobile)
{
  let sy = null, dy = 0;
  const head = [$(".panel__grab"), $(".panel__head")];
  head.forEach((h) => {
    h.addEventListener("touchstart", (e) => { sy = e.touches[0].clientY; dy = 0; els.panel.style.transition = "none"; }, { passive: true });
    h.addEventListener("touchmove", (e) => { if (sy == null) return; dy = Math.max(0, e.touches[0].clientY - sy); els.panel.style.transform = `translateY(${dy}px)`; }, { passive: true });
    h.addEventListener("touchend", () => { els.panel.style.transition = ""; els.panel.style.transform = ""; if (dy > 110) closePanel(); sy = null; });
  });
}

// ------------------------------------------------------------------ lightbox
let lbIndex = 0;
function showLb(k) {
  lbIndex = (k + galleryList.length) % galleryList.length;
  const p = galleryList[lbIndex];
  els.lbImg.src = p.src; els.lbImg.alt = p.caption || "";
  els.lbCap.textContent = p.caption || "";
}
els.pBody.addEventListener("click", (e) => {
  const b = e.target.closest(".gallery button"); if (!b) return;
  showLb(+b.dataset.k); els.lb.hidden = false;
});
$("#lbClose").onclick = () => (els.lb.hidden = true);
$("#lbPrev").onclick = () => showLb(lbIndex - 1);
$("#lbNext").onclick = () => showLb(lbIndex + 1);
els.lb.addEventListener("click", (e) => { if (e.target === els.lb) els.lb.hidden = true; });
{
  let sx = null;
  els.lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  els.lb.addEventListener("touchend", (e) => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) showLb(lbIndex + (d < 0 ? 1 : -1)); sx = null; });
}

addEventListener("keydown", (e) => {
  if (!els.lb.hidden) {
    if (e.key === "Escape") { els.lb.hidden = true; e.stopImmediatePropagation(); }
    if (e.key === "ArrowRight") showLb(lbIndex + 1);
    if (e.key === "ArrowLeft") showLb(lbIndex - 1);
    return;
  }
  if (pages?.isOpen()) return;
  if (e.key === "Escape") closePanel();
});

// ------------------------------------------------------------------ lite view
function carSVG(color) {
  return `<svg class="lite-pit__car" viewBox="0 0 150 70" aria-hidden="true">
    <path d="M28 40 L48 14 L92 12 L112 40 Z" fill="none" stroke="#2a2f2e" stroke-width="4" stroke-linejoin="round"/>
    <path d="M18 44 L128 44 L132 34 L112 32 L100 40 L44 40 L30 30 L16 34 Z" fill="${color}"/>
    <circle cx="36" cy="52" r="15" fill="#151515"/><circle cx="36" cy="52" r="7" fill="#c9cfd0"/>
    <circle cx="114" cy="52" r="15" fill="#151515"/><circle cx="114" cy="52" r="7" fill="#c9cfd0"/>
  </svg>`;
}
function buildLite() {
  if (els.liteTrack.childElementCount) return;
  els.lite.insertAdjacentHTML("beforeend", `<p class="lite__hint">Swipe through the seasons · tap one to open its pit</p>
    <footer class="lite__foot"><a href="#about">About</a><a href="#achievements">Achievements</a><a href="#team">Team</a><a href="#media">Media</a><a href="#support">Support us</a><a href="${contact.instagram}" target="_blank" rel="noopener">Instagram</a><a href="${contact.linkedin}" target="_blank" rel="noopener">LinkedIn</a></footer>`);
  els.liteTrack.innerHTML = years.map((y, i) => `
    <button class="lite-pit" data-i="${i}">
      <div class="lite-pit__garage"><span class="lite-pit__sign">${y.year}</span>${y.vehicle ? carSVG(y.carColor) : ""}</div>
      <div class="lite-pit__body">
        <h3>${y.year}</h3><p>${esc(y.title)}</p>
        <small>${esc([y.event, y.result].filter(Boolean).join(" · "))}</small>
      </div>
    </button>`).join("");
  els.liteTrack.addEventListener("click", (e) => { const b = e.target.closest(".lite-pit"); if (b) openPanel(+b.dataset.i); });
  // use the real car photo on the card when it exists
  years.forEach(async (y, i) => {
    const src = `${PHOTO_DIR}${y.year}_car.jpg`;
    if (await probe(src)) {
      const g = els.liteTrack.children[i]?.querySelector(".lite-pit__garage");
      if (g) { g.classList.add("has-photo"); g.style.backgroundImage = `linear-gradient(180deg, rgba(11,26,21,.15), rgba(11,26,21,.55)), url("${src}")`; }
    }
  });
}

function toast(msg, ms = 3200) {
  els.toast.textContent = msg; els.toast.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (els.toast.hidden = true), ms);
}

async function setMode(m, { save = true } = {}) {
  mode = m;
  if (save) try { localStorage.setItem("pitlane-mode", m); } catch { /* private mode */ }
  const lite = m === "lite";
  document.body.classList.toggle("is-lite", lite);
  els.lite.hidden = !lite;
  els.stage.hidden = lite;
  els.hudCard.hidden = lite;
  els.mode.textContent = lite ? "3D view" : "Lite view";
  els.mode.setAttribute("aria-pressed", lite);
  if (lite) {
    buildLite();
    pit?.setPaused(true);
    els.hud.style.display = "none";
  } else {
    els.hud.style.display = "";
    if (!pit) await start3D();
    pit?.setPaused(overlay || document.hidden);
  }
}
els.mode.onclick = () => setMode(mode === "lite" ? "3d" : "lite");

// ------------------------------------------------------------------ boot
let sceneMod = null;
async function start3D(onProgress = () => {}) {
  sceneMod = sceneMod || (await import("./scene.js"));
  onProgress(0.6);
  if (!sceneMod.webglAvailable()) { await setMode("lite", { save: false }); toast("3D isn't supported on this device, showing the lite view."); return; }
  await document.fonts.load('900 100px "Gilroy"').catch(() => {});
  await document.fonts.load('800 50px "Gilroy"').catch(() => {});
  pit = sceneMod.createPitLane($("#scene"), years, {
    onActiveChange: (i) => setActive(i, true),
    onPitTap: (i) => { if (i === current) openPanel(i); else setActive(i); },
  });
  if (overlay) pit.setPaused(true);
  onProgress(1);
}

function parseHash() {
  const m = location.hash.match(/#(\d{4})(\/open)?/);
  if (!m) return null;
  const i = years.findIndex((y) => y.year === +m[1]);
  return i >= 0 ? { i, open: !!m[2] } : null;
}

// ------------------------------------------------------------------ site pages + menu
let enterLane = null;     // set by boot(): leaves the intro and walks into the lane
let pendingDeep = null;
async function allPhotos() {
  const lists = await Promise.all(years.map((_, i) => yearPhotos(i)));
  return lists.reverse().flat();
}
pages = initPages({
  years,
  team: teamReady,
  allPhotos,
  lightbox(list, k) { galleryList = list; showLb(k); els.lb.hidden = false; },
  lightboxOpen: () => !els.lb.hidden,
  openYear(year) {
    const i = years.findIndex((y) => y.year === year);
    if (i < 0) return;
    if (!els.intro.classList.contains("is-gone")) {
      if (enterLane) enterLane({ i, open: true }); else pendingDeep = { i, open: true };
      return;
    }
    if (mode === "3d" && pit) pit.goTo(i);
    openPanel(i);
  },
  onOverlay(open) {
    overlay = open;
    document.body.classList.toggle("overlay-open", open);
    pit?.setPaused(open || mode === "lite" || document.hidden);
    if (!open && /^#(about|achievements|team|media|support)\b/.test(location.hash)) {
      setHash(openIndex >= 0 ? `#${years[openIndex].year}/open` : `#${years[current].year}`);
    }
  },
});

(async function boot() {
  const bar = (f) => (els.introBar.style.width = `${Math.round(f * 100)}%`);
  bar(0.15);
  let saved = null; try { saved = localStorage.getItem("pitlane-mode"); } catch { /* private mode */ }
  const weak = (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 2);
  const wantLite = saved ? saved === "lite" : weak;
  let deep = parseHash();

  if (wantLite) {
    await setMode("lite", { save: false });
    bar(1);
  } else {
    try { await start3D(bar); } catch (err) { console.error(err); await setMode("lite", { save: false }); }
  }
  deep = pendingDeep || deep;
  setActive(deep ? deep.i : 0, true);
  els.enter.disabled = false;
  els.enter.textContent = mode === "lite" ? "View the history" : "Enter the pit lane";
  if (mode === "lite") els.hint.textContent = "Tap a season to open its pit.";

  const go = (d = deep) => {
    deep = d;
    if (d && d.i !== current) setActive(d.i, true);
    els.intro.classList.add("is-gone");
    if (pit) {
      pit.start();
      if (deep) pit.jump(deep.i); else setTimeout(() => pit.goTo(0), 250);
      setTimeout(() => { hintShown = true; const h = $("#walkHint"); if (h) h.hidden = false; setTimeout(hideHint, 7000); }, 1200);
      // performance watchdog: drop quality, then suggest lite view
      setTimeout(() => {
        if (!pit) return;
        if (pit.avgFps() < 28) {
          pit.lowerQuality(); pit.resetFps();
          setTimeout(() => {
            if (pit && mode === "3d" && pit.avgFps() < 20) {
              setMode("lite");
              toast("Switched to the lite view for smoother browsing. Tap “3D view” to go back.", 5000);
            }
          }, 5000);
        }
      }, 5000);
    }
    if (deep?.open) setTimeout(() => openPanel(deep.i), 900);
  };
  els.enter.onclick = () => go(pendingDeep || deep);
  enterLane = go;
  // pause rendering when the tab is hidden
  document.addEventListener("visibilitychange", () => pit?.setPaused(document.hidden || mode === "lite" || overlay));
})();
