/* =====================================================================
   KAAL · the nature of time (signature), philosophies, calendars,
   instruments
   ===================================================================== */
(() => {
  const A = KAAL.app, K = KAAL, { $, $$, esc, ev, I, st } = A, AS = K.astro;
  const YR = 31557600;
  const num = (n, d = 2) => n.toLocaleString("en", { maximumFractionDigits: d });
  function dur(s) {
    if (s < 1) return num(s, 2) + " s"; if (s < 60) return num(s, 1) + " s";
    if (s < 3600) { const m = Math.floor(s / 60), r = Math.round(s % 60); return m + " min" + (r ? " " + r + " s" : ""); }
    if (s < 86400 * 1.5) { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return (h ? h + " h " : "") + (m ? m + " min" : ""); }
    if (s < YR * 1.5) return num(s / 86400, 2) + " days";
    const y = s / YR; if (y < 1e6) return num(Math.round(y), 0) + " years"; if (y < 1e9) return num(y / 1e6, 2) + " million years"; if (y < 1e12) return num(y / 1e9, 2) + " billion years"; return num(y / 1e12, 2) + " trillion years";
  }

  /* ================= THE NATURE OF TIME ================= */
  const SC = K.SCALES;
  function hereFrac(id, p) {
    const kali = AS.kaliYears();
    switch (id) {
      case "muhurta": return p.sinceRise != null ? ((p.sinceRise % 48) + 48) % 48 / 48 : null;
      case "ahoratra": return p.ghatika != null ? p.ghatika / 60 : null;
      case "masa": return p.elong / 360;
      case "varsha": return p.sidSun / 360;
      case "kali": return kali / 432000;
      case "mahayuga": return (3888000 + kali) / 4320000;
      case "manvantara": return (27 * 4320000 + 3888000 + kali) / 306720000;
      case "kalpa": return (7 * 1728000 + 6 * 306720000 + 27 * 4320000 + 3888000 + kali) / 4.32e9;
      case "brahma": return 50 / 100;
      default: return null;
    }
  }
  function segsOf(s) {
    if (s.id === "kali") return [["dawn", 36000, "#9c7bb8"], ["Kali Yuga", 360000, "#6f8fd0"], ["dusk", 36000, "#9c7bb8"]];
    if (s.id === "mahayuga") return K.INDIA.yugas.map(y => [y[0], y[1], y[2]]);
    if (s.id === "kalpa") { const a = []; for (let i = 0; i < 15; i++) { a.push(["junction", 1728000, "#9c7bb8"]); if (i < 14) a.push(["Manvantara " + (i + 1), 306720000, i % 2 ? "#c98f4a" : "#e8c27a"]); } return a; }
    return null;
  }

  A.register("time", {
    init() {
      this.lv = 3; this.f = null; this.city = 0; this.tab = "ideas"; this.form = "circle";
      const astroHTML = K.INDIA.astro.map(a => `<div><div class="meta" style="color:var(--gold)">${esc(a[1])}</div><b>${esc(a[2])}</b><p>${esc(a[3])}</p>${ev(a[4])}</div>`).join("");
      this.el.innerHTML = `<div class="bar" id="tmBar"><button class="ib" data-go="universe" aria-label="Back to the universe">${I.back}</button><span class="bt">The Nature of Time</span><button class="ib" data-act="search" aria-label="Search">${I.search}</button></div>
      <div class="scroll" id="tmScroll">
        <header class="head" style="text-align:center"><div class="eyebrow">Kāla · <span class="deva" style="font-size:.95rem">काल</span></div><h1 class="t-xl">The Nature of Time</h1><p class="sub" style="margin:10px auto 0">From the blink of an eye to the life of Brahmā — turn the celestial clock through twelve orders of time.</p></header>
        <div class="clock" id="clk" role="group" aria-label="The celestial clock. Drag around the ring to read a moment; use the slider to change the scale."><canvas></canvas><div class="clock-read"><div class="d" id="ckD"></div><b id="ckN"></b><span id="ckG"></span></div></div>
        <div class="scale-ctl"><button class="ib" id="ckPrev" aria-label="Smaller unit">${I.minus}</button><input type="range" id="ckR" min="0" max="${SC.length - 1}" step="1" aria-label="Order of time"><button class="ib" id="ckNext" aria-label="Larger unit">${I.plus}</button></div>
        <div class="scale-ticks" aria-hidden="true"><span>blink</span><span>day</span><span>year</span><span>yuga</span><span>Brahmā</span></div>
        <div class="scale-info" id="ckInfo" aria-live="polite"></div>
        <div class="sec"><div class="sec-h"><h2 class="t-m">You are here — in tradition</h2></div><p class="sub">Purāṇic tradition places the present moment precisely within its cycles. These are statements of tradition, not measurements.</p><div class="here" id="tmHere"></div></div>
        <div class="sec" id="tmForms"><div class="eyebrow">Two shapes of time</div><h2 class="t-l" style="margin-top:8px">Cycles and lines</h2><p class="read" style="margin-top:10px">Some traditions see time returning in great cycles; others as a line with a beginning and an end. Many combine both — a cycle can sit inside a longer count.</p></div>
        <div class="tabs" id="tmFormT" role="tablist">${[["line", "Line"], ["circle", "Cycle"], ["spiral", "Both"]].map(([k, n]) => `<button role="tab" data-form="${k}" aria-selected="${k === "circle"}">${n}</button>`).join("")}</div>
        <div class="forms"><svg viewBox="0 0 340 230" id="tmFormS" aria-hidden="true"></svg></div><p class="read pad" id="tmFormX" style="margin-top:12px"></p>
        <div class="sec" id="tmKala"><div class="eyebrow">Special focus</div><h2 class="t-l" style="margin-top:8px">Indian understandings of time</h2><p class="read" style="margin-top:10px">There is no single Indian system of time. Vedic ritual, Purāṇic cosmology, astronomical siddhāntas, Buddhist and Jain philosophy and regional calendars each counted and understood time in their own ways.</p></div>
        <div class="india-nav"><div class="chips" id="tmTabs" role="tablist">${[["ideas", "Ideas"], ["units", "Units"], ["yuga", "Yugas"], ["cal", "Calendars"], ["astro", "Astronomy"], ["panc", "Today"]].map(([k, n]) => `<button class="chip" role="tab" data-tab="${k}" aria-pressed="${k === "ideas"}">${n}</button>`).join("")}</div></div>
        <div id="tmPanel"></div>
        <div class="sec"><div class="eyebrow">Across the world</div><h2 class="t-l" style="margin-top:8px">Other traditions</h2><div style="margin-top:8px">${K.TRAD.filter(t => t.id !== "india").map(t => `<div class="idea-card"><div class="meta">${esc(t.sub)}</div><h4 style="margin-top:4px">${esc(t.t)}</h4><p>${esc(t.x)}</p><div style="margin-top:8px">${ev(t.ev)}</div><div class="src">${esc(t.src)}</div></div>`).join("")}</div></div>
        <div class="sec"><div class="eyebrow">Measured time</div><h2 class="t-l" style="margin-top:8px">The science of time</h2><p class="read" style="margin-top:10px">If the whole history of the universe were squeezed into one calendar year:</p></div>
        <div class="cosmic">${K.COSMIC_CAL.map(c => `<div><span class="when">${esc(this.cosmicDate(c[1]))}</span><span class="what">${esc(c[0])}<small>${esc(dur(c[1] * YR))} ago · ${K.EV[c[2]]}</small></span></div>`).join("")}</div>
        <div class="sec"><h3 class="t-m">Light takes time</h3><p class="sub" style="margin-top:6px">You see each of these as it was when its light set out.</p><div class="cosmic">${K.LIGHT.map(l => `<div><span class="when">${esc(l[1])}</span><span class="what">${esc(l[0])}</span></div>`).join("")}</div></div>
        <div class="sec"><h3 class="t-m">How precise is a second?</h3><div class="cosmic">${K.SECOND.map(l => `<div><span class="when">${esc(l[0])}</span><span class="what">${esc(l[1])}<small>${esc(l[2])}</small></span></div>`).join("")}</div></div>
        <div class="sec"><h3 class="t-m">Questions</h3><div class="dyk" style="margin:12px 0 0">${K.IDEAS.map(q => `<details><summary><span>${esc(q.q)}</span><i></i></summary><div><p>${esc(q.a)}</p><p style="margin-top:8px">${esc(q.more)}</p>${ev(q.ev)}</div></details>`).join("")}</div></div>
        <div class="links3">${[["ideas", "Philosophies", "Ideas of time, from the Upaniṣads to relativity", "#b9a8e6"], ["calendars", "Cultures", "Today’s date in eighteen calendars", "#dce3f0"], ["instruments", "Discoveries", "Nine instruments you can work", "#d6a85c"]].map(([r, n, s, c]) => `<button data-go="${r}" style="--c:${c}"><i></i><span><b>${n}</b><span>${s}</span></span></button>`).join("")}</div>
      </div>`;
      this.astroHTML = astroHTML;
      this.cv = $("#clk canvas", this.el); this.wire(); this.setLv(this.lv, true); this.renderHere(); this.setForm("circle", true); this.renderTab();
    },
    cosmicDate(ya) { const f = 1 - ya / 13.787e9, s = f * 365 * 86400, d = new Date(Date.UTC(2023, 0, 1) + s * 1000); const md = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }); return f > .9999 ? md + " " + d.toISOString().slice(11, 19) : f > .998 ? md + " " + d.toISOString().slice(11, 16) : md; },
    enter(params) {
      const p = params[0];
      const si = SC.findIndex(s => s.id === p); if (si >= 0) { this.setLv(si); setTimeout(() => $("#clk", this.el).scrollIntoView({ block: "center" }), 80); }
      if (["kala", "panc", "yuga", "cal", "units", "astro", "ideas"].includes(p)) { if (p !== "kala") { this.tab = p; this.renderTab(); } setTimeout(() => $("#tmKala", this.el).scrollIntoView({ behavior: A.rm() ? "auto" : "smooth" }), 120); }
      if (p === "forms") setTimeout(() => $("#tmForms", this.el).scrollIntoView({ behavior: "smooth" }), 120);
      A.addRecent({ route: "time", title: "The Nature of Time", sub: "Kāla" });
      this.loop(); clearInterval(this.iv); this.iv = setInterval(() => { this.renderHere(); if (this.tab === "panc") this.renderTab(); }, 60000);
    },
    leave() { cancelAnimationFrame(this.raf); clearInterval(this.iv); },
    wire() {
      const sc = $("#tmScroll", this.el); sc.addEventListener("scroll", () => $("#tmBar", this.el).classList.toggle("solid", sc.scrollTop > 40), { passive: true });
      $("#ckR", this.el).addEventListener("input", e => this.setLv(+e.target.value));
      $("#ckPrev", this.el).onclick = () => this.setLv(Math.max(0, this.lv - 1)); $("#ckNext", this.el).onclick = () => this.setLv(Math.min(SC.length - 1, this.lv + 1));
      const box = $("#clk", this.el); let dragging = false;
      const ang = e => { const r = box.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return { f: ((Math.atan2(y, x) + Math.PI / 2) / (Math.PI * 2) + 1) % 1, d: Math.hypot(x, y) / (r.width / 2) }; };
      box.addEventListener("pointerdown", e => { const a = ang(e); if (a.d < .32) { this.f = null; this.info(); return; } dragging = true; box.setPointerCapture(e.pointerId); this.f = a.f; this.info(); A.haptic(3); });
      box.addEventListener("pointermove", e => { if (!dragging) return; const a = ang(e), n = this.n(), old = Math.floor((this.f || 0) * n); this.f = a.f; if (Math.floor(a.f * n) !== old) A.haptic(2); this.info(); });
      const end = () => { dragging = false; }; box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
      box.addEventListener("wheel", e => { if (!e.ctrlKey && Math.abs(e.deltaY) < 30) return; e.preventDefault(); this.setLv(Math.max(0, Math.min(SC.length - 1, this.lv + (e.deltaY > 0 ? 1 : -1)))); }, { passive: false });
      $("#tmFormT", this.el).onclick = e => { const b = e.target.closest("[data-form]"); if (b) this.setForm(b.dataset.form); };
      $("#tmTabs", this.el).onclick = e => { const b = e.target.closest("[data-tab]"); if (!b) return; this.tab = b.dataset.tab; this.renderTab(); };
      $("#tmPanel", this.el).addEventListener("change", e => { if (e.target.id === "pcCity") { this.city = +e.target.value; this.renderTab(); } });
    },
    n() { const s = SC[this.lv], segs = segsOf(s); return segs ? segs.length : s.sub[0]; },
    setLv(i, init) {
      const prev = this.lv; this.lv = i; this.f = null; this.trans = init || A.rm() ? null : { from: prev, t: performance.now(), dir: i > prev ? 1 : -1 };
      $("#ckR", this.el).value = i; const s = SC[i];
      $("#ckD", this.el).textContent = s.d; $("#ckN", this.el).textContent = s.n; $("#ckG", this.el).textContent = s.gloss;
      this.info(); if (!init) A.haptic(6);
    },
    info() {
      const s = SC[this.lv], p = AS.panchanga(new Date(), K.CITIES[this.city].slice(1, 3)), segs = segsOf(s), n = this.n();
      let read = "";
      if (this.f != null) { if (segs) { const tot = segs.reduce((a, b) => a + b[1], 0); let acc = 0, k = 0; while (k < segs.length - 1 && acc + segs[k][1] < this.f * tot) { acc += segs[k][1]; k++; } read = `<div class="meta" style="color:var(--ice);margin-bottom:8px">Pointer · ${esc(segs[k][0])} · ${esc(dur(segs[k][1] * YR))} · begins after ${esc(dur(acc * YR))}</div>`; } else { const k = Math.floor(this.f * n) + 1; read = `<div class="meta" style="color:var(--ice);margin-bottom:8px">Pointer · ${k} of ${n} · begins after ${esc(dur((k - 1) / n * s.sec))}</div>`; } }
      const h = hereFrac(s.id, p), hereTxt = h != null ? (s.id === "muhurta" ? `Now: kalā ${Math.floor(h * 30) + 1} of 30 in the current muhūrta.` : s.id === "ahoratra" ? `Now: ghaṭikā ${Math.floor(p.ghatika) + 1} of 60 since sunrise at ${esc(K.CITIES[this.city][0])} (muhūrta ${p.muhurta} of 30).` : s.id === "masa" ? `Now: tithi ${p.tithi} — ${esc(p.paksha)} ${esc(p.tithiName)}.` : s.id === "varsha" ? `Now: the Sun is in sidereal ${esc(p.rasi)}.` : s.id === "kali" ? `Tradition: about ${num(Math.floor(AS.kaliYears()), 0)} years of the Kali Yuga have passed.` : s.id === "brahma" ? "Tradition: Brahmā is in the first day of his 51st year." : `Tradition places the present ${Math.round(h * 1000) / 10}% of the way through.`) : "";
      $("#ckInfo", this.el).innerHTML = `${read}<div class="dur">${esc(dur(s.sec))}</div><p class="comp">${s.sub[0]} ${esc(s.sub[1])}.</p>${hereTxt ? `<p class="comp" style="color:var(--gold);margin-top:6px">${hereTxt}</p>` : ""}<div style="margin-top:10px">${ev(s.ev)} <span class="small">${esc(s.src)}</span></div><div class="sci"><b>Measured</b>${esc(s.sci)}</div>${s.note ? `<p class="nt">${esc(s.note)}</p>` : ""}`;
    },
    renderHere() {
      const kali = Math.floor(AS.kaliYears());
      $("#tmHere", this.el).innerHTML = K.NOW_TRAD.map(r => `<div><span>${esc(r[0])}</span><span>${esc(r[1])}</span></div>`).join("") + `<div><span>Kali years elapsed</span><span>about ${num(kali, 0)}</span></div><div><span>Since creation, by this count</span><span>about ${num(1972944000 + kali, 0)} years</span></div><div style="border:0"><span></span><span>${ev("tra")}</span></div>`;
    },
    loop() {
      const step = now => { this.raf = requestAnimationFrame(step); this.draw(now); };
      cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(step);
    },
    draw(now) {
      const cv = this.cv, box = cv.parentNode, S = box.clientWidth; if (!S) return; const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(S * dpr)) { cv.width = cv.height = Math.round(S * dpr); }
      const c = cv.getContext("2d"), C = S / 2, t = A.rm() ? 0 : now / 1000; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, S, S);
      let g = c.createRadialGradient(C, C, 0, C, C, C); g.addColorStop(0, "rgba(232,194,122,.14)"); g.addColorStop(.6, "rgba(120,100,200,.06)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, S, S);
      let k = 1, from = null, dir = 0; if (this.trans) { k = Math.min(1, (now - this.trans.t) / 700); k = 1 - Math.pow(1 - k, 3); from = this.trans.from; dir = this.trans.dir; if (k >= 1) { this.trans = null; from = null; } }
      const R1 = C * .9, R2 = C * .7, R3 = C * .52;
      const ring = (lvl, R, alpha, rot) => {
        if (lvl < 0 || lvl >= SC.length || alpha <= .01) return; const s = SC[lvl], segs = segsOf(s), n = segs ? segs.length : s.sub[0];
        c.save(); c.translate(C, C); c.rotate(rot); c.globalAlpha = alpha;
        c.strokeStyle = "rgba(232,194,122,.35)"; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, R, 0, 6.3); c.stroke(); c.beginPath(); c.arc(0, 0, R - 14, 0, 6.3); c.stroke();
        if (segs) { const tot = segs.reduce((a, b) => a + b[1], 0); let a0 = -Math.PI / 2; segs.forEach(([nm, len, col], i) => { const a1 = a0 + len / tot * Math.PI * 2; c.strokeStyle = col; c.globalAlpha = alpha * (nm === "junction" || nm === "dawn" || nm === "dusk" ? .5 : .9); c.lineWidth = 12; c.beginPath(); c.arc(0, 0, R - 7, a0 + .004, a1 - .004); c.stroke(); if (len / tot > .08 && R > C * .8) { const am = (a0 + a1) / 2; c.save(); c.rotate(am + Math.PI / 2); c.fillStyle = "rgba(246,241,231,.9)"; c.globalAlpha = alpha; c.font = "500 9px Geist Mono, monospace"; c.textAlign = "center"; c.fillText(nm.split(" ")[0].toUpperCase(), 0, -R - 6); c.restore(); } a0 = a1; }); c.globalAlpha = alpha; }
        else { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2, major = n <= 30 || i % (n >= 300 ? 30 : n >= 60 ? 5 : 10) === 0; c.strokeStyle = major ? "rgba(246,241,231,.8)" : "rgba(232,194,122,.45)"; c.lineWidth = major ? 1.2 : .7; c.beginPath(); c.moveTo(Math.cos(a) * (R - (major ? 14 : 8)), Math.sin(a) * (R - (major ? 14 : 8))); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.stroke(); if (major && R > C * .8 && n <= 30 && (n <= 12 || i % (n > 20 ? 5 : 2) === 0)) { c.fillStyle = "rgba(236,230,218,.6)"; c.font = "500 8.5px Geist Mono, monospace"; c.textAlign = "center"; c.fillText(String(i + 1), Math.cos(a + Math.PI / n) * (R - 24), Math.sin(a + Math.PI / n) * (R - 24) + 3); } } }
        c.restore();
      };
      // inner rings (smaller units) spin; their speed shows how many fit
      const lv = this.lv;
      if (from == null) { ring(lv, R1, 1, 0); ring(lv - 1, R2, .75, t * .25); ring(lv - 2, R3, .5, t * 1.2); }
      else if (dir > 0) { ring(lv, R1 + (1 - k) * 40, k, 0); ring(lv - 1, R1 + (R2 - R1) * k, .75 + .25 * (1 - k), t * .25 * k); ring(lv - 2, R2 + (R3 - R2) * k, .5, t * 1.2); }
      else { ring(lv, R2 + (R1 - R2) * k, .75 + .25 * k, 0); ring(lv + 1, R1 + 40 * k, 1 - k, 0); ring(lv - 1, R3 + (R2 - R3) * k, .5 + .25 * k, t * .25); }
      // core
      g = c.createRadialGradient(C, C, 0, C, C, C * .36); g.addColorStop(0, "rgba(10,10,22,1)"); g.addColorStop(.85, "rgba(10,10,22,.96)"); g.addColorStop(1, "rgba(232,194,122,.4)"); c.fillStyle = g; c.beginPath(); c.arc(C, C, C * .36, 0, 6.3); c.fill();
      // you are here
      const p = this._p && now - this._pt < 30000 ? this._p : (this._p = AS.panchanga(new Date(), K.CITIES[this.city].slice(1, 3)), this._pt = now, this._p);
      const h = hereFrac(SC[lv].id, p);
      if (h != null && !this.trans) { const a = h * Math.PI * 2 - Math.PI / 2, x = C + Math.cos(a) * (R1 - 7), y = C + Math.sin(a) * (R1 - 7); g = c.createRadialGradient(x, y, 0, x, y, 16); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.3, "rgba(232,194,122,.6)"); g.addColorStop(1, "rgba(232,194,122,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 16, 0, 6.3); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 3.2, 0, 6.3); c.fill(); c.fillStyle = "rgba(246,241,231,.9)"; c.font = "500 8px Geist Mono, monospace"; c.textAlign = "center"; c.fillText("NOW", C + Math.cos(a) * (R1 + 12), C + Math.sin(a) * (R1 + 12) + 3); }
      if (this.f != null) { const a = this.f * Math.PI * 2 - Math.PI / 2; c.strokeStyle = "#9cc9e8"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(C + Math.cos(a) * C * .38, C + Math.sin(a) * C * .38); c.lineTo(C + Math.cos(a) * (R1 + 4), C + Math.sin(a) * (R1 + 4)); c.stroke(); c.fillStyle = "#9cc9e8"; c.beginPath(); c.arc(C + Math.cos(a) * (R1 + 4), C + Math.sin(a) * (R1 + 4), 4, 0, 6.3); c.fill(); }
    },
    setForm(f, init) {
      this.form = f; $$("#tmFormT button", this.el).forEach(b => b.setAttribute("aria-selected", b.dataset.form === f));
      const N = 120, pts = (k) => Array.from({ length: N }, (_, i) => { const u = i / (N - 1); if (k === "line") return [24 + u * 292, 120]; if (k === "circle") { const a = u * Math.PI * 2 - Math.PI / 2; return [170 + Math.cos(a) * 82, 118 + Math.sin(a) * 82]; } const a = u * Math.PI * 6.2 - Math.PI / 2, r = 10 + u * 84; return [60 + u * 220 + Math.cos(a) * r * .45, 118 + Math.sin(a) * r * .9]; });
      const LBL = { line: [[24, 150, "creation"], [170, 150, "the present"], [316, 150, "an end?"], [170, 66, "Augustine; Big Bang cosmology; the Maya Long Count"]], circle: [[170, 26, "ages return"], [170, 222, "yugas · Jain wheel · 52-year round · Stoic rebirth"]], spiral: [[170, 24, "cycles inside a longer count"], [170, 222, "Maya calendar round within the Long Count · Brahmā’s finite life of repeating days"]] };
      const TXT = { line: "In Augustine’s Christian theology, history runs once from creation to judgement. Modern cosmology also has a beginning, the Big Bang, 13.8 billion years ago. The Maya Long Count counted days in a line from a creation date in 3114 BCE.", circle: "Purāṇic yugas, the Jain wheel of time, the Mexica 52-year round and Stoic cycles of fire and rebirth all describe time that returns, in very different ways and for very different reasons.", spiral: "Many traditions hold both at once: the Maya ran repeating cycles inside the linear Long Count; in Purāṇic cosmology, days of Brahmā repeat, yet Brahmā’s own life of a hundred years has an end. The spiral is KAAL’s picture, not a traditional image." };
      const svg = $("#tmFormS", this.el), target = pts(f), start = this._pts || target, t0 = performance.now(), D = init || A.rm() ? 0 : 700;
      const render = (P, alpha) => { svg.innerHTML = `<defs><linearGradient id="fg" x1="0" x2="1"><stop offset="0" stop-color="#c98f4a"/><stop offset=".5" stop-color="#e8c27a"/><stop offset="1" stop-color="#9cc9e8"/></linearGradient></defs><path d="M${P.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L")}" fill="none" stroke="url(#fg)" stroke-width="2.2" stroke-linecap="round"/>${P.filter((_, i) => i % 12 === 0).map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.4" fill="#f6f1e7"/>`).join("")}<g opacity="${alpha}">${LBL[f].map(([x, y, s]) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="8.5" letter-spacing=".6" fill="#ece6da" fill-opacity=".7">${esc(s.toUpperCase())}</text>`).join("")}</g>`; };
      const step = now => { const k = D ? Math.min(1, (now - t0) / D) : 1, e = 1 - Math.pow(1 - k, 3), P = target.map((p, i) => [start[i][0] + (p[0] - start[i][0]) * e, start[i][1] + (p[1] - start[i][1]) * e]); render(P, e); if (k < 1) requestAnimationFrame(step); else this._pts = target; };
      requestAnimationFrame(step); $("#tmFormX", this.el).innerHTML = esc(TXT[f]) + " " + ev(f === "line" ? "doc" : f === "circle" ? "tra" : "rec");
    },
    renderTab() {
      $$("#tmTabs .chip", this.el).forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === this.tab));
      const P = $("#tmPanel", this.el), T = this.tab;
      if (T === "ideas") P.innerHTML = `<div class="sec" style="margin-top:14px">${K.PHILO.filter(p => p.rg === "SA").map(p => `<div class="idea-card"><div class="meta">${esc(p.who)} · ${esc(p.when)}</div><h4 style="margin-top:4px">${esc(p.big)}${p.deva ? ` <span class="deva" style="color:var(--gold);font-size:1.1rem">${p.deva}</span>` : ""}</h4><p>${esc(p.x)}</p><div style="margin-top:8px">${ev(p.ev)}</div><div class="src">${esc(p.src)}</div></div>`).join("")}${["jain", "buddhist"].map(id => K.TRAD.find(t => t.id === id)).map(t => `<div class="idea-card"><div class="meta">${esc(t.sub)}</div><h4 style="margin-top:4px">${esc(t.t)}</h4><p>${esc(t.x)}</p><div style="margin-top:8px">${ev(t.ev)}</div><div class="src">${esc(t.src)}</div></div>`).join("")}<div class="actions" style="margin:18px 0 0"><button class="btn sm" data-go="ideas">All philosophies ${I.right}</button></div></div>`;
      if (T === "units") { const m = K.INDIA.units[0].rows, v = K.INDIA.units[1].rows, s = K.INDIA.units[2];
        P.innerHTML = `<p class="read pad" style="margin-top:16px">Two classical texts divide the day and night into the same muhūrtas — but disagree about the blink of an eye.</p><div class="ut"><table><thead><tr><th>Unit</th><th>Manusmṛti</th><th>Viṣṇu Purāṇa</th></tr></thead><tbody>${m.map((r, i) => `<tr><td>${esc(r[0])}</td><td class="${r[2] !== v[i][2] ? "diff" : ""}">${esc(r[1])}</td><td class="${r[2] !== v[i][2] ? "diff" : ""}">${esc(v[i][1])}</td></tr>`).join("")}<tr><td>1 nimeṣa is</td><td class="diff">≈ ${num(86400 / 486000, 3)} s</td><td class="diff">≈ ${num(86400 / 405000, 3)} s</td></tr><tr><td>1 muhūrta is</td><td>48 minutes</td><td>48 minutes</td></tr></tbody></table></div><div class="pad" style="margin-top:8px">${ev("tra")}</div>
        <p class="read pad" style="margin-top:22px">The astronomers’ handbook counts upward from the breath instead:</p><div class="ut"><table><thead><tr><th>Unit</th><th>${esc(s.t)}</th><th>Length</th></tr></thead><tbody>${s.rows.map((r, i) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${["4 s", "24 s", "24 min", "≈ 23 h 56 min"][i]}</td></tr>`).join("")}</tbody></table></div><div class="pad" style="margin-top:8px">${ev(s.ev)}</div>`; }
      if (T === "yuga") { const y = K.INDIA.yugas, tot = 4320000; let a0 = -Math.PI / 2, svg = ""; y.forEach(([n, l, c]) => { const a1 = a0 + l / tot * Math.PI * 2, R = 120, r = 78, p = (a, rr) => `${(150 + Math.cos(a) * rr).toFixed(1)} ${(150 + Math.sin(a) * rr).toFixed(1)}`; svg += `<path d="M${p(a0 + .01, r)}L${p(a0 + .01, R)}A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1 - .01, R)}L${p(a1 - .01, r)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 0 ${p(a0 + .01, r)}Z" fill="${c}" fill-opacity=".75"/>`; const am = (a0 + a1) / 2; svg += `<text x="${(150 + Math.cos(am) * 140).toFixed(1)}" y="${(150 + Math.sin(am) * 140 + 3).toFixed(1)}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="9" fill="#ece6da">${esc(n.split(" ")[0].toUpperCase())}</text>`; a0 = a1; });
        const kf = (3888000 + AS.kaliYears()) / tot, ka = kf * Math.PI * 2 - Math.PI / 2;
        P.innerHTML = `<svg class="yuga" viewBox="-10 -10 320 320" role="img" aria-label="The four yugas in the ratio 4 to 3 to 2 to 1">${svg}<circle cx="${(150 + Math.cos(ka) * 99).toFixed(1)}" cy="${(150 + Math.sin(ka) * 99).toFixed(1)}" r="5" fill="#fff"/><text x="150" y="146" text-anchor="middle" font-family="Instrument Serif, serif" font-size="26" fill="#f6f1e7">4,320,000</text><text x="150" y="166" text-anchor="middle" font-family="Geist Mono, monospace" font-size="9" fill="#e8c27a" letter-spacing="1">YEARS · ONE MAHĀYUGA</text></svg>
        <div class="rows" style="margin:12px var(--m) 0">${y.map(r => `<div class="row"><h5 style="color:${r[2]}">${esc(r[0])}</h5><div><p>${num(r[1], 0)} years</p></div></div>`).join("")}</div>
        <div class="cmp" style="margin-top:18px"><div class="k">${esc(K.INDIA.dayOfGods[0])}</div><p>${esc(K.INDIA.dayOfGods[1])}</p><div style="margin-top:8px">${ev(K.INDIA.dayOfGods[2])}</div></div>
        <div class="sec" style="margin-top:22px"><div class="meta">Interpretations differ</div>${K.INDIA.interp.map(r => `<div class="idea-card"><h4>${esc(r[0])}</h4><p>${esc(r[1])}</p><div style="margin-top:8px">${ev(r[2])}</div></div>`).join("")}</div>`; }
      if (T === "cal") P.innerHTML = `<div class="sec" style="margin-top:14px">${K.INDIA.cal.map(r => `<div class="idea-card"><h4>${esc(r[0])}</h4><p>${esc(r[1])}</p><div style="margin-top:8px">${ev(r[2])}</div></div>`).join("")}<div class="actions" style="margin:18px 0 0">${["vikram", "shaka", "tamil", "bengali", "nanakshahi"].map(id => `<button class="btn sm" data-go="calendars-${id}">${esc(K.CALS.find(c => c.id === id).name)}</button>`).join("")}</div></div>`;
      if (T === "astro") P.innerHTML = `<div class="astro-line" style="margin-top:22px">${this.astroHTML}</div><div class="actions"><button class="btn sm" data-go="world-ujjain">Visit Ujjain, 505 CE ${I.right}</button><button class="btn sm" data-go="world-jaipur">Visit Jaipur, 1734 ${I.right}</button></div>`;
      if (T === "panc") { const city = K.CITIES[this.city], now = new Date(), p = AS.panchanga(now, city.slice(1, 3)), tz = city[3], tf = ms => ms ? new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }) : "—";
        const k = Math.cos(p.elong * Math.PI / 180), wx = p.waxing, moon = `<svg viewBox="-36 -36 72 72"><circle r="30" fill="#151a26"/><path d="M0 -30A30 30 0 0 ${wx ? 1 : 0} 0 30A${(Math.abs(k) * 30).toFixed(1)} 30 0 0 ${(k > 0) === wx ? 0 : 1} 0 -30Z" fill="#e8ecf4"/><circle r="30" fill="none" stroke="rgba(232,194,122,.5)"/></svg>`;
        const wd = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: tz }).format(now), wi = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].indexOf(wd);
        P.innerHTML = `<div class="panc"><div class="ph">${moon}<div><span>Pañcāṅga · the five limbs · now</span><b>${esc(p.paksha)} ${esc(p.tithiName)}</b><span style="color:var(--ink3)">${esc(p.month.adhika ? "Adhika " : "")}${esc(p.month.name)} · ${Math.round(p.illum * 100)}% lit</span></div></div>
        <div style="margin-top:14px"><select class="sel" id="pcCity" aria-label="Place">${K.CITIES.map((c, i) => `<option value="${i}"${i === this.city ? " selected" : ""}>${esc(c[0])}</option>`).join("")}</select></div>
        <dl><div><dt>Tithi</dt><dd>${p.tithi} · ${esc(p.tithiName)}<small>${esc(p.paksha)} pakṣa · ends in about ${num(p.tithiLeft * 24, 1)} h</small></dd></div><div><dt>Vāra</dt><dd>${esc(AS.VARA[wi])}<small>Day of ${esc(AS.VARA_EN[wi])} · ${esc(wd)} in ${esc(city[0])}</small></dd></div><div><dt>Nakṣatra</dt><dd>${esc(p.nak)}<small>Moon’s lunar mansion, ${p.nakI + 1} of 27</small></dd></div><div><dt>Yoga</dt><dd>${esc(p.yoga)}<small>From Sun + Moon longitude</small></dd></div><div><dt>Karaṇa</dt><dd>${esc(p.karana)}<small>Half of a tithi</small></dd></div><div><dt>Lunar month</dt><dd>${esc(p.month.adhika ? "Adhika " : "")}${esc(p.month.name)}<small>Amānta (new-moon) reckoning</small></dd></div><div><dt>Sun · Moon</dt><dd>${esc(p.rasi)} · ${esc(p.moonRasi)}<small>Sidereal signs (Lahiri)</small></dd></div><div><dt>Sunrise · sunset</dt><dd>${tf(p.rise)} · ${tf(p.set)}<small>Muhūrta ${p.muhurta || "—"} of 30 since sunrise</small></dd></div></dl>
        <p class="small" style="margin-top:16px">${ev("com")} Computed in your browser for this moment, from the positions of the Sun and Moon (Meeus) with the Lahiri ayanāṃśa. Printed almanacs name the day by the tithi at local sunrise and may use other rules, so they can differ.</p></div>`; }
    }
  });

  /* ================= PHILOSOPHIES ================= */
  const ORDER = ["kala", "akala", "gita", "nyaya", "kshana", "jaindravya", "yoga", "advaita", "T:india", "T:jain", "T:buddhist", "flux", "plato", "aristotle", "T:greek", "season", "augustine", "ashari", "T:meso", "T:egypt", "newton", "kant", "bergson", "mctaggart", "einstein", "arrow", "hopi", "T:maya", "T:mexica"];
  const RG = { india: "SA", jain: "SA", buddhist: "SA", greek: "EU", meso: "AW", egypt: "AW", maya: "AM", mexica: "AM" };
  const GL = [["70%", "28%", "rgba(185,168,230,.18)"], ["25%", "70%", "rgba(232,194,122,.14)"], ["80%", "75%", "rgba(156,201,232,.14)"], ["30%", "25%", "rgba(201,143,74,.14)"]];
  A.register("ideas", {
    init() {
      this.rg = "all";
      this.items = ORDER.map(k => { if (k.startsWith("T:")) { const t = K.TRAD.find(x => x.id === k.slice(2)); return { id: t.id, big: t.t, who: t.sub, when: "", x: t.x, ev: t.ev, src: t.src, rg: RG[t.id] }; } return K.PHILO.find(p => p.id === k); });
      this.el.innerHTML = `<div class="bar" id="idBar"><button class="ib" data-act="back" aria-label="Back">${I.back}</button><span class="bt">Philosophies</span><button class="ib" data-act="search" aria-label="Search">${I.search}</button></div><div class="idea-filter"><div class="chips" id="idRg" role="group" aria-label="Region">${[["all", "All"], ["SA", "India"], ["EU", "Europe"], ["AW", "West Asia & Africa"], ["AM", "Americas"]].map(([k, n]) => `<button class="chip" data-rg="${k}" aria-pressed="${k === "all"}">${n}</button>`).join("")}</div></div><div class="idea-deck" id="idDeck"></div>`;
      $("#idRg", this.el).onclick = e => { const b = e.target.closest("[data-rg]"); if (!b) return; this.rg = b.dataset.rg; $$("#idRg .chip", this.el).forEach(x => x.setAttribute("aria-pressed", x === b)); this.render(); };
      this.render();
    },
    render() {
      const list = this.items.filter(p => this.rg === "all" || p.rg === this.rg), n = list.length;
      $("#idDeck", this.el).innerHTML = `<section class="slide"><div class="glow" style="--gx:50%;--gy:40%;--gc:rgba(185,168,230,.22)"></div><div class="who">${n} ideas · from the Vedas to relativity</div><h2>Philosophies of time</h2><p class="x">What is time? A substance, a moving image of eternity, a stretching of the mind, a form of our perception, a dimension of spacetime? Scroll through answers from many traditions — each labelled by how we know it.</p><div class="foot"><span class="meta">Scroll ↓</span></div></section>` +
        list.map((p, i) => { const [gx, gy, gc] = GL[i % 4], key = "idea:" + p.id; return `<section class="slide" id="idea-${p.id}"><div class="glow" style="--gx:${gx};--gy:${gy};--gc:${gc}"></div><span class="count">${String(i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}</span><div class="who">${esc(p.who)}${p.when ? ` <em>· ${esc(p.when)}</em>` : ""}</div><h2>${esc(p.big)}</h2>${p.deva ? `<div class="dv">${p.deva}</div>` : ""}${p.quote ? `<blockquote>${esc(p.quote)}<small>${esc(p.who)}, ${esc(p.qsrc)}</small></blockquote>` : ""}<p class="x">${esc(p.x)}</p><div class="foot">${ev(p.ev)}${A.saveBtn({ key, title: p.big, sub: p.who, kind: "Idea" })}</div><div class="src">${esc(p.src)}</div></section>`; }).join("");
      $("#idDeck", this.el).scrollTop = 0;
    },
    enter(params) { A.addRecent({ route: "ideas", title: "Philosophies of time", sub: "Ideas" }); const id = params[0]; if (id) { if (this.rg !== "all") { this.rg = "all"; $$("#idRg .chip", this.el).forEach(x => x.setAttribute("aria-pressed", x.dataset.rg === "all")); this.render(); } setTimeout(() => { const s = $("#idea-" + id, this.el); if (s) $("#idDeck", this.el).scrollTop = s.offsetTop; }, 60); } }
  });

  /* ================= CALENDARS ================= */
  A.register("calendars", {
    init() {
      this.date = new Date();
      this.el.innerHTML = `<div class="bar" id="caBar"><button class="ib" data-act="back" aria-label="Back">${I.back}</button><span class="bt">Cultures</span><button class="ib" data-act="search" aria-label="Search">${I.search}</button></div><div class="scroll" id="caScroll"><header class="head"><div class="eyebrow">Eighteen ways to name a day</div><h1 class="t-xl">Calendars of the world</h1><p class="sub">The same day, counted by the Sun, the Moon, both, or neither. Tap a calendar to see how it works and how KAAL computes it.</p><div class="cal-date"><input type="date" id="caD" aria-label="Choose a date"><button class="btn sm" id="caT">Today</button></div></header><div id="caList"></div></div>`;
      const sc = $("#caScroll", this.el); sc.addEventListener("scroll", () => $("#caBar", this.el).classList.toggle("solid", sc.scrollTop > 40), { passive: true });
      $("#caD", this.el).addEventListener("change", e => { if (!e.target.value) return; const [y, m, d] = e.target.value.split("-").map(Number); const dt = new Date(2000, m - 1, d, 12); dt.setFullYear(y); this.date = dt; this.render(); });
      $("#caT", this.el).onclick = () => { this.date = new Date(); this.render(); };
      $("#caList", this.el).addEventListener("click", e => { const b = e.target.closest("[data-cal]"); if (b) this.open(b.dataset.cal); });
      this.render();
    },
    render() {
      const d = this.date, out = AS.calendars(d), p = AS.panchanga(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 6)));
      const doy = (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5;
      const iso = `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; $("#caD", this.el).value = iso;
      const frac = c => { if (["hijri", "hebrew", "chinese", "vikram"].includes(c.id)) return p.elong / 360; if (c.id === "tzolkin") return ((+(out.tzolkin[1].match(/\d+/) || [0])[0]) - 1) / 260; if (c.id === "haab") return ((+(out.haab[1].match(/\d+/) || [0])[0]) - 1) / 365; if (c.id === "tamil") return p.sidSun / 360; return doy / 365.25; };
      const ring = c => { const f = frac(c), a = f * Math.PI * 2 - Math.PI / 2; let s = ""; c.rings.forEach(([n], i) => { const R = 26 - i * 7.5; s += `<circle cx="29" cy="29" r="${R}" fill="none" stroke="rgba(156,201,232,.18)"/>`; const m = Math.min(n, 60); for (let k = 0; k < m; k++) { const b = k / m * Math.PI * 2 - Math.PI / 2; s += `<line x1="${(29 + Math.cos(b) * (R - 2)).toFixed(1)}" y1="${(29 + Math.sin(b) * (R - 2)).toFixed(1)}" x2="${(29 + Math.cos(b) * R).toFixed(1)}" y2="${(29 + Math.sin(b) * R).toFixed(1)}" stroke="rgba(236,230,218,${i ? .25 : .5})" stroke-width=".6"/>`; } }); return `<svg class="ring" viewBox="0 0 58 58" aria-hidden="true">${s}<circle cx="${(29 + Math.cos(a) * 26).toFixed(1)}" cy="${(29 + Math.sin(a) * 26).toFixed(1)}" r="3" fill="#e8c27a"/><circle cx="29" cy="29" r="2" fill="#9cc9e8"/></svg>`; };
      let g = null; $("#caList", this.el).innerHTML = K.CALS.map(c => { let h = ""; if (c.grp !== g) { g = c.grp; h = `<div class="cal-grp">${esc(g)}</div>`; } const o = out[c.id] || ["—", ""]; return h + `<button class="cal" data-cal="${c.id}">${ring(c)}<span><span class="nat">${esc(c.native)}</span><b>${esc(c.name)}</b><span class="v" style="display:block">${esc(o[0])}</span><span class="v2" style="display:block">${esc(o[1])}</span></span>${I.right}</button>`; }).join("") + `<p class="small pad" style="margin-top:22px">${ev("com")} Dates are computed in your browser. Where communities fix dates by sighting the Moon or by local almanacs, the day can differ by one.</p>`;
    },
    open(id) {
      const c = K.CALS.find(x => x.id === id); if (!c) return; const o = AS.calendars(this.date)[id] || ["", ""], ep = K.EPOCHS[id];
      A.openSheet(c.grp, `<div class="story-d" style="font-family:var(--deva),var(--serif);letter-spacing:0;font-size:1rem">${esc(c.native)}</div><h3 class="story-h">${esc(c.name)}</h3><div class="story-meta">${c.type.map(t => `<span class="chip" style="min-height:28px">${esc(t)}</span>`).join("")}</div>
        <div class="cmp" style="margin:16px 0 0"><div class="k">${esc(this.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }))}</div><p style="font-family:var(--display);font-size:1.5rem">${esc(o[0])}</p><p class="small">${esc(o[1])}</p></div>
        <div class="rows" style="margin-top:16px"><div class="row"><h5>Structure</h5><div><p>${esc(c.struct)}</p></div></div>${ep ? `<div class="row"><h5>Epoch</h5><div><p><b style="font-family:var(--mono);font-size:.86rem;color:var(--gold)">${esc(ep[0])}</b> — ${esc(ep[1])}</p>${ev(ep[2])}</div></div>` : ""}<div class="row"><h5>Festivals</h5><div><p>${esc(c.fest)}</p></div></div><div class="row"><h5>How KAAL computes it</h5><div><p>${esc(c.conv)}</p>${ev(c.ev)}</div></div></div>
        <div class="actions" style="margin:16px 0 0">${A.saveBtn({ key: "cal:" + id, title: c.name, sub: c.native, kind: "Calendar" })}</div>`);
    },
    enter(params) { A.addRecent({ route: "calendars", title: "Calendars of the world", sub: "Cultures" }); if (params[0]) setTimeout(() => this.open(params[0]), 200); }
  });

  /* ================= INSTRUMENTS ================= */
  const SIM = {
    sundial(t) { const a = Math.PI * (1 - t), sx = 170 + Math.cos(a) * 140, sy = 150 - Math.sin(a) * 110, h = Math.min(12, Math.floor(t * 12) + 1), sh = Math.PI - a; let lines = ""; for (let i = 0; i <= 12; i++) { const b = Math.PI * i / 12; lines += `<line x1="170" y1="232" x2="${(170 + Math.cos(b) * 120).toFixed(1)}" y2="${(232 + Math.sin(b) * 38).toFixed(1)}" stroke="#e8c27a" stroke-opacity=".35"/>`; }
      return { svg: `<defs><radialGradient id="sg"><stop offset="0" stop-color="#fff4d6"/><stop offset="1" stop-color="#ffcc80" stop-opacity="0"/></radialGradient></defs><path d="M30 150 Q170 -40 310 150" fill="none" stroke="#e8c27a" stroke-opacity=".2" stroke-dasharray="3 5"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="34" fill="url(#sg)"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="10" fill="#fff4d6"/><ellipse cx="170" cy="232" rx="130" ry="42" fill="#1b1d2e" stroke="#e8c27a" stroke-opacity=".5"/>${lines}<line x1="170" y1="232" x2="${(170 + Math.cos(sh) * 115).toFixed(1)}" y2="${(232 + Math.abs(Math.sin(sh)) * 36).toFixed(1)}" stroke="#05060b" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M170 232 L170 176 L176 232Z" fill="#c98f4a"/>`, read: `Seasonal hour ${h} of 12` }; },
    water(t) { const top = 70, bot = 230, lvl = top + 10 + (bot - top - 20) * t; let m = ""; for (let i = 0; i <= 12; i++) { const y = top + 10 + (bot - top - 20) * i / 12; m += `<line x1="${120 + (y - top) * .18}" y1="${y}" x2="${132 + (y - top) * .18}" y2="${y}" stroke="#e8c27a" stroke-opacity=".6"/>`; }
      const L = (y) => 110 + (y - top) * .18, R = y => 230 - (y - top) * .18;
      return { svg: `<path d="M${L(lvl)} ${lvl} L${L(bot)} ${bot} L${R(bot)} ${bot} L${R(lvl)} ${lvl}Z" fill="#3a6fb0" fill-opacity=".55"/><path d="M100 ${top}L${L(bot)} ${bot}L${R(bot)} ${bot}L240 ${top}" fill="none" stroke="#e8c27a" stroke-width="2"/>${m}<path d="M${R(bot) - 4} ${bot - 8}h26v4h-26z" fill="#c98f4a"/>${t < .99 ? `<circle class="drip" cx="${R(bot) + 24}" cy="${bot + 6 + (Date.now() / 6 % 40)}" r="2.6" fill="#7fb0f0"/>` : ""}<ellipse cx="${R(bot) + 24}" cy="272" rx="26" ry="5" fill="#3a6fb0" fill-opacity=".4"/>`, read: `Hour ${Math.min(12, Math.floor(t * 12) + 1)} of the night · water falling` }; },
    ghati(t) { const sink = t > .96, by = sink ? 200 : 150 + t * 18; return { svg: `<rect x="60" y="140" width="220" height="110" rx="10" fill="#1d3a66" fill-opacity=".6" stroke="#e8c27a" stroke-opacity=".5"/><path d="M60 150h220" stroke="#9cc9e8" stroke-opacity=".5"/><g transform="translate(170 ${by})"><path d="M-46 0 A46 34 0 0 0 46 0Z" fill="#c98f4a"/><path d="M${-46 + 46 * (1 - Math.min(1, t))} ${0}" /><clipPath id="gb"><path d="M-46 0 A46 34 0 0 0 46 0Z"/></clipPath><rect x="-46" y="${32 - 32 * Math.min(1, t)}" width="92" height="40" fill="#5f9ae0" clip-path="url(#gb)"/><circle cx="0" cy="33" r="1.6" fill="#fff"/></g>${sink ? `<circle cx="290" cy="80" r="22" fill="none" stroke="#e8c27a"/><text x="290" y="84" text-anchor="middle" font-family="Geist Mono" font-size="9" fill="#e8c27a">GONG</text>` : ""}`, read: sink ? "One ghaṭī has passed — 24 minutes. Empty it and float it again." : `${num(t * 24, 1)} of 24 minutes · the bowl fills through its tiny hole` }; },
    candle(t) { const h = 170 * (1 - t * .92), y0 = 250 - h; let m = ""; for (let i = 1; i < 4; i++) m += `<line x1="150" y1="${250 - 170 * i / 4}" x2="190" y2="${250 - 170 * i / 4}" stroke="#c98f4a" stroke-width="2"/>`; const fl = 1 + .08 * Math.sin(Date.now() / 90);
      return { svg: `<rect x="150" y="${y0}" width="40" height="${h}" rx="3" fill="#efe2c4"/><g opacity=".85">${m}</g><rect x="150" y="80" width="40" height="${Math.max(0, y0 - 80)}" fill="#05060b"/><line x1="170" y1="${y0}" x2="170" y2="${y0 - 8}" stroke="#222" stroke-width="2"/><ellipse cx="170" cy="${y0 - 20}" rx="${8 * fl}" ry="${16 * fl}" fill="#ffcf70"/><ellipse cx="170" cy="${y0 - 16}" rx="3.5" ry="8" fill="#fff"/><circle cx="170" cy="${y0 - 18}" r="60" fill="#ffcf70" opacity=".08"/><rect x="120" y="250" width="100" height="10" rx="3" fill="#c98f4a"/>`, read: `${num(t * 4, 1)} of 4 hours — Asser’s candles each burned for four` }; },
    incense(t) { const pts = []; let x = 70, y = 70, s = 200, d = 0; const path = [[x, y]]; while (s > 20) { const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]]; x += dirs[d % 4][0] * s; y += dirs[d % 4][1] * s; path.push([x, y]); if (d % 2) s -= 30; d++; }
      const segs = path.slice(1).map((p, i) => [path[i], p]), lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])), tot = lens.reduce((a, b) => a + b, 0); let rem = t * tot, burned = `M${path[0][0]} ${path[0][1]}`, ember = path[0];
      for (let i = 0; i < segs.length && rem > 0; i++) { const f = Math.min(1, rem / lens[i]), [a, b] = segs[i]; ember = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; burned += `L${ember[0]} ${ember[1]}`; rem -= lens[i]; }
      return { svg: `<rect x="50" y="50" width="240" height="240" rx="12" fill="#1a1612" stroke="#c98f4a" stroke-opacity=".5"/><path d="M${path.map(p => p.join(" ")).join("L")}" fill="none" stroke="#6b4a2a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${burned}" fill="none" stroke="#9a948a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${ember[0]}" cy="${ember[1]}" r="7" fill="#ff7a2a"/><circle cx="${ember[0]}" cy="${ember[1]}" r="18" fill="#ff7a2a" opacity=".25"/>`, read: `${Math.round(t * 100)}% of the trail burned` }; },
    hourglass(t) { const top = 60 * (1 - t), bot = 60 * t; return { svg: `<path d="M120 50h100v8c0 40-38 54-44 92 6 38 44 52 44 92v8H120v-8c0-40 38-54 44-92-6-38-44-52-44-92z" fill="rgba(156,201,232,.08)" stroke="#e8c27a" stroke-width="1.5"/><path d="M${170 - top * .8} ${140 - top}Q170 ${150 - top * .2} ${170 + top * .8} ${140 - top}L170 148Z" fill="#e0b36a"/>${t > 0 && t < 1 ? `<line x1="170" y1="150" x2="170" y2="${242 - bot}" stroke="#e0b36a" stroke-width="1.4"/>` : ""}<path d="M${170 - bot * 1.1} 246Q170 ${246 - bot * 1.3} ${170 + bot * 1.1} 246Z" fill="#e0b36a"/><rect x="108" y="40" width="124" height="10" rx="3" fill="#c98f4a"/><rect x="108" y="250" width="124" height="10" rx="3" fill="#c98f4a"/>`, read: `${Math.round(t * 100)}% of the interval run` }; },
    astrolabe(t) { const r = t * 360; let ticks = ""; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; ticks += `<line x1="${(170 + Math.cos(a) * 104).toFixed(1)}" y1="${(160 + Math.sin(a) * 104).toFixed(1)}" x2="${(170 + Math.cos(a) * (i % 3 ? 98 : 92)).toFixed(1)}" y2="${(160 + Math.sin(a) * (i % 3 ? 98 : 92)).toFixed(1)}" stroke="#e8c27a" stroke-width=".8"/>`; }
      return { svg: `<circle cx="170" cy="160" r="112" fill="#2a2110" stroke="#e8c27a" stroke-width="2"/>${ticks}<circle cx="170" cy="160" r="88" fill="#1a150c"/><ellipse cx="170" cy="182" rx="66" ry="44" fill="none" stroke="#e8c27a" stroke-opacity=".3"/><path d="M106 160h128M170 72v176" stroke="#e8c27a" stroke-opacity=".25"/><g transform="rotate(${r.toFixed(1)} 170 160)" fill="none" stroke="#f0d08e" stroke-width="1.6"><circle cx="182" cy="160" r="54"/><circle cx="170" cy="160" r="24"/><path d="M170 136L190 110M150 150L118 124M196 172l34 6M156 182l-20 30M182 186l10 34"/><g fill="#fff6dc" stroke="none"><circle cx="190" cy="110" r="3"/><circle cx="118" cy="124" r="3"/><circle cx="230" cy="178" r="3"/><circle cx="136" cy="212" r="3"/><circle cx="192" cy="220" r="3"/></g></g><circle cx="170" cy="40" r="10" fill="none" stroke="#e8c27a" stroke-width="2"/>`, read: `Rete turned ${Math.round(r)}° — about ${num(r / 15, 1)} hours of the sky’s turning` }; },
    samrat(t) { const a = Math.PI * (.08 + t * .84), edge = 70 + t * 200; let q = ""; for (let i = 0; i <= 12; i++) { const x = 70 + i * 200 / 12; q += `<line x1="${x}" y1="236" x2="${x}" y2="${i % 3 ? 242 : 248}" stroke="#e8c27a"/>`; }
      return { svg: `<path d="M60 250 Q170 214 280 250" fill="none" stroke="#e8c27a" stroke-width="2"/>${q}<path d="M150 250 L150 60 L230 250Z" fill="#c98f4a" fill-opacity=".8"/><path d="M150 60 L230 250" stroke="#f0d08e" stroke-width="1"/><circle cx="${170 + Math.cos(Math.PI - a) * 150}" cy="${170 - Math.sin(a) * 120}" r="11" fill="#fff4d6"/><line x1="${edge}" y1="226" x2="${edge}" y2="250" stroke="#05060b" stroke-width="5"/><path d="M${Math.min(150, edge)} 250 L${Math.max(150, edge)} 250" stroke="#05060b" stroke-width="7" opacity=".7"/>`, read: `Local solar time ≈ ${String(6 + Math.floor(t * 12)).padStart(2, "0")}:${String(Math.floor(t * 720) % 60).padStart(2, "0")}` }; },
    verge(t) { const teeth = 15, step = Math.floor(t * 60), ang = step * (360 / teeth) / 4, swing = Math.sin(t * 60 * Math.PI) * 24; let g = ""; for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2; g += `<path d="M${(170 + Math.cos(a) * 70).toFixed(1)} ${(190 + Math.sin(a) * 70).toFixed(1)}L${(170 + Math.cos(a + .14) * 84).toFixed(1)} ${(190 + Math.sin(a + .14) * 84).toFixed(1)}L${(170 + Math.cos(a + .21) * 70).toFixed(1)} ${(190 + Math.sin(a + .21) * 70).toFixed(1)}" fill="#e8c27a"/>`; }
      return { svg: `<g transform="rotate(${ang} 170 190)"><circle cx="170" cy="190" r="70" fill="#2a2110" stroke="#e8c27a"/>${g}<circle cx="170" cy="190" r="8" fill="#e8c27a"/></g><g transform="rotate(${swing.toFixed(1)} 170 60)"><line x1="170" y1="60" x2="170" y2="110" stroke="#f0d08e" stroke-width="3"/><line x1="70" y1="60" x2="270" y2="60" stroke="#f0d08e" stroke-width="4"/><circle cx="76" cy="60" r="9" fill="#c98f4a"/><circle cx="264" cy="60" r="9" fill="#c98f4a"/><path d="M162 100h-10v8h10zM178 92h10v8h-10z" fill="#f0d08e"/></g><path d="M300 190v${40 + t * 60}" stroke="#9cc9e8" stroke-width="1"/><rect x="290" y="${230 + t * 60}" width="20" height="26" fill="#9cc9e8" fill-opacity=".6"/>`, read: `${step} ticks — the crown wheel advances one tooth at a time` }; }
  };
  A.register("instruments", {
    init() {
      this.t = {};
      this.el.innerHTML = `<div class="bar" id="inBar"><button class="ib" data-act="back" aria-label="Back">${I.back}</button><span class="bt">Discoveries</span><button class="ib" data-act="search" aria-label="Search">${I.search}</button></div><div class="scroll" id="inScroll"><header class="head"><div class="eyebrow">Nine instruments of time</div><h1 class="t-xl">Discoveries</h1><p class="sub">Shadows, water, fire, sand, stars and gears. Drag each instrument to make time pass.</p></header>
        <div class="inst-deck" id="inDeck">${K.INSTR.map(x => { const w = x.w && A.W(x.w); return `<article class="inst" id="inst-${x.id}"><div class="stagebox"><svg viewBox="0 0 340 300" data-sim="${x.id}" role="img" aria-label="${esc(x.n)}"></svg><div class="hint">${esc(x.hint)}</div></div><input type="range" min="0" max="1000" value="300" data-simr="${x.id}" aria-label="Time passing on the ${esc(x.n)}" style="margin-top:6px"><div class="meta" data-simt="${x.id}" style="text-align:center;color:var(--ice)"></div><div class="k">${esc(x.sub)}</div><h3>${esc(x.n)}</h3><div class="rows" style="margin-top:14px">${[["Mechanism", x.mech], ["Origin", x.origin], ["Use", x.use], ["Limits", x.limits], ["Evidence", x.evidence]].map(r => `<div class="row"><h5>${r[0]}</h5><div><p>${esc(r[1])}</p></div></div>`).join("")}</div><div class="actions" style="margin:14px 0 0">${ev(x.ev)}${A.saveBtn({ key: "inst:" + x.id, title: x.n, sub: x.sub, kind: "Instrument" })}${w ? `<button class="btn sm" data-go="world-${w.id}-4">${esc(w.title)} ${I.right}</button>` : ""}</div></article>`; }).join("")}</div>
        <div class="inst-nav"><button class="ib" data-in="-1" aria-label="Previous instrument">${I.left}</button><div class="galnav" style="margin:0"><div class="dots" id="inDots">${K.INSTR.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div></div><button class="ib" data-in="1" aria-label="Next instrument">${I.right}</button></div></div>`;
      const deck = $("#inDeck", this.el);
      K.INSTR.forEach(x => this.set(x.id, .3));
      deck.addEventListener("scroll", () => { const i = Math.round(deck.scrollLeft / deck.clientWidth); $$("#inDots i", this.el).forEach((d, k) => d.classList.toggle("on", k === i)); }, { passive: true });
      $$("[data-in]", this.el).forEach(b => b.onclick = () => deck.scrollBy({ left: deck.clientWidth * +b.dataset.in, behavior: A.rm() ? "auto" : "smooth" }));
      this.el.addEventListener("input", e => { const r = e.target.closest("[data-simr]"); if (r) this.set(r.dataset.simr, +r.value / 1000); });
      $$("[data-sim]", this.el).forEach(svg => { let x0 = null, t0 = 0; svg.addEventListener("pointerdown", e => { svg.setPointerCapture(e.pointerId); x0 = e.clientX; t0 = this.t[svg.dataset.sim]; }); svg.addEventListener("pointermove", e => { if (x0 == null) return; const w = svg.getBoundingClientRect().width; this.set(svg.dataset.sim, Math.max(0, Math.min(1, t0 + (e.clientX - x0) / w))); }); const up = () => x0 = null; svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up); });
      const sc = $("#inScroll", this.el); sc.addEventListener("scroll", () => $("#inBar", this.el).classList.toggle("solid", sc.scrollTop > 40), { passive: true });
    },
    set(id, t) { this.t[id] = t; const r = SIM[id](t); const svg = $(`[data-sim="${id}"]`, this.el); svg.innerHTML = r.svg; $(`[data-simt="${id}"]`, this.el).textContent = r.read; const rng = $(`[data-simr="${id}"]`, this.el); if (+rng.value !== Math.round(t * 1000)) rng.value = Math.round(t * 1000); },
    enter(params) {
      A.addRecent({ route: "instruments", title: "Instruments of time", sub: "Discoveries" });
      if (params[0]) setTimeout(() => { const el = $("#inst-" + params[0], this.el), deck = $("#inDeck", this.el); if (el) deck.scrollTo({ left: el.offsetLeft - deck.offsetLeft, behavior: "auto" }); }, 80);
      cancelAnimationFrame(this.raf); const tick = () => { this.raf = requestAnimationFrame(tick); if (A.rm()) return; ["water", "candle"].forEach(id => { if (this.t[id] != null) { const r = SIM[id](this.t[id]); $(`[data-sim="${id}"]`, this.el).innerHTML = r.svg; } }); }; this.raf = requestAnimationFrame(tick);
    },
    leave() { cancelAnimationFrame(this.raf); }
  });
})();
