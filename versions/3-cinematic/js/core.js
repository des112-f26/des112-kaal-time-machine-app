/* =====================================================================
   KAAL · core — state, routing, navigation, sheets, search, saved
   ===================================================================== */
window.KAAL = window.KAAL || {};
KAAL.app = (() => {
  const K = KAAL, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $("#app");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fy = y => { const a = Math.abs(Math.round(y)); return (a >= 10000 ? a.toLocaleString("en") : a) + (y < 0 ? " BCE" : " CE"); };
  const W = id => K.WORLDS.find(w => w.id === id);
  const ev = e => e ? `<button class="ev ev-${e}" data-ev="${e}" type="button" aria-label="Evidence: ${K.EV[e]}. ${K.EVX[e]}">${K.EV[e]}</button>` : "";
  const I = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    mark: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>', right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>', list: '<svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    cmp: '<svg viewBox="0 0 24 24"><path d="M12 3v18M4 7h6M4 12h6M4 17h6M14 7h6M14 12h6M14 17h6"/></svg>', menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>', clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    cam: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>', target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/></svg>'
  };

  /* ---------- persistence (one viewer’s conveniences only) ---------- */
  const S = {
    get(k, d) { try { const v = localStorage.getItem("kaal8." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("kaal8." + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem("kaal8." + k); } catch (e) {} }
  };
  const st = { saved: S.get("saved", []), recent: S.get("recent", []), prog: S.get("prog", {}), prefs: Object.assign({ rm: null, fs: 1 }, S.get("prefs", {})), last: S.get("last", null), pending: {} };
  const isSaved = key => st.saved.some(s => s.key === key);
  function toggleSave(item, btn) {
    const i = st.saved.findIndex(s => s.key === item.key);
    if (i >= 0) { st.saved.splice(i, 1); toast("Removed from Saved"); } else { st.saved.unshift(Object.assign({ at: Date.now() }, item)); toast("Saved"); }
    S.set("saved", st.saved); haptic();
    $$(`[data-save="${CSS.escape(item.key)}"]`).forEach(b => { b.classList.toggle("on", isSaved(item.key)); b.setAttribute("aria-pressed", isSaved(item.key)); });
  }
  const saveBtn = item => `<button class="ib${isSaved(item.key) ? " on" : ""}" data-save="${esc(item.key)}" data-item='${esc(JSON.stringify(item))}' aria-pressed="${isSaved(item.key)}" aria-label="Save ${esc(item.title)}">${I.mark}</button>`;
  function addRecent(r) { st.recent = [Object.assign({ at: Date.now() }, r)].concat(st.recent.filter(x => x.route !== r.route)).slice(0, 24); S.set("recent", st.recent); st.last = r; S.set("last", r); }
  function markProgress(id, ch) { const p = st.prog[id] || []; if (!p.includes(ch)) { p.push(ch); st.prog[id] = p; S.set("prog", st.prog); } }
  const rm = () => st.prefs.rm == null ? matchMedia("(prefers-reduced-motion: reduce)").matches : st.prefs.rm;
  function applyPrefs() { app.classList.toggle("rm", rm()); document.documentElement.style.setProperty("--fs", st.prefs.fs); if (K.universe) K.universe.reduce = rm(); }
  function haptic(ms = 8) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

  /* ---------- all events, merged: parallel histories + each world’s story ---------- */
  let _ev = null;
  function allEvents() {
    if (_ev) return _ev;
    const short = x => { let t = x.replace(/\.$/, ""); if (t.length <= 64) return t; const m = t.split(/[;:—]|, (?=[a-z])/)[0]; return m.length <= 64 ? m : t.slice(0, 60).replace(/\s\S*$/, "") + "…"; };
    _ev = K.EVENTS.map((e, i) => ({ id: "e" + i, y: e[0], label: (e[4] === "est" || e[4] === "con" ? "c. " : "") + fy(e[0]), t: short(e[3]), x: e[3], ev: e[4], c: e[5], rc: e[1], lat: e[6], lon: e[7], place: e[2], w: null }));
    K.WORLDS.forEach(w => w.story.forEach((s, i) => _ev.push({ id: w.id + "-" + i, y: s[0], label: s[1], t: s[2], x: s[3], ev: s[4], c: s[5], rc: w.rc, lat: w.lat, lon: w.lon, place: w.name, w: w.id })));
    _ev.sort((a, b) => a.y - b.y); return _ev;
  }

  /* ---------- routing ---------- */
  const V = {}; let cur = null, curName = "", depth = 0;
  const PARENT = { world: "worlds", ideas: "time", calendars: "time", instruments: "time", saved: "universe", sources: "universe" };
  const NAVOF = { universe: "universe", worlds: "worlds", world: "worlds", timeline: "timeline", atlas: "atlas", time: "time", ideas: "time", calendars: "time", instruments: "time", saved: "universe", sources: "universe" };
  function register(name, o) { o.name = name; o.el = $("#v-" + name); V[name] = o; }
  const parse = h => { const parts = (h || "universe").split("-"); const name = V[parts[0]] ? parts[0] : "universe"; return { name, params: parts.slice(1) }; };
  function go(route) { closeSheet(); closeSearch(); if (location.hash.slice(1) === route) show(); else { depth++; location.hash = route; } }
  function back() { if (depth > 0) { depth--; history.back(); } else go(PARENT[curName] || "universe"); }
  function show() {
    const { name, params } = parse(decodeURIComponent(location.hash.slice(1)));
    const v = V[name]; if (!v) return;
    if (!v.ready) { v.init(); v.ready = true; }
    const prev = cur, prevName = curName;
    if (prev && prev !== v) { prev.leave && prev.leave(); prev.el.classList.remove("on", "enter"); if (!rm()) { prev.el.classList.add("leave"); setTimeout(() => prev.el.classList.remove("leave"), 460); } }
    if (prev !== v) { v.el.classList.add("on"); if (!rm()) { v.el.classList.remove("enter"); void v.el.offsetWidth; v.el.classList.add("enter"); setTimeout(() => v.el.classList.remove("enter"), 760); } }
    cur = v; curName = name;
    v.enter && v.enter(params, prevName);
    $$("#nav button").forEach(b => b.setAttribute("aria-current", b.dataset.go === NAVOF[name] ? "page" : "false"));
    if (name !== "universe") $("#nav").classList.remove("hide");
  }

  /* ---------- sheet ---------- */
  let sheetClose = null, lastFocus = null;
  function openSheet(title, html, mount, onClose) {
    lastFocus = document.activeElement; $("#sheetT").textContent = title; const b = $("#sheetB"); b.innerHTML = html; b.scrollTop = 0;
    $("#sheet").classList.add("on"); $("#scrim").classList.add("on"); sheetClose = onClose || null; if (mount) mount(b);
    setTimeout(() => $("#sheetX").focus({ preventScroll: true }), 50);
  }
  function closeSheet() { if (!$("#sheet").classList.contains("on")) return; $("#sheet").classList.remove("on"); $("#scrim").classList.remove("on"); if (sheetClose) sheetClose(); sheetClose = null; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }

  let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 1800); }

  /* evidence popover */
  function evPop(btn) {
    $$(".pop").forEach(p => p.remove());
    const e = btn.dataset.ev, p = document.createElement("div"), a = app.getBoundingClientRect(), b = btn.getBoundingClientRect(), sc = a.width / app.offsetWidth;
    p.className = "pop"; p.style.setProperty("--c", `var(--e-${e})`); p.innerHTML = `<b>${K.EV[e]}</b>${K.EVX[e]}`; app.appendChild(p);
    const x = Math.max(10, Math.min(app.offsetWidth - p.offsetWidth - 10, (b.left - a.left) / sc - 10)), y = (b.top - a.top) / sc;
    p.style.left = x + "px"; p.style.top = (y > 140 ? y - p.offsetHeight - 8 : y + b.height / sc + 8) + "px";
    setTimeout(() => document.addEventListener("pointerdown", function h(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener("pointerdown", h, true); } }, true), 0);
  }

  /* ---------- an event, told as a story ---------- */
  function openEvent(e) {
    const w = e.w ? W(e.w) : null, near = allEvents().filter(o => o.id !== e.id && Math.abs(o.y - e.y) <= Math.max(25, Math.abs(2000 - e.y) * .03)).slice(0, 6);
    const key = "ev:" + e.id;
    openSheet(e.label, `
      <div class="story-d">${esc(e.label)}</div>
      <h3 class="story-h">${esc(e.t)}</h3>
      ${e.x.replace(/\.$/, "") !== e.t ? `<p class="story-p">${esc(e.x)}</p>` : ""}
      <div class="story-meta">${ev(e.ev)}<span>${esc(e.place || "")}${e.rc && K.REGION[e.rc] ? " · " + K.REGION[e.rc] : ""}</span>${e.c ? `<span>${K.CATS[e.c]}</span>` : ""}</div>
      <div class="actions" style="margin:18px 0 0">${w ? `<button class="btn gold sm" data-go="world-${w.id}-${e.y > w.y ? 8 : 1}">Enter ${esc(w.title)} ${I.right}</button>` : ""}${e.lat != null ? `<button class="btn sm" data-act="atlasAt" data-y="${e.y}" data-lat="${e.lat}" data-lon="${e.lon}">${I.globe} On the atlas</button>` : ""}${saveBtn({ key, title: e.t, sub: e.label, kind: "Event", ev: e.id })}</div>
      ${near.length ? `<div class="s-grp" style="margin-top:26px">At about the same time</div><div class="list-b">${near.map(o => `<button data-evid="${o.id}"><span class="y">${esc(o.label)}</span><span class="grow"><b>${esc(o.t)}</b><span>${esc(o.place || "")}</span></span>${I.right}</button>`).join("")}</div>` : ""}`);
  }
  const evById = id => allEvents().find(e => e.id === id);

  /* ---------- compare two worlds ---------- */
  function openCompare(a, b) {
    const ws = K.WORLDS.filter(w => !w.now), A = a || "rome", B = b || "changan";
    const opts = s => ws.map(w => `<option value="${w.id}"${w.id === s ? " selected" : ""}>${esc(w.title)} · ${esc(w.label)}</option>`).join("");
    const rowsOf = w => [["Span", w.spanL, w.spanEv], ["Region", K.REGION[w.rc], null], ...w.time.rows, ...w.life.filter(l => ["Food", "Homes", "Belief"].includes(l[0]))];
    const render = (x, y) => { const X = W(x), Y = W(y), rx = rowsOf(X), ry = rowsOf(Y); return `<div class="ut"><table><thead><tr><th style="width:24%"></th><th>${esc(X.title)}</th><th>${esc(Y.title)}</th></tr></thead><tbody>${rx.map((r, i) => `<tr><td style="font:500 .58rem/1.4 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink3)">${esc(r[0])}</td><td>${esc(r[1])}${r[2] ? "<br>" + ev(r[2]) : ""}</td><td>${esc((ry[i] || [])[1] || "")}${ry[i] && ry[i][2] ? "<br>" + ev(ry[i][2]) : ""}</td></tr>`).join("")}</tbody></table></div><div class="cmp" style="margin:16px 0 0"><div class="k">${esc(X.title)} on comparison</div><p>${esc(X.time.think)}</p></div>`; };
    openSheet("Compare worlds", `<p class="sub">Two worlds, side by side: how each counted its days, and how its people lived.</p><div class="actions" style="margin:14px 0 0"><select class="sel" id="cA" aria-label="First world">${opts(A)}</select><select class="sel" id="cB" aria-label="Second world">${opts(B)}</select></div><div id="cOut" style="margin-top:6px">${render(A, B)}</div>`, b2 => {
      const up = () => { $("#cOut", b2).innerHTML = render($("#cA", b2).value, $("#cB", b2).value); }; $("#cA", b2).onchange = up; $("#cB", b2).onchange = up;
    });
  }

  /* ---------- search ---------- */
  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’ʼʿʾ‘]/g, "'").toLowerCase();
  let IDX = null;
  function buildIndex() {
    IDX = [];
    const add = (g, t, s, r, k = "") => IDX.push({ g, t, s, r, n: norm(t), k: norm(s + " " + k) });
    K.WORLDS.forEach(w => {
      add("Worlds", w.title, `${w.spanL} · ${w.name}`, "world-" + w.id, `${w.civ} ${w.place} ${w.modern} ${w.period} ${w.name} ${K.REGION[w.rc]}`);
      w.people.forEach(p => p[0] !== "No names survive" && add("People", p[0], `${p[1]} · ${w.title}`, "world-" + w.id + "-3", p[3]));
      w.art.forEach(a => add("Objects", a.n, `${a.d} · ${w.title}`, "world-" + w.id + "-7", `${a.m} ${a.c} ${a.fn}`));
      w.sites.forEach(s => add("Places", s[0], `${w.title}`, "world-" + w.id + "-2", s[3]));
      w.dyk.forEach(d => add("Did you know", d[0], w.title, "world-" + w.id + "-6", d[1]));
    });
    allEvents().forEach(e => add("Events", e.t, `${e.label} · ${e.place || ""}`, "ev:" + e.id, e.x));
    K.PHILO.forEach(p => add("Ideas", p.big, p.who, "ideas-" + p.id, p.x));
    K.TRAD.forEach(p => add("Ideas", p.t, p.sub, "ideas-" + p.id, p.x));
    K.CALS.forEach(c => add("Calendars", c.name, c.type.join(" · "), "calendars-" + c.id, c.struct + " " + c.fest));
    K.INSTR.forEach(c => add("Instruments", c.n, c.sub, "instruments-" + c.id, c.mech));
    K.SCALES.forEach(c => add("Units of time", c.n, c.gloss, "time-" + c.id, c.src));
    K.INDIA.cal.forEach(c => add("Indian calendars", c[0], "Indian timekeeping", "time-cal", c[1]));
    [["Pañcāṅga", "Today’s tithi, nakṣatra, yoga and karaṇa", "time-panc", "panchanga panchang tithi nakshatra"], ["Yugas", "The four ages", "time-yuga", "yuga kali satya treta dvapara mahayuga"], ["Cyclical and linear time", "Two shapes of time", "time-forms", "cycle line spiral"]].forEach(([t, s, r, k]) => add("Nature of Time", t, s, r, k));
  }
  function openSearch(q = "") { if (!IDX) buildIndex(); $("#search").classList.add("on"); const i = $("#sIn"); i.value = q; renderSearch(q); setTimeout(() => i.focus(), 60); }
  function closeSearch() { $("#search").classList.remove("on"); }
  function renderSearch(q) {
    const box = $("#sRes"), terms = norm(q).trim().split(/\s+/).filter(Boolean);
    if (!terms.length) { box.innerHTML = `<div class="s-grp">Try</div><div class="s-sug">${["Kali Yuga", "Rome", "astrolabe", "tithi", "Su Song", "calendar reform", "Maya", "water clock", "Augustine", "Timbuktu"].map(s => `<button class="chip" data-q="${s}">${s}</button>`).join("")}</div>${st.recent.length ? `<div class="s-grp">Recently explored</div><div class="list-b">${st.recent.slice(0, 6).map(r => `<button data-go="${esc(r.route)}"><span class="grow"><b>${esc(r.title)}</b><span>${esc(r.sub || "")}</span></span>${I.right}</button>`).join("")}</div>` : ""}`; return; }
    const hits = IDX.map(e => { let s = 0; for (const t of terms) { if (e.n.startsWith(t)) s += 6; else if (e.n.includes(t)) s += 4; else if (e.k.includes(t)) s += 1; else return null; if (new RegExp("(^|[^a-z])" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z])").test(e.n)) s += 3; } if (e.g === "Worlds") s += 1; return [s, e]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 60);
    if (!hits.length) { box.innerHTML = `<div class="s-empty">Nothing found for “${esc(q)}”.<br>Try a place, a person, a calendar or an idea.</div>`; return; }
    const groups = {}; hits.forEach(([, e]) => (groups[e.g] = groups[e.g] || []).push(e));
    const hl = t => { let s = esc(t); terms.forEach(x => { const i = norm(t).indexOf(x); if (i >= 0) { const raw = t.substr(i, x.length); s = s.replace(esc(raw), `<mark>${esc(raw)}</mark>`); } }); return s; };
    box.innerHTML = Object.entries(groups).map(([g, list]) => `<div class="s-grp">${g}</div><div class="list-b">${list.slice(0, 8).map(e => `<button data-r="${esc(e.r)}"><span class="grow"><b>${hl(e.t)}</b><span>${esc(e.s)}</span></span>${I.right}</button>`).join("")}</div>`).join("");
  }
  function openResult(r) { closeSearch(); if (r.startsWith("ev:")) { const e = evById(r.slice(3)); if (e) openEvent(e); } else go(r); }

  /* ---------- settings ---------- */
  function openSettings() {
    const sysRm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    openSheet("Settings", `
      <div class="setrow"><div><b>Reduce motion</b><span>${st.prefs.rm == null ? `Following your device (${sysRm ? "on" : "off"})` : "Set in KAAL"}</span></div><button class="sw" role="switch" id="swRm" aria-checked="${rm()}" aria-label="Reduce motion"></button></div>
      <div class="setrow"><div><b>Text size</b><span>For long reading</span></div><div class="seg" role="group" aria-label="Text size">${[[.94, "A−"], [1, "A"], [1.1, "A+"]].map(([v, l]) => `<button data-fs="${v}" aria-pressed="${st.prefs.fs === v}">${l}</button>`).join("")}</div></div>
      <div class="setrow"><div><b>Opening sequence</b><span>Watch the universe begin again</span></div><button class="btn sm" data-act="replay">Replay</button></div>
      <div class="setrow"><div><b>Evidence labels</b><span>How KAAL marks what we know</span></div><button class="btn sm" data-act="legend">Open</button></div>
      <div class="setrow"><div><b>Sources</b><span>Every reference, by world</span></div><button class="btn sm" data-go="sources">Open</button></div>
      <p class="small" style="margin-top:18px">Saved items, reading progress and settings stay in this browser only. Environments are drawn in code and are interpretive; each world’s caption says what is known and what is conjecture.</p>`, b => {
      $("#swRm", b).onclick = e => { st.prefs.rm = !rm(); S.set("prefs", st.prefs); applyPrefs(); e.currentTarget.setAttribute("aria-checked", rm()); };
      $$("[data-fs]", b).forEach(x => x.onclick = () => { st.prefs.fs = +x.dataset.fs; S.set("prefs", st.prefs); applyPrefs(); $$("[data-fs]", b).forEach(y => y.setAttribute("aria-pressed", y === x)); });
    });
  }
  const legendHTML = () => `<div class="legend">${Object.keys(K.EV).map(k => `<div>${ev(k)}<span>${K.EVX[k]}</span></div>`).join("")}</div>`;

  /* ---------- saved ---------- */
  register("saved", {
    init() { this.el.innerHTML = `<div class="bar"><button class="ib" data-act="back" aria-label="Back">${I.back}</button><span class="bt">Saved</span><span style="width:42px"></span></div><div class="scroll"><header class="head"><div class="eyebrow">Your journey</div><h1 class="t-xl">Saved &amp; recent</h1><p class="sub">Discoveries you kept, places you visited and how far you have read.</p></header><div class="tabs" role="tablist" id="svTabs"><button role="tab" data-t="saved" aria-selected="true">Saved</button><button role="tab" data-t="recent" aria-selected="false">Recent</button><button role="tab" data-t="progress" aria-selected="false">Progress</button></div><div class="sec" id="svOut" style="margin-top:14px"></div></div>`; this.tab = "saved"; $$("#svTabs button", this.el).forEach(b => b.onclick = () => { this.tab = b.dataset.t; $$("#svTabs button", this.el).forEach(x => x.setAttribute("aria-selected", x === b)); this.render(); }); },
    enter() { this.render(); },
    render() {
      const o = $("#svOut", this.el), empty = (t) => `<div class="empty"><svg viewBox="0 0 48 48"><path d="M14 8h20v32l-10-7-10 7z"/></svg>${t}</div>`;
      if (this.tab === "saved") o.innerHTML = st.saved.length ? `<div class="list-b">${st.saved.map(s => `<div><span class="grow"><button data-open="${esc(s.key)}" style="text-align:left;width:100%"><b>${esc(s.title)}</b><span>${esc(s.kind || "")}${s.sub ? " · " + esc(s.sub) : ""}</span></button></span><button class="ib" data-unsave="${esc(s.key)}" aria-label="Remove ${esc(s.title)}">${I.close}</button></div>`).join("")}</div>` : empty("Nothing saved yet. Tap the bookmark on any world, chapter, event, idea or instrument.");
      if (this.tab === "recent") o.innerHTML = st.recent.length ? `<div class="list-b">${st.recent.map(r => `<button data-go="${esc(r.route)}"><span class="grow"><b>${esc(r.title)}</b><span>${esc(r.sub || "")} · ${new Date(r.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span></span>${I.right}</button>`).join("")}</div><button class="btn sm" data-act="clearRecent" style="margin-top:16px">Clear history</button>` : empty("Places you explore will appear here.");
      if (this.tab === "progress") { const ws = K.WORLDS; o.innerHTML = `<p class="small">${Object.keys(st.prog).length} of ${ws.length} worlds begun.</p>` + ws.map(w => { const p = st.prog[w.id] || []; return `<button class="progw" data-go="world-${w.id}"><span><b>${esc(w.title)}</b><span class="meta" style="display:block;margin-top:4px">${esc(w.spanL)}</span></span><span class="pdots">${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i class="${p.includes(i) ? "on" : ""}"></i>`).join("")}</span></button>`; }).join(""); }
    }
  });
  function openSaved(key) {
    const s = st.saved.find(x => x.key === key); if (!s) return;
    const [k, a, b] = key.split(":");
    if (k === "world") go("world-" + a); else if (k === "ch") go(`world-${a}-${b}`); else if (k === "ev") { const e = evById(s.ev || a); if (e) openEvent(e); }
    else if (k === "idea") go("ideas-" + a); else if (k === "cal") go("calendars-" + a); else if (k === "inst") go("instruments-" + a); else if (k === "scale") go("time-" + a);
  }

  /* ---------- sources ---------- */
  register("sources", {
    init() {
      this.el.innerHTML = `<div class="bar"><button class="ib" data-act="back" aria-label="Back">${I.back}</button><span class="bt">Sources</span><span style="width:42px"></span></div><div class="scroll"><header class="head"><div class="eyebrow">Scholarly apparatus</div><h1 class="t-xl">Sources</h1><p class="sub">The references behind each world. KAAL summarises them; it does not replace them.</p></header>
      <div class="sec"><div class="sec-h"><h2 class="t-m">How we label evidence</h2></div>${legendHTML()}</div>
      ${K.WORLDS.map(w => `<div class="sec"><div class="meta" style="color:var(--gold)">${esc(w.spanL)}</div><h3 class="t-m" style="margin-top:6px">${esc(w.title)}</h3><ol class="srcs" style="margin:12px 0 0;list-style:decimal">${w.src.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>`).join("")}
      <div class="sec"><h3 class="t-m">Ideas, calendars and instruments</h3><ol class="srcs" style="margin:12px 0 0">${[...new Set(K.PHILO.map(p => p.src).concat(K.TRAD.map(t => t.src)))].map(s => `<li>${esc(s)}</li>`).join("")}<li>Meeus, J. (1998) Astronomical Algorithms, 2nd edn — Sun and Moon positions</li><li>Indian Calendar Reform Committee (1955) Report — Lahiri ayanāṃśa</li><li>BIPM (2019) The International System of Units</li></ol></div></div>`;
    }
  });

  /* ---------- delegated interactions ---------- */
  function wire() {
    app.addEventListener("click", e => {
      const t = e.target.closest("button,[data-go],[data-act],a"); if (!t) return;
      if (t.dataset.ev) { e.preventDefault(); evPop(t); return; }
      if (t.dataset.save) { e.stopPropagation(); toggleSave(JSON.parse(t.dataset.item), t); return; }
      if (t.dataset.go) { e.preventDefault(); haptic(5); go(t.dataset.go); return; }
      if (t.dataset.r) { openResult(t.dataset.r); return; }
      if (t.dataset.q) { $("#sIn").value = t.dataset.q; renderSearch(t.dataset.q); return; }
      if (t.dataset.evid) { const x = evById(t.dataset.evid); if (x) openEvent(x); return; }
      if (t.dataset.open) { closeSheet(); openSaved(t.dataset.open); return; }
      if (t.dataset.unsave) { const s = st.saved.find(x => x.key === t.dataset.unsave); if (s) toggleSave(s); V.saved.render(); return; }
      const a = t.dataset.act; if (!a) return;
      if (a === "back") back();
      else if (a === "search") openSearch();
      else if (a === "settings") openSettings();
      else if (a === "legend") openSheet("Evidence labels", `<p class="sub">Every statement in KAAL carries one of these labels, so you can tell a record from a reconstruction or a tradition.</p>${legendHTML()}`);
      else if (a === "replay") { closeSheet(); S.del("seen"); try { sessionStorage.removeItem("kaal8.intro"); } catch (x) {} if (V.universe) V.universe.replay(); go("universe"); }
      else if (a === "clearRecent") { st.recent = []; S.set("recent", []); V.saved.render(); }
      else if (a === "compare") openCompare(t.dataset.a, t.dataset.b);
      else if (a === "atlasAt") { st.pending.atlas = { y: +t.dataset.y, lat: +t.dataset.lat, lon: +t.dataset.lon }; go("atlas"); }
    });
    $("#scrim").onclick = closeSheet; $("#sheetX").onclick = closeSheet;
    $("#sX").onclick = closeSearch;
    $("#sIn").addEventListener("input", e => renderSearch(e.target.value));
    $("#sIn").addEventListener("keydown", e => { if (e.key === "Enter") { const f = $("#sRes [data-r]"); if (f) openResult(f.dataset.r); } });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { if ($("#search").classList.contains("on")) closeSearch(); else if ($("#sheet").classList.contains("on")) closeSheet(); else if (curName !== "universe") back(); }
      if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    });
    // swipe down to close sheet
    let sy = null; const sh = $("#sheet");
    sh.addEventListener("touchstart", e => { if ($("#sheetB").scrollTop <= 0) sy = e.touches[0].clientY; }, { passive: true });
    sh.addEventListener("touchmove", e => { if (sy != null && e.touches[0].clientY - sy > 90) { sy = null; closeSheet(); } }, { passive: true });
    window.addEventListener("hashchange", show);
  }

  function boot() {
    applyPrefs(); wire();
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", applyPrefs);
    show();
  }

  return { K, $, $$, esc, fy, W, ev, I, S, st, register, go, back, openSheet, closeSheet, toast, haptic, isSaved, toggleSave, saveBtn, addRecent, markProgress, rm, openEvent, openCompare, openSearch, allEvents, evById, boot, get cur() { return curName; }, V };
})();
