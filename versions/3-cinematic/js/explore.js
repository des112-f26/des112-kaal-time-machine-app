/* =====================================================================
   KAAL · explore — the luminous timeline and the historical atlas
   ===================================================================== */
(() => {
  const A = KAAL.app, K = KAAL, { $, $$, esc, ev, I, st, fy } = A;
  /* time axis: compresses the deep past, gives recent centuries room */
  const S0 = 650, U = y => -Math.asinh((2100 - y) / S0), Y = u => 2100 - S0 * Math.sinh(-u);
  const YMIN = -8200, YMAX = new Date().getFullYear() + 40;
  const PALC = id => (K.scenes.PAL[id] || K.scenes.PAL.today)[6];
  const LANES = [["w", "Worlds", "#e8c27a"], ["p", "Power & politics", "#f09a7a"], ["s", "Science & time", "#9cc9e8"], ["c", "Culture & society", "#e0b36a"], ["r", "Belief & thought", "#b9a8e6"]];
  const fmtY = y => { y = Math.round(y); return y < 0 ? `${Math.abs(y).toLocaleString("en")} BCE` : `${y} CE`; };
  const niceStep = py => [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500].find(s => s * py >= 64) || 5000;

  /* ================= TIMELINE ================= */
  A.register("timeline", {
    init() {
      this.on = { w: 1, p: 1, s: 1, c: 1, r: 1 }; this.u0 = U(-1300); this.u1 = U(1950); this.list = false; this.sel = null;
      this.el.innerHTML = `<div class="bar" id="tlBar"><button class="ib" data-go="universe" aria-label="Back to the universe">${I.back}</button><span class="bt">Human History</span><button class="ib" id="tlListBtn" aria-label="Show as a list" aria-pressed="false">${I.list}</button></div>
      <div class="tl-wrap"><div class="tl-head"><div class="eyebrow">${A.allEvents().length} moments · drag, pinch, tap</div><h1 class="t-m" style="margin-top:4px">Human History</h1></div>
      <div class="tl-ctl"><div class="chips" id="tlLanes" role="group" aria-label="Layers">${LANES.map(([k, n, c]) => `<button class="chip" data-lane="${k}" aria-pressed="true" style="--c:${c}"><i></i>${n}</button>`).join("")}</div>
      <div class="chips" id="tlEras" role="group" aria-label="Jump to an era">${K.ERAS.map((e, i) => `<button class="chip" data-era="${i}" aria-pressed="false">${e[0]}</button>`).join("")}</div></div>
      <div class="tl-stage" id="tlStage" tabindex="0" aria-label="Timeline. Drag to move through time, pinch or scroll to zoom, arrow keys to move."><canvas></canvas><div class="tl-year"><b id="tlY"></b><span id="tlE"></span></div><div class="tl-zoom"><button class="ib" data-z="1.6" aria-label="Zoom in">${I.plus}</button><button class="ib" data-z=".625" aria-label="Zoom out">${I.minus}</button></div><div class="tl-list" id="tlList" hidden></div></div>
      <div class="tl-now" id="tlNow" aria-live="polite"></div></div>`;
      this.cv = $("canvas", this.el); this.stage = $("#tlStage", this.el);
      this.build(); this.wire();
    },
    build() {
      const ws = K.WORLDS.slice().sort((a, b) => a.span[0] - b.span[0]), rows = [];
      this.spans = ws.map(w => { let r = rows.findIndex(end => end < w.span[0] - 40); if (r < 0) { r = rows.length; rows.push(0); } rows[r] = w.span[1]; return { w, r }; });
      this.nrows = rows.length;
      this.evs = A.allEvents().map((e, i) => { let h = 0; for (const ch of e.id) h = (h * 31 + ch.charCodeAt(0)) % 997; return Object.assign({ j: h / 997 }, e); });
    },
    enter(params) { if (!this.started) { this.started = 1; } this.resize(); this.draw(); },
    leave() { cancelAnimationFrame(this.anim); },
    wire() {
      const s = this.stage, ptrs = new Map(); let drag = null, moved = 0, lastTap = 0, vel = 0, lastX = 0, lastT = 0;
      new ResizeObserver(() => { this.resize(); this.draw(); }).observe(s);
      s.addEventListener("pointerdown", e => { if (e.target.closest("button, .tl-list, .at-card, a, input, select")) return; s.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; vel = 0; cancelAnimationFrame(this.anim); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), u0: this.u0, u1: this.u1, mx: (a[0] + b[0]) / 2 }; } else drag = { x: e.clientX, u0: this.u0, u1: this.u1 }; lastX = e.clientX; lastT = performance.now(); });
      s.addEventListener("pointermove", e => {
        if (!ptrs.has(e.pointerId) || !drag) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); const sc = this.scale();
        if (ptrs.size === 2 && drag.pinch) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); this.zoomAround(drag.pinch / d, (drag.mx - this.rect().left) / sc, drag); moved = 99; }
        else if (drag.x != null) { const dx = (e.clientX - drag.x) / sc; moved = Math.max(moved, Math.abs(dx)); const du = -dx / this.W * (drag.u1 - drag.u0); this.setRange(drag.u0 + du, drag.u1 + du); const now = performance.now(); vel = (e.clientX - lastX) / sc / Math.max(1, now - lastT); lastX = e.clientX; lastT = now; }
        this.draw();
      });
      const up = e => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size === 0) { if (moved < 6) { const now = performance.now(), r = this.rect(), sc = this.scale(), x = (e.clientX - r.left) / sc, y = (e.clientY - r.top) / sc; if (now - lastTap < 300) { this.zoomTo(Y(this.u0 + x / this.W * (this.u1 - this.u0)), .5); lastTap = 0; } else { lastTap = now; this.tap(x, y); } } else if (Math.abs(vel) > .2 && !A.rm()) this.coast(vel); drag = null; } else drag = null; };
      s.addEventListener("pointerup", up); s.addEventListener("pointercancel", up);
      s.addEventListener("wheel", e => { if (e.target.closest(".tl-list, .at-card")) return; e.preventDefault(); const sc = this.scale(), x = (e.clientX - this.rect().left) / sc; if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { const du = e.deltaX / this.W * (this.u1 - this.u0); this.setRange(this.u0 + du, this.u1 + du); } else this.zoomAround(Math.exp(e.deltaY * .0016), x); this.draw(); }, { passive: false });
      s.addEventListener("keydown", e => { const span = this.u1 - this.u0; if (e.key === "ArrowLeft") this.anim2(this.u0 - span * .2, this.u1 - span * .2); else if (e.key === "ArrowRight") this.anim2(this.u0 + span * .2, this.u1 + span * .2); else if (e.key === "+" || e.key === "=") this.zoomBtn(1.6); else if (e.key === "-") this.zoomBtn(.625); else return; e.preventDefault(); });
      $$("[data-z]", this.el).forEach(b => b.onclick = () => this.zoomBtn(+b.dataset.z));
      $("#tlLanes", this.el).onclick = e => { const b = e.target.closest("[data-lane]"); if (!b) return; const k = b.dataset.lane; this.on[k] = !this.on[k]; if (!Object.values(this.on).some(Boolean)) this.on[k] = 1; b.setAttribute("aria-pressed", !!this.on[k]); this.draw(); };
      $("#tlEras", this.el).onclick = e => { const b = e.target.closest("[data-era]"); if (!b) return; const E = K.ERAS[+b.dataset.era]; $$("#tlEras .chip", this.el).forEach(x => x.setAttribute("aria-pressed", x === b)); const pad = (U(E[2]) - U(E[1])) * .08; this.anim2(U(E[1]) - pad, U(Math.min(E[2], YMAX)) + pad); };
      $("#tlListBtn", this.el).onclick = e => { this.list = !this.list; e.currentTarget.setAttribute("aria-pressed", this.list); $("#tlList", this.el).hidden = !this.list; this.draw(); };
      $("#tlList", this.el).addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) A.openEvent(this.evs[+b.dataset.i]); });
      $("#tlNow", this.el).addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) A.openEvent(this.evs[+b.dataset.i]); });
    },
    rect() { return this.stage.getBoundingClientRect(); },
    scale() { return this.rect().width / Math.max(1, this.stage.offsetWidth); },
    resize() { const W = this.stage.offsetWidth, H = this.stage.offsetHeight; if (!W) return; const dpr = Math.min(2, devicePixelRatio || 1); this.W = W; this.H = H; this.cv.width = W * dpr; this.cv.height = H * dpr; this.dpr = dpr; },
    setRange(a, b) { const lo = U(YMIN), hi = U(YMAX), minSpan = U(2000) - U(1990); let s = Math.max(minSpan, Math.min(hi - lo, b - a)); let c = (a + b) / 2; c = Math.max(lo + s / 2 - s * .45, Math.min(hi - s / 2 + s * .45, c)); this.u0 = c - s / 2; this.u1 = c + s / 2; },
    zoomAround(f, x, base) { const b = base || { u0: this.u0, u1: this.u1 }, uc = b.u0 + (x / this.W) * (b.u1 - b.u0), s = (b.u1 - b.u0) * f; this.setRange(uc - (x / this.W) * s, uc + (1 - x / this.W) * s); },
    zoomBtn(f) { const s = (this.u1 - this.u0) / f, c = (this.u0 + this.u1) / 2; this.anim2(c - s / 2, c + s / 2); },
    zoomTo(y, f) { const s = (this.u1 - this.u0) * f, c = U(y); this.anim2(c - s / 2, c + s / 2); },
    anim2(a, b) { cancelAnimationFrame(this.anim); if (A.rm()) { this.setRange(a, b); this.draw(); return; } const s0 = this.u0, s1 = this.u1, t0 = performance.now(), D = 650; const step = now => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); this.setRange(s0 + (a - s0) * e, s1 + (b - s1) * e); this.draw(); if (k < 1) this.anim = requestAnimationFrame(step); }; this.anim = requestAnimationFrame(step); },
    coast(v) { let vel = v * 16; const step = () => { if (Math.abs(vel) < .3) return; const du = -vel / this.W * (this.u1 - this.u0); this.setRange(this.u0 + du, this.u1 + du); vel *= .93; this.draw(); this.anim = requestAnimationFrame(step); }; this.anim = requestAnimationFrame(step); },
    X(y) { return (U(y) - this.u0) / (this.u1 - this.u0) * this.W; },
    layout() { const top = 54, bot = this.H - 12, lanes = LANES.filter(l => this.on[l[0]]), wH = this.on.w ? Math.min(150, Math.max(90, (bot - top) * .34)) : 0, rest = (bot - top - wH) / Math.max(1, lanes.length - (this.on.w ? 1 : 0)); let y = top; const L = {}; lanes.forEach(l => { const h = l[0] === "w" ? wH : rest; L[l[0]] = [y, h]; y += h; }); return L; },
    draw() {
      if (!this.W) return; const c = this.cv.getContext("2d"), W = this.W, H = this.H; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, W, H);
      const L = this.layout(), ymid = Y((this.u0 + this.u1) / 2);
      // era bands
      c.font = "500 9px Geist Mono, monospace"; K.ERAS.forEach((e, i) => { const x0 = this.X(e[1]), x1 = this.X(Math.min(e[2], YMAX)); if (x1 < 0 || x0 > W) return; if (i % 2) { c.fillStyle = "rgba(255,255,255,.022)"; c.fillRect(x0, 40, x1 - x0, H); } const lab = e[0].toUpperCase(), tw = c.measureText(lab).width, lx = Math.max(4, x0 + 6); if (Math.min(x1, W) - lx > tw + 8 && (lx > W / 2 + 56 || lx + tw < W / 2 - 56)) { c.fillStyle = "rgba(236,230,218,.3)"; c.fillText(lab, lx, 50); } });
      // luminous landscape: density of events
      const bins = 160, hist = new Float32Array(bins); this.evs.forEach(e => { if (!this.on[e.c]) return; const b = Math.floor((U(e.y) - this.u0) / (this.u1 - this.u0) * bins); if (b >= 0 && b < bins) hist[b]++; });
      const sm = Array.from(hist, (v, i) => { let s = 0, n = 0; for (let k = -4; k <= 4; k++) { const j = i + k; if (j >= 0 && j < bins) { s += hist[j] * (5 - Math.abs(k)); n += 5 - Math.abs(k); } } return s / n; }), mx = Math.max(1, ...sm);
      const g = c.createLinearGradient(0, H * .7, 0, H); g.addColorStop(0, "rgba(232,194,122,.1)"); g.addColorStop(1, "rgba(185,168,230,.015)");
      c.beginPath(); c.moveTo(0, H); sm.forEach((v, i) => c.lineTo(i / (bins - 1) * W, H - 16 - v / mx * H * .24)); c.lineTo(W, H); c.closePath(); c.fillStyle = g; c.fill();
      c.beginPath(); sm.forEach((v, i) => { const x = i / (bins - 1) * W, y = H - 16 - v / mx * H * .24; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.strokeStyle = "rgba(232,194,122,.22)"; c.lineWidth = 1; c.stroke();
      // ticks
      let y = Math.ceil(Y(this.u0)); c.font = "500 9px Geist Mono, monospace"; c.textAlign = "center"; let guard = 0;
      while (y < Y(this.u1) && guard++ < 400) { const x = this.X(y), py = Math.abs(this.X(y + 1) - x), step = niceStep(py); let yy = Math.ceil(y / step) * step; if (yy === 0) yy = step; const xx = this.X(yy); if (xx > W) break; c.strokeStyle = "rgba(236,230,218,.08)"; c.beginPath(); c.moveTo(xx, 58); c.lineTo(xx, H); c.stroke(); c.fillStyle = "rgba(236,230,218,.4)"; c.fillText(fmtY(yy), xx, H - 6); y = yy + step * .5; }
      c.textAlign = "left";
      // lanes
      LANES.forEach(([k]) => { if (!L[k]) return; const [ly, lh] = L[k]; c.strokeStyle = "rgba(236,230,218,.05)"; c.beginPath(); c.moveTo(0, ly + lh); c.lineTo(W, ly + lh); c.stroke(); });
      this.hits = [];
      if (L.w) { const [ly, lh] = L.w, rh = Math.min(24, (lh - 34) / Math.max(1, this.nrows - 1)), lastEnd = {}; c.font = "400 12.5px Instrument Serif, serif";
        this.spans.forEach(({ w, r }) => { const x0 = this.X(w.span[0]), x1 = this.X(w.span[1]), yy = ly + 32 + r * rh; if (x1 < -10 || x0 > W + 10) return; const col = PALC(w.id);
          const gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, col + "00"); gr.addColorStop(.12, col + "cc"); gr.addColorStop(.88, col + "cc"); gr.addColorStop(1, col + "00");
          c.strokeStyle = gr; c.lineWidth = 2.4; c.shadowColor = col; c.shadowBlur = 8; c.beginPath(); c.moveTo(x0, yy); c.lineTo(Math.max(x0 + 2, x1), yy); c.stroke(); c.shadowBlur = 0;
          const xa = this.X(w.y); c.fillStyle = "#fff"; c.beginPath(); c.arc(xa, yy, 3, 0, 6.3); c.fill();
          { const tw = c.measureText(w.title).width, tx = Math.max(4, Math.min(Math.max(x0, 4) + 4, W - tw - 4)); if (tx > (lastEnd[r] || -99) + 8 && tx < x1 + 4) { c.fillStyle = "rgba(246,241,231,.88)"; c.fillText(w.title, tx, yy - 5); lastEnd[r] = tx + tw; } }
          this.hits.push({ x0: Math.min(x0, xa - 8), x1: Math.max(x1, xa + 8), y: yy, w });
        }); }
      let vis = []; const pts = [];
      this.evs.forEach((e, i) => { if (!this.on[e.c] || !L[e.c]) return; const x = this.X(e.y); if (x < -6 || x > W + 6) return; const [ly, lh] = L[e.c], yy = ly + 22 + e.j * (lh - 36), col = LANES.find(l => l[0] === e.c)[2];
        vis.push(i); pts.push({ e, i, x, y: yy }); c.fillStyle = col; c.globalAlpha = .9; c.beginPath(); c.arc(x, yy, e.w ? 3.2 : 2.3, 0, 6.3); c.fill(); c.globalAlpha = .18; c.beginPath(); c.arc(x, yy, e.w ? 7 : 5, 0, 6.3); c.fill(); c.globalAlpha = 1;
        if (this.sel === i) { c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.beginPath(); c.arc(x, yy, 7, 0, 6.3); c.stroke(); }
        this.hits.push({ x, y: yy, i }); });
      // labels: placed greedily, most significant first, never on top of one another
      { c.font = "500 10.5px Geist, sans-serif"; const boxes = [], mid = W / 2;
        const order = pts.slice().sort((a, b) => (b.i === this.sel) - (a.i === this.sel) || (!!b.e.w - !!a.e.w) || Math.abs(a.x - mid) - Math.abs(b.x - mid));
        for (const p of order) { if (boxes.length > 14) break; const t0 = p.e.w && p.e.t.split(" ").length <= 3 ? p.e.t + " · " + p.e.place : p.e.t, t = t0.length > 30 ? t0.slice(0, 29).trim() + "…" : t0, tw = c.measureText(t).width; let bx = p.x + 7; if (bx + tw > W - 6) bx = p.x - 7 - tw; if (bx < 4) continue;
          const bb = [bx - 3, p.y - 8, bx + tw + 3, p.y + 6]; if (boxes.some(o => !(bb[2] < o[0] || bb[0] > o[2] || bb[3] < o[1] || bb[1] > o[3]))) continue; if (pts.some(o => o !== p && o.x > bb[0] && o.x < bb[2] && Math.abs(o.y - p.y) < 6)) continue;
          boxes.push(bb); c.fillStyle = "rgba(6,7,13,.72)"; c.fillRect(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); c.fillStyle = p.i === this.sel ? "#fff" : "rgba(236,230,218,.78)"; c.fillText(t, bx, p.y + 3.5); } }
      c.font = "500 8.5px Geist Mono, monospace"; LANES.forEach(([k, n, col]) => { if (!L[k]) return; const [ly] = L[k], lab = n.toUpperCase(), tw = c.measureText(lab).width; c.fillStyle = "rgba(6,7,13,.82)"; c.fillRect(4, ly + 3, tw + 10, 13); c.fillStyle = col; c.globalAlpha = .75; c.fillText(lab, 9, ly + 12.5); c.globalAlpha = 1; });
      // the present line of the cursor
      const cx = W / 2, cg = c.createLinearGradient(0, 40, 0, H); cg.addColorStop(0, "rgba(232,194,122,.9)"); cg.addColorStop(1, "rgba(232,194,122,.05)");
      c.strokeStyle = cg; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, 40); c.lineTo(cx, H); c.stroke();
      $("#tlY", this.el).textContent = fmtY(ymid); const era = K.ERAS.find(e => ymid >= e[1] && ymid < e[2]); $("#tlE", this.el).textContent = era ? era[0] : "";
      this.now(ymid);
      if (this.list) $("#tlList", this.el).innerHTML = `<div class="list-b" style="margin-top:8px">${vis.map(i => { const e = this.evs[i]; return `<button data-i="${i}"><span class="y">${esc(e.label)}</span><span class="grow"><b>${esc(e.t)}</b><span>${esc(e.place || "")} · ${K.CATS[e.c]}</span></span>${I.right}</button>`; }).join("") || `<div class="empty">No moments in view. Zoom out, or switch layers on.</div>`}</div>`;
    },
    now(y) {
      const win = Math.max(6, Math.abs(Y((this.u0 + this.u1) / 2 + (this.u1 - this.u0) * .06) - y));
      const alive = K.WORLDS.filter(w => y >= w.span[0] && y <= w.span[1]), near = this.evs.map((e, i) => [e, i]).filter(([e]) => this.on[e.c] && Math.abs(e.y - y) <= win).slice(0, 4);
      const key = alive.map(w => w.id).join() + "|" + near.map(n => n[1]).join(); if (key === this._nk) return; this._nk = key;
      $("#tlNow", this.el).innerHTML = `<h5>Worlds alive in ${esc(fmtY(y))}</h5><div class="alive">${alive.length ? alive.map(w => `<button data-go="world-${w.id}"><i style="--c:radial-gradient(circle at 35% 35%,#fff,${PALC(w.id)} 55%,#1a1020)"></i>${esc(w.title)}</button>`).join("") + (alive.length > 1 ? `<button data-act="compare" data-a="${alive[0].id}" data-b="${alive[1].id}">${I.cmp} Compare</button>` : "") : `<span class="none">None of KAAL’s worlds — yet. Drag to travel.</span>`}</div>${near.length ? `<h5 style="margin-top:14px">Nearby moments</h5><div class="list-b">${near.map(([e, i]) => `<button data-i="${i}"><span class="y">${esc(e.label)}</span><span class="grow"><b>${esc(e.t)}</b><span>${esc(e.place || "")}</span></span>${I.right}</button>`).join("")}</div>` : ""}`;
    },
    tap(x, y) {
      let best = null, bd = 18;
      for (const h of this.hits) { if (h.i != null) { const d = Math.hypot(h.x - x, h.y - y); if (d < bd) { bd = d; best = h; } } }
      if (!best) for (const h of this.hits) if (h.w && x >= h.x0 && x <= h.x1 && Math.abs(y - h.y) < 12) { best = h; break; }
      if (!best) return;
      A.haptic(6);
      if (best.w) { A.openSheet(best.w.spanL, `<div class="story-d">${esc(best.w.spanL)}</div><h3 class="story-h">${esc(best.w.title)}</h3><p class="story-p">${esc(best.w.tag)}</p><div class="story-meta">${ev(best.w.spanEv)}<span>${esc(K.REGION[best.w.rc])}</span></div><div class="actions" style="margin:18px 0 0"><button class="btn gold sm" data-go="world-${best.w.id}">Enter this world ${I.right}</button><button class="btn sm" data-act="compare" data-a="${best.w.id}">${I.cmp} Compare</button></div>`); }
      else { this.sel = best.i; this.draw(); A.openEvent(this.evs[best.i]); }
    }
  });

  /* ================= ATLAS ================= */
  const YS = v => Y(U(YMIN + 1200) + (U(YMAX - 40) - U(YMIN + 1200)) * v), VS = y => (U(y) - U(YMIN + 1200)) / (U(YMAX - 40) - U(YMIN + 1200));
  A.register("atlas", {
    init() {
      this.on = { worlds: 1, events: 1, routes: 1, moves: 1, know: 1 }; this.year = -300; this.c = { lon: 45, lat: 22 }; this.k = 0; this.sel = null; this.t0 = performance.now();
      this.el.innerHTML = `<div class="at-stage" id="atStage" tabindex="0" aria-label="Historical atlas. Drag to pan, pinch or scroll to zoom."><canvas></canvas></div>
      <div class="bar"><button class="ib" data-go="universe" aria-label="Back to the universe">${I.back}</button><span class="bt"></span><button class="ib" data-act="search" aria-label="Search">${I.search}</button></div>
      <div class="at-top"><div class="eyebrow">History without borders</div><h1 class="t-l">The Atlas</h1><div class="chips" id="atLay" role="group" aria-label="Layers">${[["worlds", "Worlds", "#e8c27a"], ["events", "Events", "#f6f1e7"], ["routes", "Trade routes", "#9cc9e8"], ["know", "Knowledge", "#b9a8e6"], ["moves", "Movements", "#e0a15e"]].map(([k, n, c]) => `<button class="chip" data-l="${k}" aria-pressed="true" style="--c:${c}"><i></i>${n}</button>`).join("")}</div></div>
      <div class="at-bot"><div class="at-year"><b id="atY"></b><span id="atN"></span></div><div class="at-row"><button class="ib" id="atPlay" aria-label="Play through time">${I.play}</button><input type="range" id="atR" min="0" max="1000" step="1" aria-label="Year"><button class="ib" data-az=".625" aria-label="Zoom out">${I.minus}</button><button class="ib" data-az="1.6" aria-label="Zoom in">${I.plus}</button></div><div id="atCard"></div><p class="at-note">Schematic. Halos show where a world was active, not its borders; routes join documented places.</p></div>`;
      this.cv = $("canvas", this.el); this.stage = $("#atStage", this.el); this.wire();
    },
    enter() {
      const p = st.pending.atlas; if (p) { st.pending.atlas = null; this.year = p.y; this.c = { lon: p.lon, lat: p.lat }; this.k = 0; this.zoomK = 4.2; this.focus = p; }
      this.resize(); this.setYear(this.year); this.loop();
    },
    leave() { cancelAnimationFrame(this.raf); this.playing = false; $("#atPlay", this.el).innerHTML = I.play; },
    wire() {
      const s = this.stage, ptrs = new Map(); let drag = null, moved = 0;
      new ResizeObserver(() => this.resize()).observe(s);
      s.addEventListener("pointerdown", e => { if (e.target.closest("button, .tl-list, .at-card, a, input, select")) return; s.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; const v = [...ptrs.values()]; drag = ptrs.size === 2 ? { d: Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]), k: this.k } : { x: e.clientX, y: e.clientY, c: { ...this.c } }; });
      s.addEventListener("pointermove", e => { if (!ptrs.has(e.pointerId) || !drag) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); const sc = this.sc(); const v = [...ptrs.values()];
        if (ptrs.size === 2 && drag.d) { this.k = Math.max(this.kMin, Math.min(this.kMin * 14, drag.k * Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) / drag.d)); moved = 99; }
        else if (drag.x != null) { const dx = (e.clientX - drag.x) / sc, dy = (e.clientY - drag.y) / sc; moved = Math.max(moved, Math.hypot(dx, dy)); this.c.lon = drag.c.lon - dx / this.k; this.c.lat = Math.max(-60, Math.min(75, drag.c.lat + dy / this.k)); } });
      const up = e => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (!ptrs.size) { if (moved < 6) { const r = this.stage.getBoundingClientRect(), sc = this.sc(); this.tap((e.clientX - r.left) / sc, (e.clientY - r.top) / sc); } drag = null; } else drag = null; };
      s.addEventListener("pointerup", up); s.addEventListener("pointercancel", up);
      s.addEventListener("wheel", e => { if (e.target.closest(".tl-list, .at-card")) return; e.preventDefault(); this.k = Math.max(this.kMin, Math.min(this.kMin * 14, this.k * Math.exp(-e.deltaY * .0015))); }, { passive: false });
      s.addEventListener("keydown", e => { const m = 12 / Math.max(1, this.k / this.kMin); if (e.key === "ArrowLeft") this.c.lon -= m; else if (e.key === "ArrowRight") this.c.lon += m; else if (e.key === "ArrowUp") this.c.lat = Math.min(75, this.c.lat + m); else if (e.key === "ArrowDown") this.c.lat = Math.max(-60, this.c.lat - m); else if (e.key === "+" || e.key === "=") this.k = Math.min(this.kMin * 14, this.k * 1.4); else if (e.key === "-") this.k = Math.max(this.kMin, this.k / 1.4); else return; e.preventDefault(); });
      $$("[data-az]", this.el).forEach(b => b.onclick = () => { this.zoomK = Math.max(1, Math.min(14, (this.k / this.kMin) * +b.dataset.az)); });
      $("#atLay", this.el).onclick = e => { const b = e.target.closest("[data-l]"); if (!b) return; this.on[b.dataset.l] = !this.on[b.dataset.l]; b.setAttribute("aria-pressed", !!this.on[b.dataset.l]); };
      $("#atR", this.el).addEventListener("input", e => { this.setYear(YS(+e.target.value / 1000)); });
      $("#atPlay", this.el).onclick = () => { this.playing = !this.playing; $("#atPlay", this.el).innerHTML = this.playing ? I.pause : I.play; $("#atPlay", this.el).setAttribute("aria-label", this.playing ? "Pause" : "Play through time"); if (this.playing && VS(this.year) > .995) this.setYear(YS(0)); };
      $("#atCard", this.el).addEventListener("click", e => { const b = e.target.closest("[data-evi]"); if (b) A.openEvent(A.evById(b.dataset.evi)); });
    },
    sc() { const r = this.stage.getBoundingClientRect(); return r.width / Math.max(1, this.stage.offsetWidth); },
    resize() { const W = this.stage.offsetWidth, H = this.stage.offsetHeight; if (!W) return; const dpr = Math.min(2, devicePixelRatio || 1); this.W = W; this.H = H; this.dpr = dpr; this.cv.width = W * dpr; this.cv.height = H * dpr; this.kMin = W / 230; if (!this.k) this.k = this.kMin * (this.zoomK || 1.2); },
    setYear(y) { this.year = Math.max(YMIN + 1200, Math.min(YMAX - 40, y)); $("#atR", this.el).value = Math.round(VS(this.year) * 1000); $("#atY", this.el).textContent = fmtY(this.year); const alive = K.WORLDS.filter(w => this.year >= w.span[0] && this.year <= w.span[1]); $("#atN", this.el).textContent = alive.length ? `${alive.length} world${alive.length > 1 ? "s" : ""} active` : "Between KAAL’s worlds"; },
    P(lat, lon) { let dl = lon - this.c.lon; dl = ((dl + 540) % 360) - 180; return [this.W / 2 + dl * this.k, this.H * .52 - (lat - this.c.lat) * this.k]; },
    loop() { const step = now => { this.raf = requestAnimationFrame(step); if (this.zoomK) { const t = this.kMin * this.zoomK; this.k += (t - this.k) * .14; if (Math.abs(t - this.k) < .01) { this.k = t; this.zoomK = 0; } } if (this.playing) { const v = VS(this.year) + .0016; if (v >= 1) { this.playing = false; $("#atPlay", this.el).innerHTML = I.play; } this.setYear(YS(Math.min(1, v))); } this.draw(now); }; this.raf = requestAnimationFrame(step); },
    win() { return Math.max(40, Math.abs(2050 - this.year) * .05); },
    draw(now) {
      const c = this.cv.getContext("2d"), W = this.W, H = this.H, t = (now - this.t0) / 1000, y = this.year; if (!W) return;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const bg = c.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.max(W, H) * .8); bg.addColorStop(0, "#0d1528"); bg.addColorStop(1, "#04060c"); c.fillStyle = bg; c.fillRect(0, 0, W, H);
      c.strokeStyle = "rgba(156,201,232,.07)"; c.lineWidth = .6; const gs = this.k / this.kMin > 4 ? 5 : 15;
      for (let lo = -180; lo < 180; lo += gs) { const [x] = this.P(0, lo); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      for (let la = -60; la <= 75; la += gs) { const [, yy] = this.P(la, 0); c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
      const poly = (pts, fill, stroke) => { for (const off of [-360, 0, 360]) { c.beginPath(); for (let i = 0; i < pts.length; i += 2) { let [x, yy] = this.P(pts[i + 1], pts[i]); const raw = this.W / 2 + (pts[i] - this.c.lon) * this.k; x = raw + off * this.k; i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) c.stroke(); } };
      c.strokeStyle = "rgba(232,194,122,.12)"; c.lineWidth = 4; K.LAND.forEach(p => poly(p, "#1a1f3a", true));
      c.strokeStyle = "rgba(232,194,122,.55)"; c.lineWidth = .8; K.LAND.forEach(p => poly(p, null, true)); K.WATER.forEach(p => poly(p, "#070b16", false));
      this.hits = [];
      const lineThrough = (pts, col, w, dash, a) => { c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; c.setLineDash(dash); c.lineDashOffset = -t * 14; c.beginPath(); pts.forEach(([la, lo], i) => { const [x, yy] = this.P(la, lo); i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; };
      K.ROUTES.forEach(r => { const on = r.know ? this.on.know : this.on.routes; if (!on || y < r.a || y > r.b) return; const col = r.know ? "#b9a8e6" : "#9cc9e8"; lineThrough(r.pts, col, 1.6, [6, 6], .85); r.pts.forEach(([la, lo]) => { const [x, yy] = this.P(la, lo); c.fillStyle = col; c.beginPath(); c.arc(x, yy, 2.2, 0, 6.3); c.fill(); }); this.hits.push({ kind: "route", r, pts: r.pts.map(([la, lo]) => this.P(la, lo)) }); });
      if (this.on.moves) K.MOVES.forEach(m => { if (y < m.a || y > m.b) return; lineThrough(m.pts, "#e0a15e", 2.2, [2, 7], .9); const n = m.pts.length, [x1, y1] = this.P(...m.pts[n - 1]), [x0, y0] = this.P(...m.pts[n - 2]), a = Math.atan2(y1 - y0, x1 - x0); c.fillStyle = "#e0a15e"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - .5) * 9, y1 - Math.sin(a - .5) * 9); c.lineTo(x1 - Math.cos(a + .5) * 9, y1 - Math.sin(a + .5) * 9); c.fill(); this.hits.push({ kind: "move", r: m, pts: m.pts.map(([la, lo]) => this.P(la, lo)) }); });
      if (this.on.events) { const w = this.win(); A.allEvents().forEach(e => { if (e.lat == null || Math.abs(e.y - y) > w) return; const [x, yy] = this.P(e.lat, e.lon); if (x < -10 || x > W + 10 || yy < -10 || yy > H + 10) return; const a = 1 - Math.abs(e.y - y) / w; c.fillStyle = `rgba(246,241,231,${.3 + a * .6})`; c.beginPath(); c.arc(x, yy, 2 + a * 1.5, 0, 6.3); c.fill(); this.hits.push({ kind: "ev", e, x, y: yy }); }); }
      if (this.on.worlds) K.WORLDS.forEach(w => { if (w.now) return; const [s0, s1] = w.span, active = y >= s0 && y <= s1, [x, yy] = this.P(w.lat, w.lon); if (x < -60 || x > W + 60) return;
        const col = PALC(w.id);
        if (active) { const u = (y - s0) / Math.max(1, s1 - s0), grow = Math.min(1, u / .15, (1 - u) / .15 + .3), R = (14 + Math.min(26, (s1 - s0) / 40)) * Math.max(.35, grow) * Math.min(2.2, Math.sqrt(this.k / this.kMin)); const g = c.createRadialGradient(x, yy, 0, x, yy, R); g.addColorStop(0, col + "88"); g.addColorStop(.6, col + "22"); g.addColorStop(1, col + "00"); c.fillStyle = g; c.beginPath(); c.arc(x, yy, R, 0, 6.3); c.fill(); c.strokeStyle = col + "66"; c.lineWidth = .8; c.beginPath(); c.arc(x, yy, R * (.8 + .1 * Math.sin(t * 2)), 0, 6.3); c.stroke(); }
        c.fillStyle = active ? "#fff" : "rgba(236,230,218,.25)"; c.beginPath(); c.arc(x, yy, active ? 3.4 : 2, 0, 6.3); c.fill();
        if (active || this.k / this.kMin > 2.5) { c.fillStyle = active ? "rgba(246,241,231,.95)" : "rgba(236,230,218,.4)"; c.font = `400 ${active ? 13 : 11}px Instrument Serif, serif`; c.fillText(w.title, x + 7, yy - 6); }
        this.hits.push({ kind: "world", w, x, y: yy, active }); });
      if (this.focus) { const [x, yy] = this.P(this.focus.lat, this.focus.lon), r = 10 + (t * 20 % 18); c.strokeStyle = `rgba(255,255,255,${1 - (t * 20 % 18) / 18})`; c.lineWidth = 1.5; c.beginPath(); c.arc(x, yy, r, 0, 6.3); c.stroke(); }
      if (this.sel) { c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.beginPath(); c.arc(this.sel.x, this.sel.y, 9, 0, 6.3); c.stroke(); }
    },
    tap(x, y) {
      let best = null, bd = 22;
      for (const h of this.hits) { if (h.x != null) { const d = Math.hypot(h.x - x, h.y - y) - (h.kind === "world" && h.active ? 6 : 0); if (d < bd) { bd = d; best = h; } } }
      if (!best) for (const h of this.hits) if (h.pts) for (let i = 1; i < h.pts.length; i++) { const [ax, ay] = h.pts[i - 1], [bx, by] = h.pts[i], L = Math.hypot(bx - ax, by - ay) || 1, tt = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (L * L))), d = Math.hypot(ax + tt * (bx - ax) - x, ay + tt * (by - ay) - y); if (d < 12) { best = h; break; } }
      const card = $("#atCard", this.el); this.focus = null;
      if (!best) { card.innerHTML = ""; this.sel = null; return; }
      A.haptic(5); this.sel = best.x != null ? { x: best.x, y: best.y } : null;
      const nearEv = (lat, lon) => A.allEvents().filter(e => e.lat != null && Math.hypot(e.lat - lat, (e.lon - lon) * Math.cos(lat * Math.PI / 180)) < 7).sort((a, b) => Math.abs(a.y - this.year) - Math.abs(b.y - this.year)).slice(0, 3);
      if (best.kind === "world") { const w = best.w, near = nearEv(w.lat, w.lon); card.innerHTML = `<div class="at-card"><div class="meta" style="color:var(--gold)">${esc(w.spanL)} · ${best.active ? "active in " + esc(fmtY(this.year)) : "not yet / no longer active"}</div><h4>${esc(w.title)}</h4><p>${esc(w.tag)}</p><div class="acts"><button class="btn gold sm" data-go="world-${w.id}">Enter ${I.right}</button>${best.active ? "" : `<button class="btn sm" id="atJump">Go to ${esc(w.label)}</button>`}</div>${near.length ? `<div class="list-b" style="margin-top:10px">${near.map(e => `<button data-evi="${e.id}"><span class="y">${esc(e.label)}</span><span class="grow"><b>${esc(e.t)}</b></span>${I.right}</button>`).join("")}</div>` : ""}</div>`; const j = $("#atJump", card); if (j) j.onclick = () => this.setYear(w.y); }
      else if (best.kind === "ev") { const e = best.e, near = nearEv(e.lat, e.lon).filter(o => o.id !== e.id); card.innerHTML = `<div class="at-card"><div class="meta" style="color:var(--gold)">${esc(e.label)} · ${esc(e.place || "")}</div><h4>${esc(e.t)}</h4>${e.x.replace(/\.$/, "") !== e.t ? `<p>${esc(e.x)}</p>` : ""}<div class="acts">${ev(e.ev)}<button class="btn sm" data-evi="${e.id}">Open the story</button>${e.w ? `<button class="btn sm" data-go="world-${e.w}">Enter the world</button>` : ""}</div>${near.length ? `<div class="meta" style="margin-top:12px">Nearby moments</div><div class="list-b" style="margin-top:6px">${near.map(o => `<button data-evi="${o.id}"><span class="y">${esc(o.label)}</span><span class="grow"><b>${esc(o.t)}</b></span>${I.right}</button>`).join("")}</div>` : ""}</div>`; }
      else { const r = best.r; card.innerHTML = `<div class="at-card"><div class="meta" style="color:${best.kind === "move" ? "#e0a15e" : r.know ? "#b9a8e6" : "#9cc9e8"}">${esc(fmtY(r.a))} — ${esc(fmtY(r.b))}</div><h4>${esc(r.n)}</h4><p>${esc(r.x)}</p><div class="acts">${ev(r.ev)}</div></div>`; }
    }
  });
})();
