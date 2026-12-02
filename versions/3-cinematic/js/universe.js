/* =====================================================================
   KAAL · the universe (home)
   A canvas cosmos: deep field, nebulae, distant galaxies, a luminous
   armillary at the centre (Kāla) and seven destinations around it.
   ===================================================================== */
window.KAAL = window.KAAL || {};
KAAL.universe = (() => {
  const DEST = [
    { id: "time", kind: "kala", name: "The Nature of Time", sub: "Kāla · the celestial clock", x: .5, y: .43, r: 56, col: "#E8C27A" },
    { id: "worlds", kind: "planet", name: "Civilizations", sub: (KAAL.WORLDS ? KAAL.WORLDS.length : 22) + " worlds to enter", x: .27, y: .2, r: 30, col: "#E0A15E" },
    { id: "ideas", kind: "nebula", name: "Philosophies", sub: "Ideas of time", x: .78, y: .165, r: 24, col: "#B9A8E6" },
    { id: "atlas", kind: "globe", name: "Connections", sub: "The historical atlas", x: .84, y: .445, r: 23, col: "#8EC5E8" },
    { id: "calendars", kind: "moon", name: "Cultures", sub: "Eighteen calendars, today", x: .17, y: .585, r: 19, col: "#DCE3F0" },
    { id: "timeline", kind: "comet", name: "Human History", sub: "Ten thousand years of light", x: .73, y: .635, r: 14, col: "#F3D08A" },
    { id: "instruments", kind: "astrolabe", name: "Discoveries", sub: "Instruments of time", x: .3, y: .71, r: 22, col: "#D6A85C" }
  ];
  let cv, ctx, W = 0, H = 0, dpr = 1, bg, raf = 0, running = false, t0 = performance.now(), last = 0;
  let intro = 1, bodiesA = 1, cam = { x: 0, y: 0, s: 1 }, ptr = { x: .5, y: .5, tx: .5, ty: .5 }, rm = false, zoom = null, hover = null, moonE = 90;
  const rnd = KAAL.scenes ? KAAL.scenes.rng(2026) : Math.random;
  const stars = [], dust = [], land = [];

  function mount(canvas) {
    cv = canvas; ctx = cv.getContext("2d");
    for (let i = 0; i < 160; i++) stars.push({ x: rnd(), y: rnd(), r: .4 + rnd() * rnd() * 1.6, p: rnd() * 6.28, s: .5 + rnd() * 1.5, c: rnd() < .15 ? "#cfe3ff" : rnd() < .2 ? "#ffe2b8" : "#ffffff" });
    for (let i = 0; i < 460; i++) { const a = rnd() * 6.283, rr = 1.12 + Math.pow(rnd(), 1.6) * 1.5; dust.push({ a, rr, s: .2 + rnd() * .2, z: .4 + rnd() * 1.1, h: rnd() }); }
    if (KAAL.LAND) for (const poly of KAAL.LAND) for (let i = 0; i < poly.length; i += 2) land.push([poly[i] * Math.PI / 180, poly[i + 1] * Math.PI / 180]);
    try { const e = KAAL.astro.elong(KAAL.astro.jd()); moonE = e; } catch (e) {}
    const ro = new ResizeObserver(resize); ro.observe(cv); resize();
    cv.addEventListener("pointermove", e => { const b = cv.getBoundingClientRect(); ptr.tx = (e.clientX - b.left) / b.width; ptr.ty = (e.clientY - b.top) / b.height; hover = hit(e.clientX - b.left, e.clientY - b.top); cv.style.cursor = hover ? "pointer" : ""; });
    cv.addEventListener("pointerleave", () => { ptr.tx = .5; ptr.ty = .5; hover = null; });
  }
  function resize() {
    const b = cv.getBoundingClientRect(); if (!b.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); W = b.width; H = b.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    buildBg(); if (!running) frame(performance.now());
  }
  function buildBg() {
    bg = document.createElement("canvas"); bg.width = cv.width * 1.08; bg.height = cv.height * 1.08; const g = bg.getContext("2d"), w = bg.width, h = bg.height, R = KAAL.scenes.rng(7);
    let gr = g.createRadialGradient(w * .5, h * .42, 0, w * .5, h * .42, Math.max(w, h) * .8);
    gr.addColorStop(0, "#151436"); gr.addColorStop(.35, "#0b0c22"); gr.addColorStop(.75, "#05060f"); gr.addColorStop(1, "#020308");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const neb = [[.2, .3, .55, "92,70,170", .2], [.85, .62, .5, "40,90,160", .16], [.55, .9, .6, "150,90,60", .1], [.7, .12, .35, "120,80,190", .12], [.1, .8, .4, "60,60,140", .14]];
    for (const [x, y, r, c, a] of neb) { gr = g.createRadialGradient(w * x, h * y, 0, w * x, h * y, Math.max(w, h) * r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    // a faint dust lane
    g.save(); g.translate(w * .5, h * .5); g.rotate(-.5); gr = g.createLinearGradient(0, -h * .12, 0, h * .12); gr.addColorStop(0, "rgba(200,180,255,0)"); gr.addColorStop(.5, "rgba(200,180,255,.045)"); gr.addColorStop(1, "rgba(200,180,255,0)"); g.fillStyle = gr; g.fillRect(-w, -h * .12, w * 2, h * .24); g.restore();
    for (let i = 0; i < 1400 * dpr; i++) { const x = R() * w, y = R() * h, r = R() * R() * 1.1 * dpr + .2; g.fillStyle = `rgba(255,255,255,${.15 + R() * .55})`; g.fillRect(x, y, r, r); }
    // three distant galaxies
    for (const [x, y, s, rot, tilt] of [[.12, .12, 26, .4, .45], [.9, .86, 34, -.6, .35], [.62, .07, 16, 1.2, .6]]) {
      g.save(); g.translate(w * x, h * y); g.rotate(rot); g.scale(1, tilt); const S = s * dpr;
      gr = g.createRadialGradient(0, 0, 0, 0, 0, S); gr.addColorStop(0, "rgba(255,236,210,.55)"); gr.addColorStop(.25, "rgba(220,200,255,.16)"); gr.addColorStop(1, "rgba(160,150,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, S, 0, 6.3); g.fill();
      for (let k = 0; k < 420; k++) { const arm = k % 2, tt = R() * 3.2, rr = tt / 3.2 * S, a = tt * 1.5 + arm * Math.PI + (R() - .5) * .5; g.fillStyle = `rgba(230,225,255,${.35 * (1 - tt / 3.4)})`; g.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, dpr * .9, dpr * .9); }
      g.restore();
    }
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function pos(d) { const m = Math.min(W, H), s = Math.min(1.25, Math.max(.72, m / 390)); return { x: d.x * W + (ptr.x - .5) * -18 * (d.kind === "kala" ? .5 : 1), y: d.y * H + (ptr.y - .5) * -18 * (d.kind === "kala" ? .5 : 1), r: d.r * s }; }

  function frame(now) {
    if (!bg || !W) { if (running) raf = requestAnimationFrame(frame); return; }
    const t = (now - t0) / 1000; last = now;
    ptr.x += (ptr.tx - ptr.x) * .04; ptr.y += (ptr.ty - ptr.y) * .04;
    if (zoom) { const k = Math.min(1, (now - zoom.t) / zoom.d), e = ease(k); cam.s = 1 + (zoom.s - 1) * (zoom.out ? 1 - e : e); cam.x = zoom.x; cam.y = zoom.y; bodiesA = zoom.out ? e : 1 - e; if (k >= 1) { const cb = zoom.cb; zoom = null; if (cb) cb(); } }
    const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.save();
    if (cam.s !== 1) { c.translate(cam.x, cam.y); c.scale(cam.s, cam.s); c.translate(-cam.x, -cam.y); }
    const ox = (ptr.x - .5) * -10, oy = (ptr.y - .5) * -10;
    c.globalAlpha = Math.min(1, intro * 1.6); c.drawImage(bg, -W * .04 + ox, -H * .04 + oy, W * 1.08, H * 1.08); c.globalAlpha = 1;
    for (const s of stars) { const a = (.45 + .55 * Math.sin(t * s.s + s.p)) * Math.min(1, intro * 2); c.globalAlpha = a; c.fillStyle = s.c; c.beginPath(); c.arc(s.x * W + ox * 1.4, s.y * H + oy * 1.4, s.r, 0, 6.3); c.fill(); }
    c.globalAlpha = 1;
    for (const d of DEST) {
      const p = pos(d); let a = d.kind === "kala" ? Math.max(0, Math.min(1, (intro - .15) / .5)) : bodiesA;
      if (zoom && zoom.id === d.id) a = 1;
      if (a <= .01) continue; c.globalAlpha = a;
      const hv = hover === d ? 1.08 : 1;
      DRAW[d.kind](c, p.x, p.y, p.r * hv, t, d);
      c.globalAlpha = 1;
    }
    c.restore();
    if (running) raf = requestAnimationFrame(frame);
  }

  /* ---------- the bodies ---------- */
  const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
  function ring3(c, x, y, R, inc, node, spin, col, a, ticks) {
    const ci = Math.cos(inc), si = Math.sin(inc), cn = Math.cos(node), sn = Math.sin(node); let prev = null;
    for (let k = 0; k <= 96; k++) {
      const th = k / 96 * 6.2832 + spin, px = Math.cos(th), py = Math.sin(th) * ci, pz = Math.sin(th) * si;
      const X = px * cn - py * sn, Y = px * sn + py * cn, Z = pz, sx = x + X * R, sy = y + Y * R * .92;
      if (prev) { c.strokeStyle = `rgba(${col},${a * (Z > 0 ? .9 : .25)})`; c.lineWidth = Z > 0 ? 1.1 : .7; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(sx, sy); c.stroke(); }
      if (ticks && k % 4 === 0) { c.strokeStyle = `rgba(${col},${a * (Z > 0 ? .8 : .2)})`; c.lineWidth = .8; c.beginPath(); c.moveTo(sx, sy); c.lineTo(x + X * R * (k % 8 ? 1.05 : 1.1), y + Y * R * .92 * (k % 8 ? 1.05 : 1.1)); c.stroke(); }
      prev = [sx, sy];
    }
  }
  const DRAW = {
    kala(c, x, y, r, t) {
      const sp = rm ? 0 : t;
      glow(c, x, y, r * 4.2, "232,194,122", .16); glow(c, x, y, r * 2, "255,226,170", .18);
      const tilt = -.2, cs = Math.cos(tilt), sn = Math.sin(tilt);
      const disk = (front) => { for (const p of dust) { const a = p.a + sp * p.s * (1.6 / p.rr), dx = Math.cos(a) * p.rr * r, dy = Math.sin(a) * p.rr * r * .26; if ((dy > 0) !== front) continue; const X = x + dx * cs - dy * sn, Y = y + dx * sn + dy * cs; const near = 1 - (p.rr - 1.12) / 1.5; c.fillStyle = p.h < .7 ? `rgba(255,${Math.round(200 + near * 40)},${Math.round(140 + near * 80)},${.25 + near * .55})` : `rgba(180,170,255,${.2 + near * .3})`; c.fillRect(X, Y, p.z, p.z); } };
      disk(false);
      ring3(c, x, y, r * 1.42, 1.15, .3, sp * .05, "232,194,122", .75, true);
      ring3(c, x, y, r * 1.3, 1.35, 2.1, -sp * .035, "156,201,232", .55, false);
      ring3(c, x, y, r * 1.18, .5, 1.2, sp * .08, "185,168,230", .45, false);
      let g = c.createRadialGradient(x - r * .2, y - r * .25, r * .05, x, y, r * .78);
      g.addColorStop(0, "#fffaf0"); g.addColorStop(.35, "#ffe3a8"); g.addColorStop(.75, "#e8a95a"); g.addColorStop(1, "rgba(200,120,60,0)");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r * .78, 0, 6.3); c.fill();
      c.strokeStyle = "rgba(255,240,210,.35)"; c.lineWidth = .8; c.beginPath(); c.arc(x, y, r * .62 + Math.sin(sp * 1.3) * 1.5, 0, 6.3); c.stroke();
      disk(true);
      const lg = c.createLinearGradient(x - r * 2.4, 0, x + r * 2.4, 0); lg.addColorStop(0, "rgba(255,236,200,0)"); lg.addColorStop(.5, "rgba(255,236,200,.22)"); lg.addColorStop(1, "rgba(255,236,200,0)"); c.strokeStyle = lg; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * 2.4, y); c.lineTo(x + r * 2.4, y); c.stroke();
    },
    planet(c, x, y, r, t) {
      glow(c, x, y, r * 2.4, "224,161,94", .16);
      let g = c.createRadialGradient(x - r * .45, y - r * .45, r * .1, x, y, r);
      g.addColorStop(0, "#ffd9a6"); g.addColorStop(.45, "#c8783e"); g.addColorStop(.85, "#3a1c1a"); g.addColorStop(1, "#140a10");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill();
      c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.3); c.clip();
      for (let i = 0; i < 46; i++) { const a = i * 2.4 + (rm ? 0 : t * .05), rr = (i % 7) / 7 * r * .9; const px = x + Math.cos(a) * rr, py = y + Math.sin(a * 1.3) * rr * .8; if ((px - x) + (py - y) > r * .15) { c.fillStyle = `rgba(255,214,140,${.5 + .5 * Math.sin(t * 2 + i)})`; c.fillRect(px, py, 1.2, 1.2); } }
      c.restore();
      c.strokeStyle = "rgba(255,210,160,.35)"; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r + 1.5, Math.PI * .9, Math.PI * 1.75); c.stroke();
    },
    nebula(c, x, y, r, t) {
      const sp = rm ? 0 : t;
      for (let i = 0; i < 5; i++) { const a = i * 1.3 + sp * .1, dx = Math.cos(a) * r * .5, dy = Math.sin(a * 1.2) * r * .4; glow(c, x + dx, y + dy, r * (1.3 + i * .2), i % 2 ? "185,168,230" : "130,110,220", .2); }
      glow(c, x, y, r * .7, "240,232,255", .5); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 2, 0, 6.3); c.fill();
      c.strokeStyle = "rgba(220,210,255,.25)"; c.lineWidth = .8; c.beginPath(); c.arc(x, y, r * 1.1, 0, 6.3); c.stroke();
    },
    globe(c, x, y, r, t) {
      glow(c, x, y, r * 2.3, "142,197,232", .15);
      let g = c.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r); g.addColorStop(0, "#3d6f9e"); g.addColorStop(.6, "#16304f"); g.addColorStop(1, "#08121f");
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill();
      const rot = (rm ? 0 : t * .12) + 1.2, tilt = .35;
      c.fillStyle = "rgba(232,194,122,.85)";
      for (const [lo, la] of land) { const l = lo + rot, X = Math.cos(la) * Math.sin(l), Y0 = Math.sin(la), Z0 = Math.cos(la) * Math.cos(l); const Y = Y0 * Math.cos(tilt) - Z0 * Math.sin(tilt), Z = Y0 * Math.sin(tilt) + Z0 * Math.cos(tilt); if (Z > 0) c.fillRect(x + X * r, y - Y * r, .9, .9); }
      c.strokeStyle = "rgba(160,220,255,.5)"; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r + .5, 0, 6.3); c.stroke();
      c.strokeStyle = "rgba(156,201,232,.35)"; c.beginPath(); c.ellipse(x, y, r * 1.5, r * .4, -.3, 0, 6.3); c.stroke();
    },
    moon(c, x, y, r) {
      glow(c, x, y, r * 2.4, "220,227,240", .14);
      c.fillStyle = "#151a26"; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill();
      const e = moonE * Math.PI / 180, k = Math.cos(e), waxing = moonE < 180;
      c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.3); c.clip();
      const g = c.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); g.addColorStop(0, "#f4f6fb"); g.addColorStop(1, "#aab3c6"); c.fillStyle = g;
      c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !waxing); c.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === waxing ? true : false); c.fill();
      c.restore();
      c.strokeStyle = "rgba(220,227,240,.3)"; c.lineWidth = .8; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.stroke();
    },
    comet(c, x, y, r, t) {
      const ang = Math.atan2(y - H * .46, x - W * .5), L = r * 9, bob = rm ? 0 : Math.sin(t * .6) * 2;
      const tx = x + Math.cos(ang) * L, ty = y + Math.sin(ang) * L + bob;
      const g = c.createLinearGradient(x, y, tx, ty); g.addColorStop(0, "rgba(255,230,170,.6)"); g.addColorStop(1, "rgba(255,200,120,0)");
      c.fillStyle = g; c.beginPath(); const nx = -Math.sin(ang), ny = Math.cos(ang); c.moveTo(x + nx * r * .6, y + ny * r * .6); c.quadraticCurveTo(tx, ty, tx + nx * r * 1.8, ty + ny * r * 1.8); c.lineTo(tx - nx * r * 1.2, ty - ny * r * 1.2); c.quadraticCurveTo(tx, ty, x - nx * r * .6, y - ny * r * .6); c.fill();
      glow(c, x, y, r * 2.2, "255,226,170", .45); c.fillStyle = "#fff8e8"; c.beginPath(); c.arc(x, y, r * .32, 0, 6.3); c.fill();
      // a scale of years beneath it
      c.strokeStyle = "rgba(243,208,138,.35)"; c.lineWidth = .8; for (let i = 0; i < 9; i++) { const u = i / 8, px = x - Math.cos(ang) * r * (1.5 + u * 4), py = y - Math.sin(ang) * r * (1.5 + u * 4); c.beginPath(); c.moveTo(px + nx * 3, py + ny * 3); c.lineTo(px - nx * 3, py - ny * 3); c.stroke(); }
    },
    astrolabe(c, x, y, r, t) {
      const sp = rm ? 0 : t * .25;
      glow(c, x, y, r * 2.2, "214,168,92", .14);
      c.strokeStyle = "rgba(214,168,92,.9)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.stroke();
      c.lineWidth = .8; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283, k = i % 4 ? .9 : .82; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); c.stroke(); }
      c.save(); c.translate(x, y); c.rotate(sp); c.strokeStyle = "rgba(240,210,150,.85)"; c.lineWidth = 1.1;
      c.beginPath(); c.arc(r * .12, 0, r * .55, 0, 6.3); c.stroke(); c.beginPath(); c.arc(0, 0, r * .25, 0, 6.3); c.stroke();
      for (let i = 0; i < 6; i++) { const a = i * 1.05; c.beginPath(); c.moveTo(Math.cos(a) * r * .3, Math.sin(a) * r * .3); c.quadraticCurveTo(Math.cos(a + .4) * r * .6, Math.sin(a + .4) * r * .6, Math.cos(a + .2) * r * .78, Math.sin(a + .2) * r * .78); c.stroke(); c.fillStyle = "#ffe7b8"; c.beginPath(); c.arc(Math.cos(a + .2) * r * .78, Math.sin(a + .2) * r * .78, 1.3, 0, 6.3); c.fill(); }
      c.restore();
      c.strokeStyle = "rgba(214,168,92,.9)"; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y - r - 4, 4, 0, 6.3); c.stroke();
      c.save(); c.translate(x, y); c.rotate(-sp * .6); c.strokeStyle = "rgba(255,240,210,.7)"; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); c.restore();
    }
  };

  function hit(px, py) { let best = null, bd = 1e9; for (const d of DEST) { const p = pos(d), dist = Math.hypot(px - p.x, py - p.y), lim = p.r * (d.kind === "comet" ? 2.6 : 1.5) + 14; if (dist < lim && dist < bd) { bd = dist; best = d; } } return best; }
  function start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function zoomTo(id, cb) { const d = DEST.find(e => e.id === id); if (!d || rm) { cb && cb(); return; } const p = pos(d); zoom = { id, x: p.x, y: p.y, s: d.kind === "kala" ? 4.2 : 7, d: 900, t: performance.now(), cb }; start(); }
  function arrive(id) { const d = DEST.find(e => e.id === id); if (!d || rm) { bodiesA = 1; cam.s = 1; return; } const p = pos(d); cam.s = 4; zoom = { id, x: p.x, y: p.y, s: 4, d: 900, t: performance.now(), out: true }; }
  return { DEST, mount, start, stop, zoomTo, arrive, pos, hit, resize, set intro(v) { intro = v; }, get intro() { return intro; }, set bodies(v) { bodiesA = v; }, set reduce(v) { rm = v; } };
})();
