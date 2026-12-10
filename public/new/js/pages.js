// Tarusa Motorsport · site pages (About, Achievements, Team, Media, Support), menu and extras
import { about, achievements, media, support, nextSteps, contact } from "./site.js";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PAGES = ["about", "achievements", "team", "media", "support"];
const TITLES = { about: "About", achievements: "Achievements", team: "Team", media: "Media", support: "Support us" };

const icon = {
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 100 12.4 6.2 6.2 0 000-12.4zM12 16a4 4 0 110-8 4 4 0 010 8zm6.4-11.8a1.4 1.4 0 100 2.9 1.4 1.4 0 000-2.9z"/></svg>',
  in: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3-1.9 0-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3zM5.3 7.4a2.1 2.1 0 110-4.1 2.1 2.1 0 010 4.1zM7.1 20.5H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

function footer() {
  return `<footer class="pg-foot">
    <div class="pg-foot__links">
      <a href="${contact.instagram}" target="_blank" rel="noopener">${icon.ig} Instagram</a>
      <a href="${contact.linkedin}" target="_blank" rel="noopener">${icon.in} LinkedIn</a>
      <a href="mailto:${contact.email}">${icon.mail} ${esc(contact.email)}</a>
    </div>
    <p>${esc(contact.footer)}</p>
  </footer>`;
}
function hero(eyebrow, title, intro) {
  return `<header class="pg-hero"><p class="eyebrow">${esc(eyebrow)}</p><h1 id="pageTitle" tabindex="-1">${esc(title)}</h1>${intro ? `<p class="pg-lead">${esc(intro)}</p>` : ""}</header>`;
}
function nextCards() {
  return `<section class="pg-sec"><p class="eyebrow">Get involved</p><h2>What's next</h2><div class="pg-grid pg-grid--4">
    ${nextSteps.map((c) => {
      const tag = c.href ? `a href="${c.href}" target="_blank" rel="noopener"` : `a href="${c.go}"`;
      return `<${tag} class="pg-card pg-card--link${c.progress ? " pg-card--accent" : ""}">
        <h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>
        ${c.progress ? `<div class="fund"><div class="fund__row"><span>Build fund progress</span><b>${support.fundProgress}%</b></div><div class="fund__bar"><span style="width:${support.fundProgress}%"></span></div></div>` : ""}
        <span class="pg-card__cta">${esc(c.cta)} ${icon.arrow}</span></a>`;
    }).join("")}
  </div></section>`;
}

// ------------------------------------------------------------------ renderers
function renderAbout() {
  return `${hero(about.badge, about.title, about.mission)}
  <section class="pg-sec"><div class="pg-stats">${about.stats.map((s) => `<div class="pg-stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("")}</div></section>
  <section class="pg-sec pg-sec--split"><div><p class="eyebrow">Since 2017</p><h2>Our story</h2></div><div>${about.story.map((p) => `<p>${esc(p)}</p>`).join("")}
    <a class="btn btn--ghost pg-inline-btn" href="#" data-go-lane>Walk the story in the pit lane ${icon.arrow}</a></div></section>
  <section class="pg-sec pg-band"><p class="eyebrow">The fuel</p><h2>Why hydrogen?</h2><p class="pg-lead">${esc(about.hydrogenIntro)}</p>
    <ol class="pg-steps">${about.hydrogenSteps.map((s, i) => `<li><span class="pg-steps__n">${i + 1}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></li>`).join("")}</ol>
    <p class="pg-callout">${esc(about.hydrogenAchievement)}</p></section>
  <section class="pg-sec"><p class="eyebrow">The work</p><h2>What we do</h2><div class="pg-grid pg-grid--3">${about.activities.map((a, i) => `<div class="pg-card"><span class="pg-card__n">${String(i + 1).padStart(2, "0")}</span><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></div>`).join("")}</div></section>
  ${nextCards()}${footer()}`;
}

function renderAchievements(years) {
  return `${hero("Results", "Achievements", "Three national rank-1 wins and counting. Tap any result to open that season's pit.")}
  <section class="pg-sec"><ol class="ach">${achievements.map((a) => {
    const has = years.some((y) => y.year === a.year);
    return `<li class="ach__item${a.highlight ? " is-hl" : ""}">
      <div class="ach__year">${esc(a.label || a.year)}</div>
      <div class="ach__body"><p class="eyebrow">${esc(a.event)}</p><h3>${esc(a.result)}</h3><p>${esc(a.text)}</p>
        ${has ? `<a href="#${a.year}/open" class="ach__open" data-open-year="${a.year}">Open the ${a.year} pit ${icon.arrow}</a>` : ""}</div>
      <div class="ach__rank">${esc(a.rank)}</div></li>`;
  }).join("")}</ol></section>${footer()}`;
}

function memberCard(m) {
  return `<div class="tm">
    <div class="tm__ph" data-initials="${esc(m.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join(""))}"><img src="photos/team/${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy" onload="this.parentNode.classList.add('has-photo')" onerror="this.remove()" /></div>
    <div class="tm__info"><b>${esc(m.name)}</b><span>${esc(m.role)}</span>
      ${m.course || m.batch ? `<small>${esc([m.course, m.batch].filter(Boolean).join(" · "))}</small>` : ""}
      ${m.bio ? `<em>${esc(m.bio)}</em>` : ""}</div>
    <div class="tm__links">${m.linkedin ? `<a href="${esc(m.linkedin)}" target="_blank" rel="noopener" aria-label="${esc(m.name)} on LinkedIn">${icon.in}</a>` : ""}${m.insta ? `<a href="https://instagram.com/${esc(m.insta)}" target="_blank" rel="noopener" aria-label="${esc(m.name)} on Instagram">${icon.ig}</a>` : ""}</div>
  </div>`;
}
async function renderTeam(ctx, body) {
  body.innerHTML = `${hero("The people", "Team", "Department by department, the students who design, build and race Tarusa's cars.")}<section class="pg-sec" id="teamSec"><p class="pg-muted">Loading the team…</p></section>${footer()}`;
  const all = await ctx.team;
  const sec = $("#teamSec", body);
  if (!sec) return;
  const ys = [...new Set(all.flatMap((m) => [...m.years]))].sort((a, b) => b - a);
  if (!all.length || !ys.length) { sec.innerHTML = `<p class="pg-muted">The team list is on its way.</p>`; return; }
  let sel = ys[0];
  const draw = () => {
    const list = all.filter((m) => m.years.has(sel));
    const groups = new Map();
    list.forEach((m) => { if (!groups.has(m.dept)) groups.set(m.dept, []); groups.get(m.dept).push(m); });
    sec.innerHTML = `<div class="pg-chips" role="tablist" aria-label="Season">${ys.map((y) => `<button role="tab" aria-selected="${y === sel}" class="${y === sel ? "is-on" : ""}" data-y="${y}">${y}</button>`).join("")}</div>
      <p class="pg-muted">${list.length} members in ${sel}</p>
      ${[...groups].map(([d, l]) => `<div class="tm-group"><h3>${esc(d)}</h3><div class="tm-grid">${l.map(memberCard).join("")}</div></div>`).join("")}`;
    sec.querySelectorAll(".pg-chips button").forEach((b) => b.addEventListener("click", () => { sel = +b.dataset.y; draw(); }));
  };
  draw();
}

let mediaFilter = "All";
async function renderMedia(ctx, body) {
  const press = media.press.filter((p) => p.url && p.url !== "#");
  body.innerHTML = `${hero("Behind the scenes", "Media", media.intro)}
    <div class="pg-social"><a href="${contact.instagram}" target="_blank" rel="noopener">${icon.ig} ${esc(contact.instagramHandle)}</a><a href="${contact.linkedin}" target="_blank" rel="noopener">${icon.in} Tarusa Motorsport</a></div>
    <section class="pg-sec" id="mediaSec"><p class="pg-muted">Loading photos…</p></section>
    ${media.videos.length ? `<section class="pg-sec"><h2>Videos</h2><div class="pg-grid pg-grid--2">${media.videos.map((v) => `<a class="pg-card pg-card--link pg-video" href="${esc(v.url)}" target="_blank" rel="noopener"><span class="pg-video__play" aria-hidden="true"></span><h3>${esc(v.title)}</h3><p>${esc(v.text)}</p><span class="pg-card__cta">Watch on Instagram ${icon.arrow}</span></a>`).join("")}</div></section>` : ""}
    ${press.length ? `<section class="pg-sec"><h2>Press</h2><div class="pg-list">${press.map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.title)}</b><span>${esc([p.source, p.date].filter(Boolean).join(" · "))}</span></a>`).join("")}</div></section>` : ""}
    ${footer()}`;
  const all = await ctx.allPhotos();
  const sec = $("#mediaSec", body);
  if (!sec) return;
  if (!all.length) { sec.innerHTML = `<p class="pg-muted">Photos are on their way.</p>`; return; }
  const cats = ["All", ...new Set(all.map((p) => p.cat))];
  if (!cats.includes(mediaFilter)) mediaFilter = "All";
  const draw = () => {
    const list = mediaFilter === "All" ? all : all.filter((p) => p.cat === mediaFilter);
    sec.innerHTML = `<div class="pg-chips">${cats.map((c) => `<button class="${c === mediaFilter ? "is-on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <div class="pg-gallery">${list.map((p, k) => `<button data-k="${k}"><img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy" /><span>${esc(p.caption)}</span></button>`).join("")}</div>`;
    sec.querySelectorAll(".pg-chips button").forEach((b) => b.addEventListener("click", () => { mediaFilter = b.dataset.c; draw(); }));
    sec.querySelectorAll(".pg-gallery button").forEach((b) => b.addEventListener("click", () => ctx.lightbox(list, +b.dataset.k)));
  };
  draw();
}

function renderSupport() {
  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  return `${hero("Partner with us", support.title, support.intro)}
  <section class="pg-sec pg-sec--split pg-give">
    <div>
      <h2>Quick support</h2>
      <div class="fund fund--big"><div class="fund__row"><span>Build fund progress</span><b>${support.fundProgress}%</b></div><div class="fund__bar"><span style="width:${support.fundProgress}%"></span></div></div>
      <div class="pg-cta-row"><a class="btn btn--ghost" href="#support/corporate">Corporate sponsorship</a><a class="btn btn--ghost" href="#support/contact">Contact us</a></div>
    </div>
    <form class="give" id="giveForm" novalidate>
      <label for="giveAmt">Contribution amount (INR)</label>
      <div class="give__amt"><span>₹</span><input id="giveAmt" inputmode="numeric" autocomplete="off" placeholder="Enter amount" /></div>
      <div class="give__presets">${support.presets.map((a) => `<button type="button" data-amt="${a}">₹${a.toLocaleString("en-IN")}</button>`).join("")}</div>
      <button class="btn btn--primary give__go" type="submit" disabled>${mobile ? "Pay now with UPI" : "Show UPI QR code"} ${icon.arrow}</button>
      <div class="give__qr" id="giveQr" hidden></div>
      <div class="give__or"><span>or pay via</span></div>
      <a class="btn btn--ghost give__rzp" href="${support.razorpay}" target="_blank" rel="noopener">Donate via Razorpay ${icon.arrow}</a>
      <p class="pg-muted">Cards, UPI, net banking — all accepted</p>
    </form>
  </section>
  <section class="pg-sec"><p class="eyebrow">Sponsors</p><h2>Why partner with us</h2><div class="pg-grid pg-grid--3">${support.why.map((w) => `<div class="pg-card"><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div>`).join("")}</div></section>
  <section class="pg-sec" id="corporate"><h2>Corporate sponsorship packages</h2><p class="pg-lead">Choose from our sponsorship packages or let us create a custom solution for your brand.</p>
    <div class="pg-grid pg-grid--4">${support.tiers.map((t, i) => `<div class="pg-card tier${i === 0 ? " tier--top" : ""}"><h3>${esc(t.title)}</h3>${t.price ? `<p class="tier__price">From <b>₹${esc(t.price)}</b></p>` : `<p class="tier__price">Let's talk</p>`}<ul>${t.benefits.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`).join("")}</div></section>
  <section class="pg-sec pg-band" id="contact"><h2>Get in touch</h2><p class="pg-lead">Let's discuss how we can create value together through a strategic partnership.</p>
    <div class="pg-contact"><a href="mailto:${contact.email}">${icon.mail}<span><small>Email</small>${esc(contact.email)}</span></a><a href="${contact.phoneHref}">${icon.phone}<span><small>Call</small>${esc(contact.phone)}</span></a></div></section>
  <section class="pg-sec"><h2>Frequently asked questions</h2><div class="faq">${support.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div></section>
  ${footer()}`;
}
function wireSupport(body) {
  const form = $("#giveForm", body);
  if (!form) return;
  const input = $("#giveAmt", form), go = $(".give__go", form), qr = $("#giveQr", form);
  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const sync = () => {
    input.value = input.value.replace(/[^0-9]/g, "").slice(0, 7);
    go.disabled = !(+input.value > 0);
    form.querySelectorAll(".give__presets button").forEach((b) => b.classList.toggle("is-on", b.dataset.amt === input.value));
    qr.hidden = true;
  };
  input.addEventListener("input", sync);
  form.querySelectorAll(".give__presets button").forEach((b) => b.addEventListener("click", () => { input.value = b.dataset.amt; sync(); }));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const amt = +input.value;
    if (!(amt > 0)) return;
    const url = `${support.upiBase}&am=${amt}`;
    if (mobile) { location.href = url; return; }
    qr.hidden = false;
    qr.innerHTML = `<p class="pg-muted">Generating QR code…</p>`;
    try {
      const { toDataURL } = await import("./vendor/qrcode.min.js");
      const data = await toDataURL(url, { width: 240, margin: 1, color: { dark: "#0b1a15", light: "#ffffff" } });
      qr.innerHTML = `<img src="${data}" alt="UPI payment QR code for ₹${amt}" width="200" height="200" /><p>Scan with any UPI app to contribute <b>₹${amt.toLocaleString("en-IN")}</b></p>`;
    } catch {
      qr.innerHTML = `<p class="pg-muted">Couldn't draw the QR code here. Use Razorpay below instead.</p>`;
    }
  });
}

// ------------------------------------------------------------------ controller
export function initPages(ctx) {
  const view = $("#pageview"), body = $("#pageBody"), scroll = $("#pageScroll"), menu = $("#menu"), menuBtn = $("#menuBtn");
  let current = null, lastFocus = null;

  $("#menuFoot").innerHTML = `<a href="${contact.instagram}" target="_blank" rel="noopener">${icon.ig} Instagram</a><a href="${contact.linkedin}" target="_blank" rel="noopener">${icon.in} LinkedIn</a><a href="mailto:${contact.email}">${icon.mail} Email</a>`;

  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (open) requestAnimationFrame(() => menu.classList.add("is-open")); else menu.classList.remove("is-open");
    ctx.onOverlay?.(open || !!current);
  }
  menuBtn.addEventListener("click", () => setMenu(menu.hidden));

  function show(page, anchor) {
    if (!PAGES.includes(page)) return close();
    setMenu(false);
    if (!current) lastFocus = document.activeElement;
    current = page;
    document.title = `${TITLES[page]} · Tarusa Motorsport`;
    document.querySelectorAll("[data-page]").forEach((a) => a.classList.toggle("is-current", a.dataset.page === page));
    view.hidden = false;
    view.dataset.page = page;
    requestAnimationFrame(() => view.classList.add("is-open"));
    if (page === "about") body.innerHTML = renderAbout();
    if (page === "achievements") body.innerHTML = renderAchievements(ctx.years);
    if (page === "support") { body.innerHTML = renderSupport(); wireSupport(body); }
    if (page === "team") renderTeam(ctx, body);
    if (page === "media") renderMedia(ctx, body);
    scroll.scrollTop = 0;
    if (anchor) setTimeout(() => $(`#${anchor}`, body)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
    ctx.onOverlay?.(true);
    $("#pageClose").classList.remove("is-tucked");
    setTimeout(() => $("#pageTitle", body)?.focus({ preventScroll: true }), 50);
  }
  function close() {
    if (!current) return;
    current = null;
    document.title = "The Pit Lane · Tarusa Motorsport";
    document.querySelectorAll("[data-page]").forEach((a) => a.classList.remove("is-current"));
    view.classList.remove("is-open");
    setTimeout(() => { if (!current) { view.hidden = true; body.innerHTML = ""; } }, 400);
    ctx.onOverlay?.(!menu.hidden);
    lastFocus?.focus?.({ preventScroll: true });
  }

  // route from the hash: #about, #team, #support/corporate …  (pit hashes like #2024 belong to the lane)
  function route() {
    const h = location.hash.replace(/^#/, "");
    const [page, anchor] = h.split("/");
    if (PAGES.includes(page)) show(page, anchor);
    else if (current) close();
  }
  addEventListener("hashchange", route);

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#']");
    if (!a) return;
    const h = a.getAttribute("href");
    if (a.hasAttribute("data-go-lane") || a.dataset.page === "lane") { e.preventDefault(); setMenu(false); goLane(); return; }
    const yr = a.dataset.openYear;
    if (yr) { e.preventDefault(); goLane(); ctx.openYear(+yr); return; }
    const [page] = h.slice(1).split("/");
    if (PAGES.includes(page)) {
      e.preventDefault();
      if (location.hash === h) route(); else location.hash = h;
    }
  });
  function goLane() {
    close();
    setMenu(false);
    if (PAGES.includes(location.hash.slice(1).split("/")[0])) {
      try { history.replaceState(null, "", "#"); } catch { /* sandboxed */ }
    }
  }
  $("#pageClose").addEventListener("click", goLane);
  // tuck the floating "Pit lane" button away while reading down, bring it back on scroll up
  {
    let lastY = 0;
    scroll.addEventListener("scroll", () => {
      const y = scroll.scrollTop;
      if (Math.abs(y - lastY) < 8) return;
      $("#pageClose").classList.toggle("is-tucked", y > lastY && y > 240);
      lastY = y;
    }, { passive: true });
  }
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!menu.hidden) setMenu(false);
    else if (current && !ctx.lightboxOpen()) goLane();
  });

  route();
  initKonami();
  return { isOpen: () => !!current || !menu.hidden, close: goLane };
}

// ------------------------------------------------------------------ Konami code easter egg (from the current site)
function initKonami() {
  const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"];
  let pos = 0;
  addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === seq[pos] ? pos + 1 : k === seq[0] ? 1 : 0;
    if (pos === seq.length) { pos = 0; confetti(); }
  });
}
function confetti() {
  const c = $("#confetti");
  if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = c.getContext("2d");
  const dpr = Math.min(devicePixelRatio, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; c.style.display = "block";
  const cols = ["#0F5F4B", "#F5FB52", "#ffffff", "#12775e", "#e9cfa4"];
  const P = Array.from({ length: 180 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.65,
    vx: (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 12, r: 4 + Math.random() * 6,
    a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, c: cols[(Math.random() * cols.length) | 0],
  }));
  let t = 0;
  (function step() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach((p) => {
      p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore();
    });
    if (++t < 220) requestAnimationFrame(step); else { ctx.clearRect(0, 0, innerWidth, innerHeight); c.style.display = "none"; }
  })();
}
