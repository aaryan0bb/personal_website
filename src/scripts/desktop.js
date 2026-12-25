// The homepage desktop: windows, icons, sounds, the desk pet, and the wallpaper (a bonsai on a windblown dune).
// Click sound: Henry Heffernan's mouse samples (MIT, © 2024 Henry Heffernan).

const CFG = JSON.parse(document.getElementById("cfg").textContent);
const SITE = CFG.site, BASE = CFG.base;
const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};
const touchOnly = matchMedia("(hover: none) and (pointer: coarse)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

// ---------- pixel art (k = ink, w = window colour) ----------
const PX = {
  mail: ["################","##wwwwwwwwwwww##","#w#wwwwwwwwww#w#","#ww#wwwwwwww#ww#","#www#wwwwww#www#","#wwww#wwww#wwww#","#wwwww#ww#wwwww#","#wwwwww##wwwwww#","#wwwwwwwwwwwwww#","#wwwwwwwwwwwwww#","#wwwwwwwwwwwwww#","################"],
  blog: [" ############ "," #w#wwwwwwww# "," ##wwwwwwwww# "," #w#w######w# "," ##wwwwwwwww# "," #w#w######w# "," ##wwwwwwwww# "," #w#w####www# "," ##wwwwwwwww# "," #w#w######w# "," ##wwwwwwwww# "," #w#w###wwww# "," ##wwwwwwwww# "," ############ "],
  github: [" #####          ","#wwwww#         ","################","#wwwwwwwwwwwwww#","#wwwwwwwwwwwwww#","#wwww#wwww#wwww#","#www#wwww#w#www#","#ww#wwww#www#ww#","#www#ww#www#www#","#wwww#wwwww#www#","#wwwwwwwwwwwwww#","################"],
  linkedin: ["################","#wwwwwwwwwwwwww#","#w##wwwwwwwwwww#","#wwwwwwwwwwwwww#","#w##w##w###wwww#","#w##w###ww##www#","#w##w##wwww#www#","#w##w##wwww#www#","#w##w##wwww#www#","#w##w##wwww#www#","#wwwwwwwwwwwwww#","################"],
  trash: ["    ####    ","############"," #wwwwwwww# "," #w#w#w#ww# "," #w#w#w#ww# "," #w#w#w#ww# "," #w#w#w#ww# "," #w#w#w#ww# "," #w#w#w#ww# "," #wwwwwwww# ","  ########  "],
  logo: ["  #   ","######","#w##w#","######"," #ww# "," #  # "],
  spk: ["   #    ","  ##  # "," ###   #","####  # ","####   #"," ###  # ","  ##    ","   #    "],
  mute: ["   #    ","  ##    "," ### # #","####  # ","#### # #"," ###    ","  ##    ","   #    "],
  petA: ["     ##     ","     ##     ","  ########  "," #wwwwwwww# "," #w#wwww#w# "," #wwwwwwww# "," #ww####ww# "," #wwwwwwww# ","  ########  ","  ##    ##  ","  ##    ##  "],
  petB: ["     ##     ","     ##     ","  ########  "," #wwwwwwww# "," #w#wwww#w# "," #wwwwwwww# "," #ww####ww# "," #wwwwwwww# ","  ########  ","   ##  ##   ","  ##    ##  "],
  petS: ["            ","     ##     ","  ########  "," #wwwwwwww# "," #w##ww##w# "," #wwwwwwww# "," #wwww##ww# "," #wwwwwwww# ","  ########  ","  ########  ","            "],
};
function svgPx(rows, s) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length)); let r = "";
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "#") r += `<rect class="k" x="${x}" y="${y}" width="1" height="1"/>`; else if (c === "w") r += `<rect class="w" x="${x}" y="${y}" width="1" height="1"/>`; }));
  return `<svg class="px" width="${w * s}" height="${h * s}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}

const mac = $("mac"), layer = $("layer");
const ICONS = [["mail", "Email"], ["linkedin", "LinkedIn"], ["github", "GitHub"], ["blog", "Blog"]];
$("icons").innerHTML = ICONS.map(([k, l]) => `<button class="icon" data-icon="${k}">${svgPx(PX[k], 2)}<span>${l}</span></button>`).join("");
$("trash").innerHTML = `${svgPx(PX.trash, 2)}<span>Trash</span>`;
$("logo").innerHTML = svgPx(PX.logo, 2);
$("bootglyph").innerHTML = svgPx(PX.petA, 5);

// ---------- colour presets, chosen by the visitor in Special → Desktop… ----------
const PRESETS = [
  { id: "zine", name: "Lab notebook" },
  { id: "quiet", name: "Quiet signature" },
];
const COL = { ink: "#2F4FA8", paper: "#F2ECDD", dim: "#C9CDE1", lines: 0.3 };
function readColours() {
  const cs = getComputedStyle(document.documentElement);
  COL.ink = cs.getPropertyValue("--m-ink").trim() || COL.ink;
  COL.paper = cs.getPropertyValue("--m-desk").trim() || COL.paper;
  COL.dim = cs.getPropertyValue("--m-dim").trim() || COL.dim;
  COL.lines = parseFloat(cs.getPropertyValue("--m-lines")) || COL.lines;
}
function applyPreset(id, save = true) {
  if (!PRESETS.some((p) => p.id === id)) id = SITE.defaultPreset;
  document.documentElement.dataset.preset = id; if (save) store.set("ag-preset", id);
  readColours(); dirty = true;
}

// ---------- sound ----------
let actx = null, bufs = {}, soundOn = store.get("ag-sound", touchOnly ? "off" : "on") === "on";
async function initAudio() {
  if (actx) return;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    for (const k of ["mouse_down", "mouse_up"]) { const r = await fetch(`${BASE}/sounds/${k}.mp3`); bufs[k] = await actx.decodeAudioData(await r.arrayBuffer()); }
  } catch (e) { actx = null; }
}
function play(k, g = 0.8) { if (!soundOn || quietOn || !actx || !bufs[k]) return; const s = actx.createBufferSource(), G = actx.createGain(); G.gain.value = g; s.buffer = bufs[k]; s.connect(G).connect(actx.destination); s.start(); }
function blip(f0, f1, dur = 0.07, gain = 0.05, type = "triangle") {
  if (!soundOn || quietOn || !actx) return; const o = actx.createOscillator(), G = actx.createGain(), t = actx.currentTime;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  G.gain.setValueAtTime(gain, t); G.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04); o.connect(G).connect(actx.destination); o.start(t); o.stop(t + dur + 0.06);
}
const sndBtn = $("snd");
function drawSnd() { const on = soundOn && !quietOn; sndBtn.innerHTML = svgPx(on ? PX.spk : PX.mute, 2); sndBtn.setAttribute("aria-label", on ? "Sound on" : "Sound off"); }
sndBtn.addEventListener("click", () => { if (quietOn) setQuiet(false); soundOn = !soundOn; store.set("ag-sound", soundOn ? "on" : "off"); drawSnd(); });
mac.addEventListener("pointerdown", async () => { await initAudio(); if (actx && actx.state === "suspended") actx.resume(); play("mouse_down"); });
mac.addEventListener("pointerup", () => play("mouse_up"));

// ---------- quiet mode: one switch for sound and motion ----------
let quietOn = store.get("ag-quiet", reduceMotion ? "on" : "off") === "on";
const qb = $("quietbtn");
function setQuiet(v) { quietOn = v; store.set("ag-quiet", v ? "on" : "off"); qb.classList.toggle("on", v); qb.setAttribute("aria-pressed", String(v)); drawSnd(); dirty = true; }
qb.addEventListener("click", () => setQuiet(!quietOn));

// ---------- clock and Delhi widget ----------
function clockTick() {
  $("clock").textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  $("wtime").textContent = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date());
}
clockTick(); setInterval(clockTick, 15000);
const WMO = { 0: "clear", 1: "mostly clear", 2: "partly cloudy", 3: "cloudy", 45: "fog", 48: "fog", 51: "drizzle", 53: "drizzle", 55: "drizzle", 61: "rain", 63: "rain", 65: "heavy rain", 71: "snow", 80: "showers", 81: "showers", 82: "heavy showers", 95: "thunderstorm" };
fetch("https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.21&current=temperature_2m,weather_code&timezone=Asia%2FKolkata")
  .then((r) => r.json()).then((d) => { const c = d.current; if (c) $("wweather").textContent = `${Math.round(c.temperature_2m)}°C · ${WMO[c.weather_code] || "now"}`; })
  .catch(() => {});

// ---------- boot (once per visit) ----------
function boot() {
  const b = $("boot"), bar = $("bootbar"); b.hidden = false; bar.style.width = "0";
  requestAnimationFrame(() => requestAnimationFrame(() => (bar.style.width = "100%")));
  setTimeout(() => { b.hidden = true; }, 1500);
}

// ---------- windows ----------
let zTop = 20;
const workingOn = SITE.workingOn.map((w) => `<li><a href="${w.href.startsWith("/") ? BASE + w.href : w.href}"${w.href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(w.name)}</a>: ${esc(w.text)}</li>`).join("");
const postsList = CFG.posts.length
  ? `<ul style="list-style:none;padding:0;display:flex;flex-direction:column;gap:6px">${CFG.posts.map((p) => `<li>${p.date} · <a href="${p.url}">${esc(p.title)}</a></li>`).join("")}</ul>`
  : `<span>First post soon.</span>`;
const WIN = {
  main: { t: SITE.name, w: 440, body: `<b>${esc(SITE.tagline)}</b><span>${esc(SITE.city)}</span><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
    <b style="margin-top:4px">Working on</b><ul>${workingOn}</ul>
    <div class="btns"><a href="${BASE}/blog/">Blog</a><a href="${esc(SITE.github)}" target="_blank" rel="noopener">GitHub</a><a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></div>` },
  mail: { t: "Email", w: 280, body: `<span>${esc(SITE.email)}</span><div class="btns"><button data-copy="${esc(SITE.email)}">Copy address</button><a href="mailto:${esc(SITE.email)}">Write</a></div>` },
  linkedin: { t: "LinkedIn", w: 280, body: `<span>${esc(SITE.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</span><div class="btns"><a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener">Open</a></div>` },
  github: { t: "GitHub", w: 290, body: `<span>${esc(SITE.github.replace(/^https?:\/\//, ""))}</span><ul>${SITE.workingOn.filter((w) => w.href.includes("github.com")).map((w) => `<li>${esc(w.name)}</li>`).join("")}<li>this website</li></ul><div class="btns"><a href="${esc(SITE.github)}" target="_blank" rel="noopener">Open</a></div>` },
  blog: { t: "Blog", w: 330, body: `${postsList}<div class="btns"><a href="${BASE}/blog/">All posts</a></div>` },
  trash: { t: "Trash", w: 280, body: `<span>3 items</span><ul><li>first-bio-draft.txt</li><li>synergy.doc</li><li>my-2019-portfolio.html</li></ul>` },
  settings: { t: "Desktop", w: 300, body: `<b>Colours</b><div class="btns">${PRESETS.map((p) => `<button data-preset="${p.id}">${p.name}</button>`).join("")}</div>
    <span class="note">Your choice is remembered on this computer.</span><div class="btns"><button data-close>Done</button></div>` },
  about: { t: "About this desktop", w: 320, body: `<span>Aaryan OS 0.1</span><dl><dt>Click</dt><dd>Henry Heffernan's samples (MIT)</dd><dt>Ideas</dt><dd>Ben Richardson, Cyan Banister, scott.is, lok.computer</dd><dt>Weather</dt><dd>Open-Meteo</dd><dt>Made</dt><dd>in Delhi, with Astro</dd></dl>` },
};
const INFO = {
  mail: ["Kind: Postbox", "Size: one address", "Comments: Replies within a day, usually."],
  linkedin: ["Kind: Professional costume", "Size: 500+ connections", "Comments: Mostly real people."],
  github: ["Kind: Folder of evidence", "Size: growing", "Comments: Green squares are a lifestyle."],
  blog: ["Kind: Folder of opinions", `Size: ${CFG.posts.length} posts`, "Comments: Mostly about RL environments."],
  trash: ["Kind: Regrets", "Size: 3 items", "Comments: Emptying it would be dishonest."],
};
function makeWin(id, opts = {}) {
  let el = $("w-" + id); if (el) { focusWin(el); return el; }
  const label = (ICONS.find((i) => i[0] === opts.key) || ["", "Trash"])[1];
  const C = opts.info ? { t: "Get Info: " + label, w: 280, body: `<dl>${INFO[opts.key].map((l) => { const [a, ...b] = l.split(": "); return `<dt>${a}</dt><dd>${esc(b.join(": "))}</dd>`; }).join("")}</dl>` } : WIN[id];
  el = document.createElement("div"); el.className = "win"; el.id = "w-" + id; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", C.t);
  el.style.width = `min(${C.w}px, calc(100% - 24px))`;
  el.innerHTML = `<div class="tb"><span class="tl">${esc(C.t)}</span><button class="x" aria-label="Close">×</button></div><div class="bd">${C.body}</div>`;
  layer.appendChild(el);
  const mw = layer.clientWidth, mh = layer.clientHeight, small = matchMedia("(max-width:700px)").matches;
  if (id === "main") { el.style.left = small ? "12px" : "112px"; el.style.top = small ? "18px" : "30px"; }
  else { const n = layer.children.length; el.style.left = (small ? 12 : Math.max(12, Math.min(mw - C.w - 18, mw * 0.44 + n * 22))) + "px"; el.style.top = Math.max(18, Math.min(mh - 220, (small ? 60 : 50) + n * 26)) + "px"; }
  wireWin(el, id); focusWin(el); return el;
}
function focusWin(el) { el.style.zIndex = ++zTop; }
function closeWin(el) { blip(700, 380); el.remove(); if (cur && cur.walls) cur.walls(); dirty = true; }
function wireWin(el) {
  const tb = el.querySelector(".tb"); let sx, sy, ox, oy, drag = false;
  el.addEventListener("pointerdown", () => focusWin(el));
  tb.addEventListener("pointerdown", (e) => { if (e.target.closest(".x")) return; drag = true; tb.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = el.offsetLeft; oy = el.offsetTop; });
  tb.addEventListener("pointermove", (e) => { if (!drag) return; el.style.left = Math.max(-el.offsetWidth + 60, Math.min(layer.clientWidth - 60, ox + e.clientX - sx)) + "px"; el.style.top = Math.max(0, Math.min(layer.clientHeight - 36, oy + e.clientY - sy)) + "px"; dirty = true; });
  const end = () => { if (drag && cur && cur.walls) cur.walls(); drag = false; }; tb.addEventListener("pointerup", end); tb.addEventListener("pointercancel", end);
  el.querySelector(".x").addEventListener("click", () => closeWin(el));
  el.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => applyPreset(b.dataset.preset)));
  el.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeWin(el)));
  el.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    navigator.clipboard?.writeText(b.dataset.copy).then(() => { b.textContent = "Copied"; }).catch(() => { b.textContent = b.dataset.copy; });
  }));
}
function zoomRects(from, to, done) {
  if (quietOn || reduceMotion) { done(); return; }
  const m = mac.getBoundingClientRect(), N = 7, els = [];
  for (let i = 1; i <= N; i++) {
    const k = i / N, r = document.createElement("div"); r.className = "zr";
    Object.assign(r.style, { left: from.left + (to.left - from.left) * k - m.left + "px", top: from.top + (to.top - from.top) * k - m.top + "px", width: from.width + (to.width - from.width) * k + "px", height: from.height + (to.height - from.height) * k + "px", opacity: "0" });
    mac.appendChild(r); els.push(r);
  }
  els.forEach((r, i) => setTimeout(() => { r.style.opacity = "1"; setTimeout(() => r.remove(), 90); }, i * 28)); setTimeout(done, N * 28 + 40);
}
function openWin(key) {
  const existing = $("w-" + key); if (existing) { focusWin(existing); return; }
  const icon = document.querySelector(`[data-icon="${key}"]`), el = makeWin(key); el.style.visibility = "hidden";
  const to = el.getBoundingClientRect(), from = (icon || el).getBoundingClientRect();
  zoomRects(from, to, () => { el.style.visibility = "visible"; blip(520, 880); if (cur && cur.walls) cur.walls(); dirty = true; });
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return; const wins = [...layer.querySelectorAll(".win")].filter((w) => w.id !== "w-main");
  if (wins.length) closeWin(wins.sort((a, b) => +b.style.zIndex - +a.style.zIndex)[0]);
});

// icons: click to open, right-click (or long-press) for Get Info
document.querySelectorAll(".icon").forEach((b) => {
  b.addEventListener("click", () => { document.querySelectorAll(".icon").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); openWin(b.dataset.icon); });
  b.addEventListener("contextmenu", (e) => { e.preventDefault(); const k = b.dataset.icon, id = "info-" + k; if ($("w-" + id)) return; makeWin(id, { info: true, key: k }); blip(600, 760); });
});

// Special menu
const special = $("special"), drop = $("drop");
function renderDrop() { drop.innerHTML = `<button data-act="settings">Desktop…</button><button data-act="quiet">Quiet mode${quietOn ? " ✓" : ""}</button><a href="${BASE}/blog/">Blog</a><button data-act="about">About this desktop</button>`; }
special.addEventListener("click", (e) => { e.stopPropagation(); renderDrop(); drop.hidden = !drop.hidden; special.classList.toggle("on", !drop.hidden); special.setAttribute("aria-expanded", String(!drop.hidden)); });
drop.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (!b) return; drop.hidden = true; special.classList.remove("on"); if (b.dataset.act === "quiet") setQuiet(!quietOn); else openWin(b.dataset.act); });
document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#drop,#special")) { drop.hidden = true; special.classList.remove("on"); } });

// ---------- desk pet ----------
const pet = { x: 300, y: 380, vx: 0, frame: 0, state: "sit", hop: 0, el: $("pet"), key: "" };
pet.el.innerHTML = `<span id="petsvg"></span><span class="z" id="petz" hidden>z</span>`;
pet.el.addEventListener("pointerdown", (e) => { e.stopPropagation(); pet.hop = 1; pet.state = "sit"; ptr.last = performance.now(); blip(900, 1400, 0.05, 0.04, "square"); });
function petStep(t) {
  const r = mac.getBoundingClientRect(); const f = focusTarget(); const tx = f ? f.x : pet.x, ty = f ? f.y + 24 : pet.y;
  const dx = tx - pet.x - 18, dy = ty - pet.y - 14, d = Math.hypot(dx, dy), idle = t - ptr.last > 6000;
  if (!quietOn && d > 46 && !idle && f) { pet.state = "walk"; pet.x += (dx / d) * 2.4; pet.y += (dy / d) * 2.4; pet.vx = dx; } else pet.state = idle ? "sleep" : "sit";
  pet.x = Math.max(4, Math.min(r.width - 40, pet.x)); pet.y = Math.max(30, Math.min(r.height - 40, pet.y)); pet.frame = Math.floor(t / 180) % 2;
  const rows = pet.state === "sleep" ? PX.petS : pet.state === "walk" ? (pet.frame ? PX.petA : PX.petB) : PX.petA, key = pet.state + pet.frame;
  if (pet.key !== key) { $("petsvg").innerHTML = svgPx(rows, 3); pet.key = key; }
  $("petz").hidden = pet.state !== "sleep"; if (pet.hop > 0) pet.hop = Math.max(0, pet.hop - 0.06);
  pet.el.style.transform = `translate(${Math.round(pet.x)}px,${Math.round(pet.y - Math.sin(pet.hop * Math.PI) * 18)}px) scaleX(${pet.vx < 0 ? -1 : 1})`;
}
function focusTarget() { if (!ptr.inside || touchOnly) return null; const r = cv.getBoundingClientRect(), m = mac.getBoundingClientRect(); return { x: ptr.x + (r.left - m.left), y: ptr.y + (r.top - m.top) }; }

// ---------- canvas plumbing ----------
const cv = $("bg"), ctx = cv.getContext("2d");
let W = 0, H = 0, DPR = 1, dirty = true, cur = null;
const ptr = { x: -999, y: -999, last: 0, inside: false, down: false };
function resize() {
  const r = cv.getBoundingClientRect(); DPR = Math.min(2, window.devicePixelRatio || 1); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
  cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = false; if (cur && cur.init && W > 1) cur.init(); dirty = true;
}
function local(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
const UI = ".win,.menubar,.icon,.pet,.sticky,.widgets";
mac.addEventListener("pointermove", (e) => { const p = local(e); ptr.x = p.x; ptr.y = p.y; ptr.last = performance.now(); ptr.inside = true; if (cur && cur.move) cur.move(p.x, p.y, e.buttons || ptr.down, !!e.target.closest(UI)); dirty = true; });
mac.addEventListener("pointerleave", () => { ptr.inside = false; ptr.down = false; dirty = true; });
mac.addEventListener("pointerdown", (e) => { const p = local(e), onUi = e.target.closest(UI); ptr.last = performance.now(); if (!onUi) ptr.down = true; if (cur && cur.down) cur.down(p.x, p.y, onUi); dirty = true; });
window.addEventListener("pointerup", () => { ptr.down = false; });
function winRects() { const c = cv.getBoundingClientRect(); return [...layer.querySelectorAll(".win")].filter((w) => w.style.visibility !== "hidden").map((w) => { const r = w.getBoundingClientRect(); return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height }; }); }
function hexRGB(h) { if (!h.startsWith("#")) return [0, 0, 0]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mixRGB(a, b, t) { const A = hexRGB(a), B = hexRGB(b); return A.map((v, i) => Math.round(v + (B[i] - v) * t)); }
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- the wallpaper: a bonsai on a windblown dune, with faint ripple lines behind ----------
// The tree does not age. It is always the same tree, and its height is a share of the desktop's height.
const TREE_SHARE = 0.38;

// Ripple lines: calm horizontal lines. The cursor sends a ripple through them; now and then a drop lands in open space.
const ripples = {
  list: [], lastPoke: 0, lastDrop: 0,
  poke(x, y, A, t = performance.now()) { if (A < 6 && t - this.lastPoke < 380) return; this.lastPoke = t; this.list.push({ x, y, t0: t, A }); if (this.list.length > 12) this.list.shift(); },
  dropInOpenSpace(t, surfaceAt) { const wins = winRects(); for (let k = 0; k < 12; k++) { const x = W * (0.05 + Math.random() * 0.9), y = H * (0.06 + Math.random() * 0.6);
      if (y > surfaceAt(x) - 50 || wins.some((r) => x > r.x - 40 && x < r.x + r.w + 40 && y > r.y - 40 && y < r.y + r.h + 40)) continue; this.poke(x, y, 5, t); return; } },
  draw(t) {
    this.list = this.list.filter((r) => t - r.t0 < 6500); const R = this.list;
    const yAt = (x, y0) => { let dy = 0; for (const r of R) { const age = (t - r.t0) / 1000, q = Math.hypot(x - r.x, y0 - r.y) - 95 * age; if (q > -60 && q < 60) dy += r.A * Math.exp(-(q * q) / 1800) * Math.sin(q / 9) * Math.exp(-age / 2.2); } return y0 + dy; };
    ctx.save(); ctx.globalAlpha = COL.lines; ctx.strokeStyle = COL.ink; ctx.lineWidth = 0.9; ctx.beginPath();
    for (let y0 = 10.5; y0 < H; y0 += 14) { if (!R.length) { ctx.moveTo(0, y0); ctx.lineTo(W, y0); continue; } for (let x = 0; x <= W + 6; x += 6) { const y = yAt(x, y0); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } }
    ctx.stroke(); ctx.restore();
  },
};

// The dune: falling-sand grains on a 3 px grid. Wind lifts grains off the top and carries them right;
// the dune slowly settles back to its own outline, so it never wears away and poured sand drifts back to normal.
const sand = {
  cs: 3,
  init(profile) { const cs = this.cs; this.gw = Math.ceil(W / cs); this.gh = Math.ceil(H / cs); this.g = new Uint8Array(this.gw * this.gh); this.target = new Int16Array(this.gw); this.air = [];
    this.oc = document.createElement("canvas"); this.oc.width = this.gw; this.oc.height = this.gh; this.ox = this.oc.getContext("2d"); this.imd = this.ox.createImageData(this.gw, this.gh);
    for (let x = 0; x < this.gw; x++) { const h = Math.max(0, Math.floor(profile(x * cs) / cs)); this.target[x] = h; for (let k = 0; k < h; k++) this.g[(this.gh - 1 - k) * this.gw + x] = 1; } this.awake = true; },
  walls(rects) { const { g, gw, gh, cs } = this; for (let i = 0; i < g.length; i++) if (g[i] === 2) g[i] = 0;
    for (const r of rects) { const x0 = Math.max(0, Math.floor(r.x / cs)), x1 = Math.min(gw - 1, Math.floor((r.x + r.w) / cs)), y0 = Math.max(0, Math.floor(r.y / cs)), y1 = Math.min(gh - 1, Math.floor((r.y + r.h) / cs));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y * gw + x] === 0) g[y * gw + x] = 2; } this.awake = true; },
  put(xc, yc) { const { g, gw, gh } = this; if (xc < 0 || yc < 0 || xc >= gw || yc >= gh || g[yc * gw + xc] !== 0) return; g[yc * gw + xc] = 1; this.awake = true; },
  hit(x, y) { const xc = Math.max(0, Math.min(this.gw - 1, Math.floor(x / this.cs))), yc = Math.floor(y / this.cs) + 1; return yc >= this.gh || (yc >= 0 && this.g[yc * this.gw + xc] !== 0); },
  pour(px, py) { const cx = Math.floor(px / this.cs), cy = Math.floor(py / this.cs); for (let k = 0; k < 14; k++) this.put(cx + Math.round((Math.random() - 0.5) * 7), cy + Math.round((Math.random() - 0.5) * 5)); },
  step() { if (!this.awake) return; const { g, gw: w, gh: h } = this; let moved = 0;
    for (let y = h - 2; y >= 0; y--) { const ltr = (y & 1) === 0; for (let i = 0; i < w; i++) { const x = ltr ? i : w - 1 - i, p = y * w + x; if (g[p] !== 1) continue; const b = p + w;
      if (g[b] === 0) { g[b] = 1; g[p] = 0; moved++; continue; } const dl = x > 0 && g[b - 1] === 0, dr = x < w - 1 && g[b + 1] === 0;
      if (dl && dr) { g[Math.random() < 0.5 ? b - 1 : b + 1] = 1; g[p] = 0; moved++; } else if (dl) { g[b - 1] = 1; g[p] = 0; moved++; } else if (dr) { g[b + 1] = 1; g[p] = 0; moved++; } } }
    if (!moved) this.awake = false; },
  wind(pot) { const { g, gw, gh, cs } = this;
    for (let k = 0; k < 2 && this.air.length < 36; k++) { const x = (Math.random() * gw) | 0; let y = 0; while (y < gh && g[y * gw + x] === 0) y++;
      if (y < gh && g[y * gw + x] === 1 && Math.random() < 0.5) { g[y * gw + x] = 0; this.air.push({ x: x * cs, y: y * cs, vx: 0.6 + Math.random() * 1.1, vy: -0.3 - Math.random() * 0.6 }); this.awake = true; } }
    for (const a of this.air) { a.vy = Math.min(1.2, a.vy + 0.02); a.x += a.vx; a.y += a.vy; if (a.x >= W) a.x -= W; const xc = Math.min(gw - 1, Math.floor(a.x / cs)), yc = Math.floor(a.y / cs);
      if (yc >= gh - 1 || (yc >= 0 && g[yc * gw + xc] !== 0)) { let yy = Math.min(gh - 1, yc) - 1; while (yy > 0 && g[yy * gw + xc] !== 0) yy--; if (yy >= 0 && g[yy * gw + xc] === 0) g[yy * gw + xc] = 1; a.done = true; this.awake = true; } }
    this.air = this.air.filter((a) => !a.done);
    for (let k = 0; k < 14; k++) { const x = (Math.random() * gw) | 0; let y = gh - 1; while (y >= 0 && g[y * gw + x] === 1) y--; const h = gh - 1 - y, T = this.target[x]; // settle back to the outline
      if (h < T - 1 && y >= 0 && g[y * gw + x] === 0) { g[y * gw + x] = 1; this.awake = true; } else if (h > T + 1) { g[(y + 1) * gw + x] = 0; this.awake = true; } }
    const x0 = Math.max(0, Math.floor(pot.x / cs)), x1 = Math.min(gw - 1, Math.floor((pot.x + pot.w) / cs)), y1 = Math.floor(pot.y / cs); // keep the pot clean
    for (let y = Math.max(0, y1 - 12); y < y1; y++) for (let x = x0; x <= x1; x++) { const p = y * gw + x; if (g[p] === 1 && g[p + gw] !== 0) g[p] = 0; } },
  render() { const d = this.imd.data, g = this.g, w = this.gw, I = mixRGB(COL.ink, COL.paper, 0.5), SP = mixRGB(COL.ink, COL.paper, 0.7);
    for (let i = 0; i < g.length; i++) { if (g[i] === 1) { const x = i % w, y = (i / w) | 0, c = (x * 7 + y * 13) % 9 === 0 ? SP : I; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; } else d[i * 4 + 3] = 0; }
    this.ox.putImageData(this.imd, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(this.oc, 0, 0, this.gw * this.cs, this.gh * this.cs);
    if (this.air.length) { ctx.fillStyle = `rgb(${I.join(",")})`; for (const a of this.air) ctx.fillRect(Math.round(a.x), Math.round(a.y), 3, 3); } },
};

// The bonsai: the same tree every visit (fixed seed), pixel-dot leaves, a pot that sits in the dune.
// It sways when the cursor moves through it, and the leaves it drops turn into sand where they land.
const tree = {
  ps: { w: 92, h: 18 }, sway: 0, fall: [],
  init(x, potTop, share) { const r = rng(2026), D = 6;
    const grow = (len, w, depth) => { const n = { len, w, ang: 0, kids: [], leaf: false }; if (depth >= D || len < 5) { n.leaf = true; n.seed = (r() * 1e6) | 0; return n; } const k = r() < 0.25 ? 3 : 2;
      for (let i = 0; i < k; i++) { const c = grow(len * (0.7 + r() * 0.12), w * 0.68, depth + 1); c.ang = (k === 2 ? (i ? 1 : -1) : i - 1) * (0.32 + r() * 0.32) + (r() - 0.5) * 0.2; n.kids.push(c); } return n; };
    const root = grow(100, 5.3, 0); let top = 0, left = 0, right = 0;
    const walk = (n, x, y, a) => { const ang = a + n.ang, x2 = x + Math.sin(ang) * n.len, y2 = y - Math.cos(ang) * n.len; top = Math.min(top, y2 - 12); left = Math.min(left, x2 - 14); right = Math.max(right, x2 + 14); n.kids.forEach((k) => walk(k, x2, y2, ang)); };
    walk(root, 0, 0, 0); const k = (share * H) / -top, sw = Math.sqrt(k), fit = (n) => { n.len *= k; n.w = Math.max(1, n.w * sw); n.kids.forEach(fit); }; fit(root);
    this.T = { root, D, top: top * k, left: left * k, right: right * k }; this.x = x; this.y = potTop; this.fall = []; this.sway = 0; },
  get base() { return this.y - 4; },
  get potRect() { return { x: this.x - this.ps.w / 2 - 4, y: this.y - 4, w: this.ps.w + 8, h: this.ps.h + 4 }; },
  move(px, py) { const b = this.base, T = this.T; if (px > this.x + T.left - 30 && px < this.x + T.right + 30 && py < b + 10 && py > b + T.top - 30) {
    this.sway = Math.min(1, this.sway + 0.08); if (Math.random() < 0.06 && this.fall.length < 12) this.fall.push({ x: px, y: py, vx: (Math.random() - 0.5) * 0.6, vy: 0.4, a: Math.random() * 6 }); } },
  draw(t) { const c = ctx, T = this.T, x = this.x, y = this.y, { w, h } = this.ps, inset = w * 0.11, sw = this.sway;
    c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2 - inset, y + h); c.lineTo(x - w / 2 + inset, y + h); c.closePath(); c.fillStyle = COL.paper; c.fill(); c.lineWidth = 1; c.strokeStyle = COL.ink; c.stroke();
    c.fillStyle = COL.ink; c.fillRect(x - w / 2 - 4, y - 4, w + 8, 4); c.lineCap = "round";
    const rec = (n, x, y, a, depth) => { const ang = a + n.ang + (sw ? sw * 0.06 * Math.sin(t / 240 + depth * 0.9) * (depth / T.D) : 0), x2 = x + Math.sin(ang) * n.len, y2 = y - Math.cos(ang) * n.len;
      c.lineWidth = n.w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
      if (n.leaf) { const rr = rng(n.seed), R = 5 + rr() * 5; for (let k = 0; k < 26; k++) { const q = rr() * 6.283, d = Math.sqrt(rr()) * R; c.fillRect(Math.round(x2 + Math.cos(q) * d), Math.round(y2 + Math.sin(q) * d * 0.8), 2, 2); } }
      n.kids.forEach((k) => rec(k, x2, y2, ang, depth + 1)); };
    rec(T.root, x, this.base, 0, 0);
    for (const f of this.fall) { f.vy = Math.min(1.1, f.vy + 0.01); f.x += f.vx + Math.sin(t / 300 + f.a) * 0.4; f.y += f.vy; c.fillRect(Math.round(f.x), Math.round(f.y), 3, 2);
      if (sand.hit(f.x, f.y)) { sand.put(Math.floor(f.x / sand.cs), Math.floor(f.y / sand.cs)); f.done = true; } }
    this.fall = this.fall.filter((f) => !f.done); this.sway = Math.max(0, this.sway - 0.008); },
};

const wall = {
  init() { const bx = Math.round(W * (W < 700 ? 0.5 : 0.62)), amp = H * (W < 700 ? 0.11 : 0.15), wid = W * 0.2;
    this.prof = (x) => 30 + amp * Math.exp(-(((x - bx) / wid) ** 2)) + 6 * Math.sin(x / 53) + 4 * Math.sin(x / 23);
    const potTop = H - this.prof(bx) - tree.ps.h + 5; let share = TREE_SHARE;
    if (W < 700) { const m = winRects()[0]; if (m) share = Math.min(TREE_SHARE, Math.max(0.1, (potTop - 4 - (m.y + m.h) - 24) / H)); } // on a phone, fit under the main window
    sand.init(this.prof); tree.init(bx, potTop, share); this.walls(); this.last = 0; },
  walls() { sand.walls([...winRects(), tree.potRect]); },
  draw(t) { ctx.fillStyle = COL.paper; ctx.fillRect(0, 0, W, H);
    if (!quietOn && t - ripples.lastDrop > 9000) { ripples.lastDrop = t; ripples.dropInOpenSpace(t, (x) => H - this.prof(x)); }
    ripples.draw(t); if (!quietOn) { sand.wind(tree.potRect); if (ptr.down && ptr.inside) sand.pour(ptr.x, ptr.y); } sand.step(); sand.render(); tree.draw(t); this.last = t; },
  move(x, y, down, onUi) { if (onUi || quietOn) return; tree.move(x, y); ripples.poke(x, y, 4); },
  down(x, y, onUi) { if (!onUi && !quietOn) ripples.poke(x, y, 8); },
  needsFrame(t) { return t - this.last > 30; }, // about 30 frames a second; the loop skips this in Quiet mode
};

// ---------- start ----------
function loop(t) {
  if (cur) { const want = !quietOn && (cur.needsFrame ? cur.needsFrame(t) : false); if (dirty || want) { cur.draw(t); dirty = false; } }
  petStep(t); requestAnimationFrame(loop);
}
readColours();
applyPreset(store.get("ag-preset", SITE.defaultPreset), false);
setQuiet(quietOn); drawSnd();
makeWin("main"); resize();
cur = wall; mac.classList.add("grab"); wall.init(); dirty = true;
new ResizeObserver(() => resize()).observe(cv);
let firstVisit = false; try { firstVisit = !sessionStorage.getItem("ag-booted"); sessionStorage.setItem("ag-booted", "1"); } catch (e) {}
if (firstVisit && !quietOn) boot();
requestAnimationFrame(loop);
