// Bargain Beacon — rendering, filters, shortlist and budget tools.
// All deal data lives in deals.js; this file only presents it.

import { DEALS, TRAPS, COUPONS, CHECKED, CHECKED_SHORT } from "./deals.js";

const $ = (sel) => document.querySelector(sel);
const grid = $("#grid");
const countLine = $("#count-line");

const state = {
  q: "",
  cat: "All",
  store: "All",
  minDisc: 0,
  sort: "saving",
  view: "cards",
  budget: "",
};

let shortlist = new Set();
try {
  shortlist = new Set(JSON.parse(localStorage.getItem("bb-shortlist") || "[]"));
} catch {
  shortlist = new Set();
}
function saveShortlist() {
  try { localStorage.setItem("bb-shortlist", JSON.stringify([...shortlist])); } catch { /* private mode */ }
}

export function money(n) {
  return "$" + (Number.isInteger(n) ? n.toLocaleString("en-US") : n.toFixed(2));
}
export function pct(d) {
  return Math.round(((d.list - d.sale) / d.list) * 100);
}
export function saving(d) {
  return Math.round((d.list - d.sale) * 100) / 100;
}

function verdictClass(v) {
  return { "NEW LOW": "v-new", STRONG: "v-strong", GOOD: "v-good", ROUTINE: "v-routine", INFLATED: "v-bad" }[v] || "v-good";
}

function historyBar(d) {
  const top = d.list;
  const todayPct = Math.max(2, Math.round((d.sale / top) * 100));
  const low = d.low90;
  const lowPct = low ? Math.max(2, Math.round((low / top) * 100)) : null;
  const lowMark = low
    ? `<span class="hist-low" style="left:${lowPct}%"><i></i>90-day low ${money(low)}</span>`
    : `<span class="hist-low none">90-day low: not tracked</span>`;
  return `<div class="hist" role="img" aria-label="Price history: list ${money(d.list)}, today ${money(d.sale)}${low ? `, 90-day low ${money(low)}` : ""}">
    <div class="hist-track"><div class="hist-fill" style="width:${todayPct}%"></div>
    ${lowPct !== null ? `<span class="hist-tick" style="left:${lowPct}%"></span>` : ""}</div>
    <div class="hist-labels"><span>List ${money(d.list)}</span>${lowMark}<span class="hist-today">Today ${money(d.sale)}</span></div>
  </div>`;
}

function cardHTML(d) {
  const p = pct(d);
  const starred = shortlist.has(d.id);
  return `<article class="card ${state.view === "list" ? "row" : ""}" data-id="${d.id}">
    <div class="card-top">
      <span class="store-chip">${d.store}</span>
      <span class="cat-chip">${d.cat}</span>
      <button class="star ${starred ? "on" : ""}" data-star="${d.id}" aria-label="Save to shortlist" title="Save to shortlist">${starred ? "★ Saved" : "☆ Save"}</button>
    </div>
    <h3>${d.name}</h3>
    <p class="brand">${d.brand}</p>
    <div class="prices"><span class="sale">${money(d.sale)}</span>
      <span class="list">${money(d.list)}</span>
      <span class="off">−${p}%</span></div>
    <p class="save-line">You save ${money(saving(d))} vs list</p>
    <span class="verdict ${verdictClass(d.verdict)}">${d.verdict}${d.atl ? " · ALL-TIME LOW" : ""}</span>
    ${historyBar(d)}
    ${d.note ? `<p class="note">${d.note}</p>` : ""}
    <p class="meta">Checked ${CHECKED_SHORT} · Source: ${d.src}</p>
    <a class="buy" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} ↗</a>
  </article>`;
}

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let out = DEALS.filter((d) => {
    if (state.cat !== "All" && d.cat !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (pct(d) < state.minDisc) return false;
    if (q && !(d.name + " " + d.brand + " " + d.store).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    saving: (a, b) => saving(b) - saving(a),
    pct: (a, b) => pct(b) - pct(a),
    price: (a, b) => a.sale - b.sale,
    name: (a, b) => a.name.localeCompare(b.name),
  }[state.sort];
  out.sort(by);
  return out;
}

function renderGrid() {
  const out = applyFilters();
  grid.className = state.view === "list" ? "grid list" : "grid";
  grid.innerHTML = out.length
    ? out.map(cardHTML).join("")
    : `<p class="empty">No deals match those filters. Clear the search or lower the discount filter.</p>`;
  countLine.textContent = `Showing ${out.length} of ${DEALS.length} deals · ${DEALS.filter((d) => d.atl).length} all-time lows · prices checked ${CHECKED}`;
}

function renderStats() {
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const totalSaved = DEALS.reduce((s, d) => s + saving(d), 0);
  $("#stat-deals").textContent = DEALS.length;
  $("#stat-stores").textContent = stores;
  $("#stat-lows").textContent = DEALS.filter((d) => d.atl).length;
  $("#stat-saved").textContent = money(Math.round(totalSaved));
}

function renderTopPicks() {
  const picks = ["hisense98-bb", "lgc6-bb", "mba-amz"].map((id) => DEALS.find((d) => d.id === id));
  $("#top-picks").innerHTML = picks.map(cardHTML).join("");
}

function renderCompare() {
  const groups = {};
  for (const d of DEALS) if (d.group) (groups[d.group] ||= []).push(d);
  const rows = Object.values(groups).map((rows) => {
    const best = Math.min(...rows.map((r) => r.sale));
    const cells = rows.map((r) =>
      `<td class="${r.sale === best ? "best" : ""}">${money(r.sale)}<br><small>${r.store}${r.sale === best ? " ★ lowest" : ""}</small></td>`).join("");
    return `<tr><th scope="row">${rows[0].name}<br><small>List ${money(rows[0].list)}</small></th>${cells}</tr>`;
  });
  const maxCols = Math.max(...Object.values(groups).map((g) => g.length));
  const head = `<tr><th scope="col">Product</th>${Array.from({ length: maxCols }, (_, i) => `<th scope="col">Offer ${i + 1}</th>`).join("")}</tr>`;
  $("#compare-table").innerHTML = head + rows.join("");
  $("#compare-count").textContent = `${Object.keys(groups).length} products compared across stores · ${Object.values(groups).reduce((s, g) => s + g.length, 0)} store prices`;
}

function renderTraps() {
  $("#trap-count").textContent = `${TRAPS.length} traps flagged · 2 inflated anchors · 2 routine sales · 1 stale price · 1 false-urgency play`;
  $("#traps").innerHTML = TRAPS.map((t) =>
    `<article class="trap"><span class="trap-kind">${t.kind}</span><h3>${t.title}</h3><p>${t.detail}</p><p class="meta">Evidence: ${t.evidence}</p></article>`).join("");
}

function renderCoupons() {
  $("#coupons").innerHTML = COUPONS.map((c) =>
    `<li><strong>${c.store}</strong> — ${c.deal}${c.code !== "—" ? ` · code <code>${c.code}</code>` : ""} <span class="meta">ends ${c.ends}</span></li>`).join("");
}

function renderShortlist() {
  const items = DEALS.filter((d) => shortlist.has(d.id));
  const total = items.reduce((s, d) => s + d.sale, 0);
  const saved = items.reduce((s, d) => s + saving(d), 0);
  $("#short-count").textContent = items.length;
  $("#short-total").textContent = money(Math.round(total * 100) / 100);
  $("#short-saved").textContent = money(Math.round(saved * 100) / 100);
  $("#short-list").innerHTML = items.length
    ? items.map((d) => `<li><span>${d.name} <small>· ${d.store}</small></span><strong>${money(d.sale)}</strong>
        <button data-unstar="${d.id}" aria-label="Remove ${d.name}">✕</button></li>`).join("")
    : `<li class="empty">Nothing saved yet — tap ☆ Save on any deal card.</li>`;
  updateBudget();
}

function updateBudget() {
  const b = parseFloat(state.budget);
  const box = $("#budget-result");
  if (!b || b <= 0) { box.textContent = "Enter a budget to see what fits."; return; }
  const under = DEALS.filter((d) => d.sale <= b).length;
  const items = DEALS.filter((d) => shortlist.has(d.id));
  const total = items.reduce((s, d) => s + d.sale, 0);
  const left = b - total;
  box.innerHTML = items.length
    ? `Shortlist total ${money(Math.round(total * 100) / 100)} — ${left >= 0 ? `${money(Math.round(left * 100) / 100)} left of your ${money(b)} budget` : `${money(Math.round(-left * 100) / 100)} OVER your ${money(b)} budget`}. ${under} deals site-wide cost ${money(b)} or less.`
    : `${under} of ${DEALS.length} deals cost ${money(b)} or less. Save deals above to compare them against your budget.`;
}

function fillSelects() {
  const cats = ["All", ...new Set(DEALS.map((d) => d.cat))];
  const stores = ["All", ...new Set(DEALS.map((d) => d.store))];
  $("#f-cat").innerHTML = cats.map((c) => `<option>${c}</option>`).join("");
  $("#f-store").innerHTML = stores.map((s) => `<option>${s}</option>`).join("");
}

function syncUrl() {
  try {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.cat !== "All") p.set("cat", state.cat);
    if (state.store !== "All") p.set("store", state.store);
    if (state.minDisc) p.set("off", String(state.minDisc));
    if (state.sort !== "saving") p.set("sort", state.sort);
    if (state.view !== "cards") p.set("view", state.view);
    if (state.budget) p.set("budget", state.budget);
    history.replaceState(null, "", p.toString() ? `?${p}` : location.pathname + location.hash);
  } catch { /* file:// or sandboxed host: URL sharing is optional */ }
}

function readUrl() {
  const p = new URLSearchParams(location.search);
  state.q = p.get("q") || "";
  state.cat = p.get("cat") || "All";
  state.store = p.get("store") || "All";
  state.minDisc = Number(p.get("off") || 0);
  state.sort = p.get("sort") || "saving";
  state.view = p.get("view") || "cards";
  state.budget = p.get("budget") || "";
  $("#f-search").value = state.q;
  $("#f-cat").value = state.cat;
  $("#f-store").value = state.store;
  $("#f-off").value = String(state.minDisc);
  $("#f-sort").value = state.sort;
  $("#f-budget").value = state.budget;
  document.querySelectorAll("[data-view]").forEach((b) =>
    b.classList.toggle("on", b.dataset.view === state.view));
}

function bind() {
  $("#f-search").addEventListener("input", (e) => { state.q = e.target.value; renderGrid(); syncUrl(); });
  $("#f-cat").addEventListener("change", (e) => { state.cat = e.target.value; renderGrid(); syncUrl(); });
  $("#f-store").addEventListener("change", (e) => { state.store = e.target.value; renderGrid(); syncUrl(); });
  $("#f-off").addEventListener("change", (e) => { state.minDisc = Number(e.target.value); renderGrid(); syncUrl(); });
  $("#f-sort").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); syncUrl(); });
  document.querySelectorAll("[data-view]").forEach((b) =>
    b.addEventListener("click", () => {
      state.view = b.dataset.view;
      document.querySelectorAll("[data-view]").forEach((x) => x.classList.toggle("on", x === b));
      renderGrid(); renderTopPicks(); syncUrl();
    }));
  $("#f-budget").addEventListener("input", (e) => { state.budget = e.target.value; updateBudget(); syncUrl(); });
  document.addEventListener("click", (e) => {
    const star = e.target.closest("[data-star]");
    if (star) {
      const id = star.dataset.star;
      if (shortlist.has(id)) shortlist.delete(id); else shortlist.add(id);
      saveShortlist(); renderGrid(); renderTopPicks(); renderShortlist();
      return;
    }
    const un = e.target.closest("[data-unstar]");
    if (un) {
      shortlist.delete(un.dataset.unstar);
      saveShortlist(); renderGrid(); renderTopPicks(); renderShortlist();
    }
  });
}

fillSelects();
readUrl();
renderStats();
renderTopPicks();
renderCompare();
renderTraps();
renderCoupons();
renderShortlist();
renderGrid();
bind();
// Sections are filled by script, so an anchor in the URL only lands correctly
// once the content exists: scroll to it after the first render.
if (location.hash) {
  const target = document.querySelector(location.hash);
  if (target) target.scrollIntoView();
}
