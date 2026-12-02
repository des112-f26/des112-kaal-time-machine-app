/* =====================================================================
   KAAL · home — the universe, and the procession of worlds
   ===================================================================== */
(() => {
  const A = KAAL.app, K = KAAL, { $, $$, esc, I, st } = A, U = K.universe;
  const ROUTE = { time: "time", worlds: "worlds", ideas: "ideas", atlas: "atlas", calendars: "calendars", timeline: "timeline", instruments: "instruments" };
  const intro = { get done() { try { return sessionStorage.getItem("kaal8.intro") === "1"; } catch (e) { return true; } }, set done(v) { try { sessionStorage.setItem("kaal8.intro", v ? "1" : "0"); } catch (e) {} } };
  let launched = null;

  A.register("universe", {
    init() {
      U.mount($("#cosmos"));
      const box = $("#uLabels");
      box.innerHTML = U.DEST.map((d, i) => `<button class="u-lab${d.kind === "kala" ? " c" : ""}" data-dest="${d.id}" style="transition-delay:${.15 + i * .12}s"><b>${esc(d.name)}</b><span>${esc(d.sub)}</span></button>`).join("");
      const place = () => { const r = this.el.getBoundingClientRect(), w = this.el.offsetWidth, h = this.el.offsetHeight, m = Math.min(w, h), s = Math.min(1.25, Math.max(.72, m / 390)); U.DEST.forEach(d => { const b = $(`[data-dest="${d.id}"]`, box); if (!b) return; const off = d.kind === "kala" ? d.r * s * 1.62 : d.kind === "comet" ? d.r * s * 1.8 + 4 : d.r * s + 8; let x = d.x * w; x = Math.max(70, Math.min(w - 70, x)); b.style.left = x + "px"; b.style.top = (d.y * h + off) + "px"; }); };
      new ResizeObserver(place).observe(this.el); place();
      box.addEventListener("click", e => { const b = e.target.closest("[data-dest]"); if (b) this.launch(b.dataset.dest); });
      $("#cosmos").addEventListener("click", e => { if (!this.el.classList.contains("ready")) return; const r = e.currentTarget.getBoundingClientRect(), sc = r.width / e.currentTarget.offsetWidth, d = U.hit((e.clientX - r.left) / sc, (e.clientY - r.top) / sc); if (d) this.launch(d.id); });
      $("#uEnter").onclick = () => this.reveal();
    },
    enter(params, from) {
      U.start();
      if (!intro.done && !from) this.play();
      else { this.el.classList.add("play", "ready"); U.intro = 1; U.bodies = 1; $("#nav").classList.remove("hide"); if (launched && from && from !== "universe") U.arrive(launched); }
      this.foot();
    },
    leave() { setTimeout(() => U.stop(), 500); },
    play() {
      $("#nav").classList.add("hide"); this.el.classList.remove("play", "ready"); U.bodies = 0; U.intro = 0;
      if (A.rm()) { U.intro = 1; this.el.classList.add("play"); return; }
      const t0 = performance.now(), D = 3400; const tick = now => { const k = Math.min(1, (now - t0) / D); U.intro = 1 - Math.pow(1 - k, 2); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      requestAnimationFrame(() => requestAnimationFrame(() => this.el.classList.add("play")));
      setTimeout(() => { if (!this.el.classList.contains("ready")) $("#uEnter").focus({ preventScroll: true }); }, 3200);
    },
    reveal() {
      intro.done = true; A.haptic(12); this.el.classList.add("ready"); $("#nav").classList.remove("hide");
      if (A.rm()) { U.bodies = 1; return; }
      const t0 = performance.now(); const tick = now => { const k = Math.min(1, (now - t0) / 1400); U.bodies = k * k * (3 - 2 * k); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    },
    replay() { intro.done = false; launched = null; this.el.classList.remove("play", "ready"); if (A.cur === "universe") this.play(); },
    launch(id) {
      if (!ROUTE[id]) return; launched = id; A.haptic(10);
      const d = U.DEST.find(x => x.id === id), w = this.el.offsetWidth, h = this.el.offsetHeight, warp = $("#warp");
      warp.style.setProperty("--wx", (d.x * 100) + "%"); warp.style.setProperty("--wy", (d.y * 100) + "%"); warp.style.setProperty("--wc", d.col);
      if (!A.rm()) { warp.classList.remove("go"); void warp.offsetWidth; warp.classList.add("go"); setTimeout(() => warp.classList.remove("go"), 1000); }
      U.zoomTo(id, () => A.go(ROUTE[id]));
    },
    foot() {
      const f = $("#uFoot"), l = st.last, now = new Date(), od = K.ONDAY.filter(o => o[0] === now.getMonth() + 1 && o[1] === now.getDate());
      const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5), feat = K.WORLDS[doy % (K.WORLDS.length - 1)];
      f.innerHTML = (l ? `<button class="u-cont" data-go="${esc(l.route)}"><span class="dot"></span><div><span>Continue exploring</span><b>${esc(l.title)}${l.sub ? " · " + esc(l.sub) : ""}</b></div></button>` : `<button class="u-cont" data-go="world-${feat.id}"><span class="dot"></span><div><span>Begin with</span><b>${esc(feat.title)} · ${esc(feat.label)}</b></div></button>`)
        + (od.length ? `<p class="u-day"><b>On this day · ${A.fy(od[0][2])}</b>${esc(od[0][3])}</p>` : "");
    }
  });

  /* ---------- the procession of worlds ---------- */
  const eraOf = y => (K.ERAS.find(e => y >= e[1] && y < e[2]) || K.ERAS[5])[0];
  A.register("worlds", {
    init() {
      this.rc = "all"; this.sort = "time";
      this.el.innerHTML = `<div class="bar" id="wsBar"><button class="ib" data-go="universe" aria-label="Back to the universe">${I.back}</button><span class="bt">Civilizations</span><button class="ib" data-act="search" aria-label="Search">${I.search}</button></div>
      <div class="scroll" id="wsScroll"><header class="head"><div class="eyebrow">${K.WORLDS.length} worlds · 7000 BCE to today</div><h1 class="t-xl">Civilizations</h1><p class="sub">Each world is a moment you arrive in, and a civilisation you can travel through in eight chapters.</p></header>
      <div class="w-tools"><div class="chips" id="wsRc" role="group" aria-label="Region">${[["all", "All regions"], ...Object.entries(K.REGION).filter(([k]) => k !== "GL")].map(([k, v]) => `<button class="chip" data-rc="${k}" aria-pressed="${k === "all"}">${v}</button>`).join("")}</div>
      <div style="display:flex;gap:8px;align-items:center"><div class="seg" role="group" aria-label="Order"><button data-sort="time" aria-pressed="true">Chronological</button><button data-sort="region" aria-pressed="false">By region</button></div><span class="sp"></span><button class="btn sm" data-act="compare">${I.cmp} Compare</button></div></div>
      <div class="procession" id="wsList"></div></div>`;
      $("#wsRc", this.el).onclick = e => { const b = e.target.closest("[data-rc]"); if (!b) return; this.rc = b.dataset.rc; $$("#wsRc .chip", this.el).forEach(x => x.setAttribute("aria-pressed", x === b)); this.render(); };
      $$("[data-sort]", this.el).forEach(b => b.onclick = () => { this.sort = b.dataset.sort; $$("[data-sort]", this.el).forEach(x => x.setAttribute("aria-pressed", x === b)); this.render(); });
      const sc = $("#wsScroll", this.el); sc.addEventListener("scroll", () => $("#wsBar", this.el).classList.toggle("solid", sc.scrollTop > 60), { passive: true });
      this.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const s = e.target; if (!s.dataset.drawn) { s.dataset.drawn = 1; const ph = $(".ph", s); if (ph) ph.outerHTML = K.scenes.build(s.dataset.world, { strip: 1 }); } } }), { root: sc, rootMargin: "300px 0px" });
      $("#wsList", this.el).addEventListener("click", e => { const s = e.target.closest(".strip"); if (s) this.open(s); });
      this.render();
    },
    enter() { $$(".strip", this.el).forEach(s => { const p = st.prog[s.dataset.world] || []; $$(".pdots i", s).forEach((i, k) => i.classList.toggle("on", p.includes(k + 1))); }); },
    render() {
      const ws = K.WORLDS.filter(w => this.rc === "all" || w.rc === this.rc);
      if (this.sort === "region") ws.sort((a, b) => (a.rc > b.rc ? 1 : a.rc < b.rc ? -1 : a.y - b.y));
      const list = $("#wsList", this.el); let lastG = null;
      list.innerHTML = ws.map(w => { const p = st.prog[w.id] || []; let g = ""; if (this.sort === "region" && w.rc !== lastG) { lastG = w.rc; g = `<div class="cal-grp" style="margin-top:22px">${esc(K.REGION[w.rc])}</div>`; }
        return g + `<button class="strip" data-world="${w.id}" aria-label="${esc(w.title)}, ${esc(w.spanL)}"><div class="ph"></div><span class="era">${esc(eraOf(w.y))}</span><div class="sx"><div class="meta">${esc(w.spanL)}</div><h3>${esc(w.title)}</h3><p>${esc(w.tag)}</p><div class="pdots" aria-label="${p.length} of 8 chapters read">${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i class="${p.includes(i) ? "on" : ""}"></i>`).join("")}</div></div><span class="go">${I.right}</span></button>`; }).join("") || `<div class="empty">No worlds in this region yet.</div>`;
      $$(".strip", list).forEach(s => this.io.observe(s));
    },
    open(strip) {
      const id = strip.dataset.world; A.haptic(10);
      if (A.rm()) { A.go("world-" + id); return; }
      const app = $("#app"), a = app.getBoundingClientRect(), r = strip.getBoundingClientRect(), sc = a.width / app.offsetWidth;
      const z = document.createElement("div"); z.className = "zoomer"; z.innerHTML = K.scenes.build(id);
      Object.assign(z.style, { left: (r.left - a.left) / sc + "px", top: (r.top - a.top) / sc + "px", width: r.width / sc + "px", height: r.height / sc + "px", opacity: 1 });
      app.appendChild(z); void z.offsetWidth;
      Object.assign(z.style, { left: "0px", top: "0px", width: app.offsetWidth + "px", height: app.offsetHeight + "px" });
      setTimeout(() => { A.go("world-" + id); setTimeout(() => { z.style.transition = "opacity .6s"; z.style.opacity = 0; setTimeout(() => z.remove(), 650); }, 380); }, 640);
    }
  });
})();
