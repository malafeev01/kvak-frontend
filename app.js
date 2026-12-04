// Kvak landing: Telegram links + the "pond pulse" built from stats/stats.json. No dependencies.
import { T, applyStatic, lang, locale, setLang } from "./i18n.js";

const cfg = window.KVAK_CONFIG || {};
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmt = new Intl.NumberFormat(locale);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SVG = "http://www.w3.org/2000/svg";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const num = (n, digits = 1) => n.toLocaleString(locale, { maximumFractionDigits: digits });
// category labels come from the dictionary by key, so the stats JSON stays language-neutral
const labelOf = (group) => (i) => T.labels[group][i.key] ?? i.label ?? i.key;

/* ---------------- language ---------------- */
applyStatic();
document.documentElement.classList.remove("i18n-pending");
$$(".lang-switch button").forEach((b) => {
  b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
  b.addEventListener("click", () => b.dataset.lang !== lang && setLang(b.dataset.lang));
});

/* ---------------- Telegram links ---------------- */
const bot = (cfg.botUsername || "").replace(/^@/, "");
// ?start=<tag> tells the bot where a subscriber came from (shown in /stats): "site", or "site-<from>" for a page
// opened as kvak.me/?from=threads. Telegram allows A-Z a-z 0-9 _ - and 64 characters.
const from = (new URLSearchParams(location.search).get("from") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "");
const startTag = (from ? `site-${from}` : "site").slice(0, 64);
$$(".js-bot-link").forEach((a) => {
  a.href = `https://t.me/${bot}?start=${startTag}`;
  a.target = "_blank";
  a.rel = "noopener";
});
$$(".js-bot-handle").forEach((el) => (el.textContent = `@${bot}`));

/* ---------------- the frog ---------------- */
const frog = $("#frog");
let croakIdx = 0;
frog.addEventListener("click", () => {
  $("#bubble").textContent = T.croaks[croakIdx++ % T.croaks.length];
  frog.classList.remove("jump", "talk");
  void frog.offsetWidth; // restart the animation
  frog.classList.add("jump", "talk");
  clearTimeout(frog._t);
  frog._t = setTimeout(() => frog.classList.remove("talk"), 1600);
});

/* ---------------- tooltip ---------------- */
const tip = $("#tooltip");
function showTip(html, ev) {
  tip.innerHTML = html;
  tip.hidden = false;
  moveTip(ev);
}
function moveTip(ev) {
  const pad = 14, r = tip.getBoundingClientRect();
  let x = ev.clientX + pad, y = ev.clientY + pad;
  if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - pad;
  if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - pad;
  tip.style.left = `${x}px`;
  tip.style.top = `${y}px`;
}
const hideTip = () => (tip.hidden = true);
function bindTip(el, html) {
  el.addEventListener("pointerenter", (e) => showTip(typeof html === "function" ? html() : html, e));
  el.addEventListener("pointermove", moveTip);
  el.addEventListener("pointerleave", hideTip);
}
const swatch = (cls) => `<i class="sw ${cls}"></i>`;

/* ---------------- helpers ---------------- */
function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}
// bar anchored at the baseline: rounded (4px) only at the data end
function barPath(x, y0, w, h, up = true) {
  if (h <= 0) return "";
  const r = Math.min(4, w / 2, h);
  if (up) {
    const y = y0 - h;
    return `M${x},${y0}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y0}Z`;
  }
  const y = y0 + h;
  return `M${x},${y0}V${y - r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y - r}V${y0}Z`;
}
function niceMax(v) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((m) => m >= v);
}
function relTime(iso) {
  if (!iso) return "";
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return T.justNow;
  if (mins < 60) return T.minutesAgo(mins);
  const h = Math.round(mins / 60);
  if (h < 24) return T.hoursAgo(h);
  return T.daysAgo(Math.round(h / 24));
}
const dayLabel = (iso, opts = { day: "numeric", month: "short" }) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale, opts).replace(".", "");

function countUp(node, to, { suffix = "", decimals = 0 } = {}) {
  const render = (v) => (node.innerHTML = `${decimals ? v.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : fmt.format(Math.round(v))}${suffix}`);
  if (reduceMotion || !to) return render(to);
  const start = performance.now(), dur = 1100;
  const step = (t) => {
    const k = Math.min(1, (t - start) / dur);
    render(to * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------------- charts ---------------- */

// 30 days: new grow up from the zero line, closed hang down from it (one axis, one baseline)
function renderDaily(data) {
  const box = $("#daily-chart");
  box.innerHTML = "";
  const W = 1000, H = 280, padL = 34, padR = 8, top = 16, bottom = 28;
  const maxNew = niceMax(Math.max(1, ...data.map((d) => d.new)));
  const maxClosed = niceMax(Math.max(1, ...data.map((d) => d.closed)));
  const plotH = H - top - bottom;
  const zeroY = top + plotH * (maxNew / (maxNew + maxClosed));
  const scale = (zeroY - top) / maxNew;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": T.dailyAria }, box);

  for (const v of [maxNew, maxNew / 2]) {
    const y = zeroY - v * scale;
    el("line", { x1: padL, x2: W - padR, y1: y, y2: y, class: "grid" }, svg);
    el("text", { x: padL - 8, y: y + 4, "text-anchor": "end", class: "axis" }, svg).textContent = fmt.format(v);
  }
  const yC = zeroY + maxClosed * scale;
  if (yC <= H - bottom + 1) {
    el("line", { x1: padL, x2: W - padR, y1: yC, y2: yC, class: "grid" }, svg);
    el("text", { x: padL - 8, y: yC + 4, "text-anchor": "end", class: "axis" }, svg).textContent = `−${fmt.format(maxClosed)}`;
  }

  const slot = (W - padL - padR) / data.length;
  const bw = Math.max(4, slot - 6);
  const peak = data.reduce((a, d) => (d.new > a.new ? d : a), data[0]);
  data.forEach((d, i) => {
    const x = padL + i * slot + (slot - bw) / 2;
    const g = el("g", { class: "col" }, svg);
    el("rect", { x: padL + i * slot, y: top, width: slot, height: plotH, class: "hit" }, g);
    const hn = d.new * scale, hc = d.closed * scale;
    // 1px surface gap on each side of the zero line keeps the two marks apart
    if (hn) el("path", { d: barPath(x, zeroY - 1, bw, hn), class: "bar-new" }, g);
    if (hc) el("path", { d: barPath(x, zeroY + 1, bw, hc, false), class: "bar-closed" }, g);
    const date = new Date(`${d.day}T12:00:00`);
    if (i % 5 === 4 || i === data.length - 1) {
      el("text", { x: x + bw / 2, y: H - 6, "text-anchor": "middle", class: "axis" }, svg).textContent = i === data.length - 1 ? T.today : dayLabel(d.day);
    }
    if (d === peak && d.new) {
      el("text", { x: x + bw / 2, y: zeroY - hn - 6, "text-anchor": "middle", class: "lbl" }, svg).textContent = fmt.format(d.new);
    }
    bindTip(g, () =>
      `<div class="tt-title">${date.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}</div>
       <div class="tt-row">${swatch("sw-new")} ${T.ttNew}: <b>${d.new}</b></div>
       <div class="tt-row">${swatch("sw-closed")} ${T.ttClosed}: <b>${d.closed}</b></div>`);
  });
  el("line", { x1: padL, x2: W - padR, y1: zeroY, y2: zeroY, class: "zero" }, svg);
  box.addEventListener("pointerenter", () => box.classList.add("dim"));
  box.addEventListener("pointerleave", () => box.classList.remove("dim"));

  const sumNew = data.reduce((a, d) => a + d.new, 0), sumClosed = data.reduce((a, d) => a + d.closed, 0);
  const net = sumNew - sumClosed;
  $("#daily-sub").innerHTML = T.dailySub(fmt.format(sumNew), fmt.format(sumClosed)) +
    (net >= 0 ? T.pondGrows(fmt.format(net)) : T.pondShrinks(fmt.format(-net)));
  $("#daily-table").innerHTML = `<table><tr><th>${T.tableDay}</th><th>${T.ttNew}</th><th>${T.ttClosed}</th></tr>${data
    .map((d) => `<tr><td>${dayLabel(d.day, { day: "numeric", month: "long", weekday: "short" })}</td><td>${d.new}</td><td>${d.closed}</td></tr>`).join("")}</table>`;
}

// weekday × hour, Cyprus time. Sequential ramp: one hue, dark (rare) → bright (often)
const RAMP = ["#142c21", "#17382a", "#1f4d34", "#2f7a4c", "#4fae5f", "#8be15b"];
function renderHeatmap(hm) {
  const box = $("#heatmap");
  box.innerHTML = "";
  const max = Math.max(1, ...hm.cells.flat());
  hm.cells.forEach((row, d) => {
    box.insertAdjacentHTML("beforeend", `<span class="day">${T.wd[d]}</span>`);
    row.forEach((v, h) => {
      const c = document.createElement("span");
      c.className = "cell";
      const idx = v === 0 ? 0 : 1 + Math.min(RAMP.length - 2, Math.floor((v / max) * (RAMP.length - 1)));
      c.style.setProperty("--c", RAMP[idx]);
      bindTip(c, `<div class="tt-title">${T.wd[d]}, ${String(h).padStart(2, "0")}:00–${String(h).padStart(2, "0")}:59</div>
        <div class="tt-row">${T.heatCell(v, hm.days)}</div>`);
      box.appendChild(c);
    });
  });
  box.insertAdjacentHTML("beforeend", `<span></span>` + Array.from({ length: 24 }, (_, h) =>
    `<span class="hour">${h % 3 === 0 ? h : ""}</span>`).join(""));

  if (!hm.total) {
    $("#heat-sub").textContent = T.heatEmpty;
    return;
  }
  const byDay = hm.cells.map((r) => r.reduce((a, b) => a + b, 0));
  const byHour = Array.from({ length: 24 }, (_, h) => hm.cells.reduce((a, r) => a + r[h], 0));
  const bestDay = byDay.indexOf(Math.max(...byDay));
  // the busiest 3-hour window
  let bestH = 0, bestSum = -1;
  for (let h = 0; h < 22; h++) {
    const s = byHour[h] + byHour[h + 1] + byHour[h + 2];
    if (s > bestSum) [bestSum, bestH] = [s, h];
  }
  const weekend = Math.round((100 * (byDay[5] + byDay[6])) / hm.total);
  $("#heat-sub").innerHTML = T.heatSub(T.wdLong[bestDay], bestH, bestH + 3, weekend);
}

function renderLifetime(lt) {
  const box = $("#life-chart");
  box.innerHTML = "";
  if (!lt || lt.sample < 5) {
    box.innerHTML = `<p class="empty">${T.lifeEmpty}</p>`;
    $("#life-sub").textContent = "";
    $("#life-insight").hidden = true;
    return;
  }
  const W = 500, H = 220, padB = 30, top = 22;
  const max = Math.max(1, ...lt.buckets.map((b) => b.count));
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": T.lifeAria }, box);
  const slot = W / lt.buckets.length, bw = slot - 14;
  lt.buckets.forEach((b, i) => {
    const label = T.buckets[i] ?? b.label;
    const x = i * slot + 7, h = ((H - padB - top) * b.count) / max;
    const g = el("g", { class: "col" }, svg);
    el("rect", { x: i * slot, y: 0, width: slot, height: H - padB, class: "hit" }, g);
    el("path", { d: barPath(x, H - padB, bw, h), class: "bar-life" }, g);
    el("text", { x: x + bw / 2, y: H - padB - h - 7, "text-anchor": "middle", class: "lbl" }, svg).textContent =
      `${Math.round((100 * b.count) / lt.sample)}%`;
    el("text", { x: x + bw / 2, y: H - 8, "text-anchor": "middle", class: "axis" }, svg).textContent = label;
    bindTip(g, `<div class="tt-title">${T.bucketTip(i, label)}</div><div class="tt-row"><b>${b.count}</b>&nbsp;${T.vacancies(b.count)}</div>`);
  });
  el("line", { x1: 0, x2: W, y1: H - padB, y2: H - padB, class: "zero" }, svg);
  box.addEventListener("pointerenter", () => box.classList.add("dim"));
  box.addEventListener("pointerleave", () => box.classList.remove("dim"));

  $("#life-sub").textContent = T.lifeSub(fmt.format(lt.sample), lt.sample < 30);
  const insight = $("#life-insight");
  insight.hidden = false;
  insight.innerHTML = T.lifeInsight(num(lt.median_days), T.days(lt.median_days), lt.closed_within_7d);
}

function renderBars(target, items, { limit = 99, valueFn = (i) => i.count, label = (i) => i.label, share = true } = {}) {
  const box = $(target);
  const list = items.slice(0, limit);
  if (!list.length) return (box.innerHTML = `<p class="empty">${T.empty}</p>`);
  const max = Math.max(...list.map(valueFn));
  box.innerHTML = list.map((i) => `
    <div class="bar-row" data-tip>
      <span class="name">${esc(label(i))}</span>
      <span class="track"><span class="fill" style="--w:${(100 * valueFn(i)) / max}%"></span></span>
      <span class="val">${fmt.format(valueFn(i))}${share && i.share != null ? `<small>${Math.round(i.share)}%</small>` : ""}</span>
    </div>`).join("");
  $$(".bar-row", box).forEach((row, idx) => {
    const i = list[idx];
    bindTip(row, `<div class="tt-title">${esc(label(i))}</div><div class="tt-row"><b>${fmt.format(valueFn(i))}</b>&nbsp;${T.vacancies(valueFn(i))}${i.share != null ? ` · ${num(i.share)}%` : ""}</div>`);
  });
}

function renderTech(tech) {
  const box = $("#tech");
  if (!tech.length) return (box.innerHTML = `<p class="empty">${T.empty}</p>`);
  const max = tech[0].share || 1;
  box.innerHTML = tech.map((t, i) => `
    <span class="chip${i < 3 ? " top" : ""}" style="--w:${(100 * t.share) / max}%">
      <b>${esc(t.name)}</b><span>${Math.round(t.share)}%</span>
    </span>`).join("");
  $$(".chip", box).forEach((c, i) => bindTip(c,
    `<div class="tt-title">${esc(tech[i].name)}</div><div class="tt-row">${T.techTip(fmt.format(tech[i].count), num(tech[i].share))}</div>
     <div class="tt-title" style="margin-top:4px">${T.inBot}: /search ${esc(tech[i].name.split(" ")[0].toLowerCase())}</div>`));
}

function renderCompanies(rows) {
  const table = $("#companies");
  const cols = ["name", "open", "new_7d", "new_30d"].map((key, i) => ({ key, label: T.cols[i] }));
  let sortKey = "open";
  const draw = () => {
    const sorted = [...rows].sort((a, b) => sortKey === "name" ? a.name.localeCompare(b.name) : b[sortKey] - a[sortKey] || b.open - a.open);
    const maxOpen = Math.max(1, ...rows.map((r) => r.open));
    table.innerHTML = `<thead><tr>${cols.map((c) =>
      `<th data-key="${c.key}" ${c.key === sortKey ? 'aria-sort="descending"' : ""} tabindex="0">${c.label}</th>`).join("")}</tr></thead>
      <tbody>${sorted.map((r) => `<tr>
        <td><span class="cname">${esc(r.name)}</span>${r.domain ? `<span class="cdomain">${esc(r.domain)}</span>` : ""}</td>
        <td><span class="minibar" style="width:${Math.max(2, (48 * r.open) / maxOpen)}px"></span>${fmt.format(r.open)}</td>
        <td class="${r.new_7d ? "plus" : "zero-val"}">${r.new_7d ? `+${r.new_7d}` : "—"}</td>
        <td class="${r.new_30d ? "plus" : "zero-val"}">${r.new_30d ? `+${r.new_30d}` : "—"}</td>
      </tr>`).join("")}</tbody>`;
    $$("th", table).forEach((th) => {
      const pick = () => { sortKey = th.dataset.key; draw(); };
      th.addEventListener("click", pick);
      th.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick()));
    });
  };
  if (!rows.length) return (table.outerHTML = `<p class="empty">${T.empty}</p>`);
  draw();
}

function renderLatest(rows) {
  const box = $("#latest");
  if (!rows.length) return (box.innerHTML = `<li class="empty">${T.latestEmpty}</li>`);
  box.innerHTML = rows.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener nofollow">
    <span class="lt-title">${esc(r.title)}</span>
    <span class="lt-meta">${esc(r.company)}${r.location ? ` · ${esc(r.location)}` : ""}${T.modes[r.work_mode] && !/remote/i.test(r.location || "") ? ` · ${T.modes[r.work_mode]}` : ""}</span>
    <time class="lt-time" datetime="${esc(r.first_seen_at)}">${relTime(r.first_seen_at)}</time>
  </a></li>`).join("");
}

function renderHeroBits(s) {
  const t = s.totals;
  $$(".js-companies").forEach((n) => (n.textContent = `${fmt.format(t.companies)}`));
  $$(".js-interval").forEach((n) => (n.textContent = s.scan_interval_minutes));
  if (s.last_scan_at) $("#hero-status").textContent = T.heroStatus(relTime(s.last_scan_at), fmt.format(t.open));
  if (s.latest.length) {
    const top3 = s.latest.slice(0, 3);
    $("#notif-body").innerHTML = `<b>${T.notifTitle(top3.length)}</b>` + top3.map((r) =>
      `<span>${esc(r.title)} · ${esc(r.company)}</span>`).join("");
  }
}

function renderKpis(s) {
  const t = s.totals, lt = s.lifetime;
  countUp($('[data-kpi="open"]'), t.open);
  $('[data-note="open"]').textContent = T.kpiOpenNote(t.companies_hiring, t.companies);
  countUp($('[data-kpi="new_7d"]'), t.new_7d);
  $('[data-note="new_7d"]').textContent = t.new_today ? T.kpiNewToday(t.new_today) : T.kpiPerDay(Math.round(t.new_7d / 7));
  if (lt && lt.sample >= 5) {
    countUp($('[data-kpi="lifetime"]'), lt.median_days, { decimals: lt.median_days < 10 ? 1 : 0, suffix: `<small>${T.days(lt.median_days)}</small>` });
    $('[data-note="lifetime"]').textContent = T.kpiLifeNote(Math.round(lt.closed_within_7d));
  } else {
    $('[data-kpi="lifetime"]').textContent = "…";
    $('[data-note="lifetime"]').textContent = T.kpiLifeWait;
  }
  countUp($('[data-kpi="remote"]'), t.remote_share, { suffix: "<small>%</small>" });
  $('[data-note="remote"]').textContent = T.kpiRemoteNote;
}

function renderStats(s) {
  renderKpis(s);
  renderDaily(s.daily);
  renderHeatmap(s.heatmap);
  renderLifetime(s.lifetime);
  // "other" is not a field: keep it out of the ranking and mention it under the chart
  const other = s.roles.find((r) => r.key === "other");
  renderBars("#roles", s.roles.filter((r) => r.key !== "other"), { limit: 10, label: labelOf("roles") });
  const foot = $("#roles-other");
  foot.hidden = !other;
  if (other) foot.textContent = T.rolesOther(fmt.format(other.count), Math.round(other.share));
  renderTech(s.tech);
  renderBars("#seniority", s.seniority, { label: labelOf("seniority") });
  renderBars("#modes", s.work_modes, { label: labelOf("modes") });
  renderBars("#cities", s.cities, { label: labelOf("cities") });
  renderCompanies(s.companies);
  renderLatest(s.latest);

  const updated = new Date(s.generated_at).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  $("#pulse-sub").innerHTML = `${s.demo ? `<span class="demo-badge">${T.demo}</span>` : ""}${T.pulseSub(updated)}`;
  $("#footer-updated").textContent = s.last_scan_at ? T.lastScan(relTime(s.last_scan_at)) : "";
}

/* ---------------- load ---------------- */
const demo = new URLSearchParams(location.search).has("demo");
const pulseVisible = new Promise((resolve) => {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); resolve(); }
  }, { rootMargin: "100px" });
  io.observe($("#pulse"));
});

async function load() {
  const stats = $("#stats");
  stats.dataset.state = "loading";
  $("#stats-error").hidden = true;
  let data;
  try {
    const res = await fetch(demo ? cfg.demoStatsUrl : cfg.statsUrl, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (err) {
    console.warn("kvak: stats unavailable", err);
    stats.dataset.state = "error";
    $("#stats-error").hidden = false;
    $("#pulse-sub").innerHTML = T.statsDown;
    return;
  }
  renderHeroBits(data);            // the hero is visible right away
  await pulseVisible;              // charts and counters animate when the section scrolls into view
  stats.dataset.state = "ready";
  renderStats(data);
}
$("#retry").addEventListener("click", load);
load();
