/* =====================================================================
   KAAL · environments
   Each civilisation is drawn as a layered landscape in code: sky,
   light, haze and silhouettes on parallax planes. Forms are based on
   known architecture but are interpretive (see each world’s caption).
   Canvas 400 × 700; horizon near y = 470.
   ===================================================================== */
window.KAAL = window.KAAL || {};
KAAL.scenes = (() => {
  /* ---------- colour + random ---------- */
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const f = n => Math.round(n * 10) / 10;
  const P = d => `<path d="${d}"/>`;

  /* ---------- primitives (inherit fill from layer) ---------- */
  const T = {
    ridge(y, amp, seed = 1, freq = 3, rough = .5) {
      const r = rng(seed), ph = [r() * 6, r() * 6, r() * 6, r() * 6]; let d = `M-20 700L-20 ${y}`;
      for (let x = -20; x <= 420; x += 5) { const u = x / 400; const h = Math.sin(u * freq * 3.1 + ph[0]) * .5 + Math.sin(u * freq * 7.3 + ph[1]) * .28 * rough * 2 + Math.sin(u * freq * 15 + ph[2]) * .12 * rough * 2 + (r() - .5) * .08 * rough; d += `L${x} ${f(y - Math.abs(h) * amp)}`; }
      return P(d + "L420 700Z");
    },
    hills(y, amp, seed = 1, freq = 2) {
      const r = rng(seed), a = r() * 6, b = r() * 6; let d = `M-20 700L-20 ${y}`;
      for (let x = -20; x <= 420; x += 8) { const u = x / 400; d += `L${x} ${f(y - (Math.sin(u * freq * 3.1 + a) * .6 + Math.sin(u * freq * 6.7 + b) * .4 + 1) * amp * .5)}`; }
      return P(d + "L420 700Z");
    },
    ground(y, amp = 8, seed = 4) { return T.hills(y, amp, seed, 1.4); },
    cliff(x0, x1, y, h, seed = 1) {
      const r = rng(seed); let d = `M${x0} ${y}`, x = x0, lvl = .9;
      while (x < x1) { x += 8 + r() * 14; if (r() < .18) lvl = .78 + r() * .22; const top = y - h * (lvl + (r() - .5) * .04); d += `L${f(x - 2)} ${f(top + h * .03)}L${f(x)} ${f(top)}`; }
      return P(d + `L${x1} ${y}L${x1} 700L${x0} 700Z`);
    },
    mound(cx, y, w, h) { return P(`M${cx - w / 2} ${y}Q${cx} ${y - h * 2} ${cx + w / 2} ${y}Z`); },
    plateau(x0, x1, y, h) { const r = rng(x0); return P(`M${x0 - 20} ${y}C${x0} ${y - h * .4} ${x0 + 6} ${y - h} ${x0 + 30} ${y - h}L${x1 - 30} ${f(y - h - 3 * r())}C${x1 - 6} ${y - h} ${x1} ${y - h * .4} ${x1 + 20} ${y}Z`); },
    city(x0, x1, y, h0, h1, seed = 1, style = "flat", lit = 0, glow = "#ffd09a") {
      const r = rng(seed); let s = "", w = "", x = x0;
      while (x < x1) {
        const bw = 9 + r() * 16, bh = h0 + r() * (h1 - h0), X = f(x), W = f(bw);
        if (style === "gable" || style === "thatch") s += `<path d="M${X} ${y}L${X} ${f(y - bh)}${style === "thatch" ? `Q${f(x + bw / 2)} ${f(y - bh - bw * .55)} ${f(x + bw)} ${f(y - bh)}` : `L${f(x + bw / 2)} ${f(y - bh - bw * .32)}L${f(x + bw)} ${f(y - bh)}`}L${f(x + bw)} ${y}Z"/>`;
        else if (style === "mansard") { s += `<path d="M${X} ${y}L${X} ${f(y - bh)}L${f(x + 3)} ${f(y - bh - 7)}L${f(x + bw - 3)} ${f(y - bh - 7)}L${f(x + bw)} ${f(y - bh)}L${f(x + bw)} ${y}Z"/>`; if (r() > .4) s += `<rect x="${f(x + bw * .3)}" y="${f(y - bh - 12)}" width="3" height="7"/>`; }
        else { s += `<rect x="${X}" y="${f(y - bh)}" width="${W}" height="${f(bh)}"/>`; if (r() > .6) s += `<rect x="${f(x + 2)}" y="${f(y - bh - 3)}" width="${f(bw - 4)}" height="3"/>`; }
        if (lit) for (let k = 0; k < 2; k++) if (r() < lit) w += `<rect x="${f(x + 2 + r() * (bw - 5))}" y="${f(y - bh + 4 + r() * Math.max(1, bh - 9))}" width="1.6" height="2.2"/>`;
        x += bw - 1 + (r() > .8 ? r() * 8 : 0);
      }
      return s + (w ? `<g fill="${glow}" opacity=".75" class="lit">${w}</g>` : "");
    },
    temple(x, y, w, h) {
      const n = Math.max(4, Math.round(w / 11)), cw = w / (n * 2 - 1), s = [P(`M${x - w / 2 - 8} ${y}h${w + 16}v-4h-4v-4h-${w + 8}v4h-4Z`)];
      for (let i = 0; i < n; i++) s.push(`<rect x="${f(x - w / 2 + i * cw * 2)}" y="${f(y - 8 - h * .72)}" width="${f(cw)}" height="${f(h * .72)}"/>`);
      s.push(`<rect x="${x - w / 2 - 3}" y="${f(y - 8 - h * .72 - h * .12)}" width="${w + 6}" height="${f(h * .12)}"/>`, P(`M${x - w / 2 - 4} ${f(y - 8 - h * .84)}L${x} ${f(y - 8 - h * 1.05)}L${x + w / 2 + 4} ${f(y - 8 - h * .84)}Z`));
      return s.join("");
    },
    ziggurat(x, y, w, h, n = 4, light = "#fff") { let s = ""; for (let i = 0; i < n; i++) { const ww = w * (1 - i * .2), y0 = y - h / n * i, y1 = y - h / n * (i + 1); s += P(`M${f(x - ww / 2)} ${f(y0)}L${f(x - ww / 2 + w * .04)} ${f(y1)}L${f(x + ww / 2 - w * .04)} ${f(y1)}L${f(x + ww / 2)} ${f(y0)}Z`); } return s + `<path d="M${x - 4} ${y}L${x - 2} ${f(y - h)}L${x + 2} ${f(y - h)}L${x + 4} ${y}Z" fill="${light}" opacity=".12"/>`; },
    pyramid(x, y, w, h, n = 6, light = "#fff") {
      let s = ""; for (let i = 0; i < n; i++) { const ww = w * (1 - i * (.62 / n)), y0 = y - h * .85 / n * i, y1 = y - h * .85 / n * (i + 1); s += P(`M${f(x - ww / 2)} ${f(y0)}L${f(x - ww / 2 + 3)} ${f(y1)}L${f(x + ww / 2 - 3)} ${f(y1)}L${f(x + ww / 2)} ${f(y0)}Z`); }
      const tw = w * .2, ty = y - h * .85; s += `<rect x="${f(x - tw / 2)}" y="${f(ty - h * .12)}" width="${f(tw)}" height="${f(h * .12)}"/>` + P(`M${f(x - tw * .35)} ${f(ty - h * .12)}L${f(x - tw * .25)} ${f(ty - h * .26)}L${f(x + tw * .25)} ${f(ty - h * .26)}L${f(x + tw * .35)} ${f(ty - h * .12)}Z`);
      return s + `<path d="M${x - 5} ${y}L${x - 4} ${f(ty)}L${x + 4} ${f(ty)}L${x + 5} ${y}Z" fill="${light}" opacity=".1"/>`;
    },
    twin(x, y, w, h) { let s = T.ziggurat(x, y, w, h * .75, 4); const ty = y - h * .75; [-1, 1].forEach(k => { const cx = x + k * w * .14; s += `<rect x="${f(cx - w * .09)}" y="${f(ty - h * .2)}" width="${f(w * .18)}" height="${f(h * .2)}"/>` + P(k < 0 ? `M${f(cx - w * .1)} ${f(ty - h * .2)}L${f(cx)} ${f(ty - h * .3)}L${f(cx + w * .1)} ${f(ty - h * .2)}Z` : `M${f(cx - w * .1)} ${f(ty - h * .2)}h${f(w * .2)}v-${f(h * .08)}h-${f(w * .2)}Z`); }); return s; },
    tower(x, y, w, h, cap = "flat", glow = "#ffe6b0") {
      let s = `<rect x="${f(x - w / 2)}" y="${f(y - h)}" width="${w}" height="${h}"/>`, t = y - h;
      if (cap === "spire") s += P(`M${f(x - w / 2 - 2)} ${t}L${x} ${f(t - w * 2.2)}L${f(x + w / 2 + 2)} ${t}Z`) + `<rect x="${f(x - w / 2 - 2)}" y="${f(t + h * .1)}" width="${w + 4}" height="3"/>`;
      else if (cap === "pyr") s += P(`M${f(x - w / 2 - 3)} ${t}L${x} ${f(t - w * .7)}L${f(x + w / 2 + 3)} ${t}Z`);
      else if (cap === "dome") s += P(`M${f(x - w / 2)} ${t}A${w / 2} ${w / 2} 0 0 1 ${f(x + w / 2)} ${t}Z`);
      else if (cap === "clock" || cap === "clockdec") { s += P(`M${f(x - w / 2 - 2)} ${t}h${w + 4}v-6h-${w + 4}Z`) + `<rect x="${f(x - w * .18)}" y="${f(t - 16)}" width="${f(w * .36)}" height="10"/>` + `<circle cx="${x}" cy="${f(t - 20)}" r="5"/>`; const cy = t + h * .3, cr = w * .32; s += `<circle cx="${x}" cy="${f(cy)}" r="${f(cr)}" fill="${glow}" opacity=".5"/><circle cx="${x}" cy="${f(cy)}" r="${f(cr * .78)}" fill="none" stroke="${glow}" stroke-width=".6" opacity=".9"/>`; const n = cap === "clockdec" ? 10 : 24; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; s += `<line x1="${f(x + Math.sin(a) * cr * .6)}" y1="${f(cy - Math.cos(a) * cr * .6)}" x2="${f(x + Math.sin(a) * cr * .74)}" y2="${f(cy - Math.cos(a) * cr * .74)}" stroke="${glow}" stroke-width=".5"/>`; } s += `<line x1="${x}" y1="${f(cy)}" x2="${f(x + cr * .45)}" y2="${f(cy - cr * .3)}" stroke="${glow}" stroke-width="1"/>`; }
      else s += `<rect x="${f(x - w / 2 - 1)}" y="${f(t - 3)}" width="${w + 2}" height="3"/>`;
      return s;
    },
    dome(x, y, r, drum = .4) { return `<rect x="${f(x - r)}" y="${f(y - r * drum)}" width="${f(r * 2)}" height="${f(r * drum)}"/>` + P(`M${f(x - r)} ${f(y - r * drum)}A${r} ${r} 0 0 1 ${f(x + r)} ${f(y - r * drum)}Z`) + `<rect x="${f(x - r * .12)}" y="${f(y - r * drum - r - r * .25)}" width="${f(r * .24)}" height="${f(r * .28)}"/>`; },
    domes(x, y) { return T.dome(x - 26, y, 11) + T.dome(x + 26, y, 11) + T.dome(x, y - 4, 15) + `<rect x="${x - 44}" y="${y - 6}" width="88" height="6"/>`; },
    arches(x0, x1, y, h, n) {
      const w = (x1 - x0) / n; let d = `M${x0} ${y}L${x0} ${f(y - h)}L${x1} ${f(y - h)}L${x1} ${y}Z`;
      for (let i = 0; i < n; i++) { const a = x0 + i * w + w * .18, b = x0 + (i + 1) * w - w * .18, ah = h * .62; d += `M${f(a)} ${y}L${f(a)} ${f(y - ah)}A${f((b - a) / 2)} ${f((b - a) / 2)} 0 0 1 ${f(b)} ${f(y - ah)}L${f(b)} ${y}Z`; }
      return `<path fill-rule="evenodd" d="${d}"/>`;
    },
    pagoda(x, y, w, h, n = 5) {
      let s = "", hh = h / n; for (let i = 0; i < n; i++) { const ww = w * (1 - i * .09), yb = y - i * hh, yt = yb - hh; s += `<rect x="${f(x - ww * .32)}" y="${f(yt + hh * .3)}" width="${f(ww * .64)}" height="${f(hh * .7)}"/>` + P(`M${f(x - ww * .72)} ${f(yt + hh * .36)}Q${f(x - ww * .45)} ${f(yt + hh * .18)} ${f(x - ww * .3)} ${f(yt + hh * .1)}L${f(x + ww * .3)} ${f(yt + hh * .1)}Q${f(x + ww * .45)} ${f(yt + hh * .18)} ${f(x + ww * .72)} ${f(yt + hh * .36)}Q${x} ${f(yt + hh * .26)} ${f(x - ww * .72)} ${f(yt + hh * .36)}Z`); }
      return s + `<rect x="${f(x - 1)}" y="${f(y - h - hh * .9)}" width="2" height="${f(hh)}"/>`;
    },
    hall(x, y, w, h) { return `<rect x="${f(x - w / 2 - 6)}" y="${f(y - h * .22)}" width="${w + 12}" height="${f(h * .22)}"/><rect x="${f(x - w * .38)}" y="${f(y - h * .62)}" width="${f(w * .76)}" height="${f(h * .4)}"/>` + P(`M${f(x - w * .62)} ${f(y - h * .58)}Q${f(x - w * .46)} ${f(y - h * .68)} ${f(x - w * .34)} ${f(y - h * .92)}L${f(x + w * .34)} ${f(y - h * .92)}Q${f(x + w * .46)} ${f(y - h * .68)} ${f(x + w * .62)} ${f(y - h * .58)}Q${x} ${f(y - h * .64)} ${f(x - w * .62)} ${f(y - h * .58)}Z`) + `<rect x="${f(x - w * .3)}" y="${f(y - h)}" width="${f(w * .6)}" height="${f(h * .1)}"/>`; },
    pavilion(x, y, w, h) { let s = ""; for (let i = 0; i <= 8; i++) s += `<rect x="${f(x - w * .4 + i * w * .1)}" y="${f(y - h * .4)}" width="1.6" height="${f(h * .4)}"/>`; return s + `<rect x="${f(x - w * .45)}" y="${f(y - h * .46)}" width="${f(w * .9)}" height="4"/><rect x="${f(x - w * .36)}" y="${f(y - h * .72)}" width="${f(w * .72)}" height="${f(h * .28)}"/>` + P(`M${f(x - w * .56)} ${f(y - h * .7)}Q${x} ${f(y - h * 1.12)} ${f(x + w * .56)} ${f(y - h * .7)}Q${x} ${f(y - h * .84)} ${f(x - w * .56)} ${f(y - h * .7)}Z`); },
    gate(x, y, w, h) {
      const tw = w * .3; let s = "";
      [x - w / 2 + tw / 2, x + w / 2 - tw / 2].forEach(cx => { s += `<rect x="${f(cx - tw / 2)}" y="${f(y - h)}" width="${f(tw)}" height="${h}"/>`; for (let i = 0; i < 4; i++) s += `<rect x="${f(cx - tw / 2 + i * tw / 3.5)}" y="${f(y - h - 5)}" width="${f(tw / 7)}" height="5"/>`; });
      return s + `<path fill-rule="evenodd" d="M${f(x - w / 2 + tw)} ${y}V${f(y - h * .78)}H${f(x + w / 2 - tw)}V${y}ZM${f(x - w * .12)} ${y}V${f(y - h * .4)}A${f(w * .12)} ${f(w * .12)} 0 0 1 ${f(x + w * .12)} ${f(y - h * .4)}V${y}Z"/>`;
    },
    mosque(x, y, w, h) {
      const tw = w * .26, tx = x - w * .18; let s = P(`M${f(tx - tw / 2)} ${y}L${f(tx - tw * .3)} ${f(y - h)}Q${tx} ${f(y - h - tw * .5)} ${f(tx + tw * .3)} ${f(y - h)}L${f(tx + tw / 2)} ${y}Z`) + `<rect x="${f(x - w / 2)}" y="${f(y - h * .38)}" width="${w}" height="${f(h * .38)}"/>`;
      for (let i = 0; i < 7; i++) s += `<rect x="${f(x - w / 2 + 4 + i * (w - 8) / 6 - 2)}" y="${f(y - h * .5)}" width="4" height="${f(h * .14)}" rx="2"/>`;
      for (let k = 1; k < 6; k++) { const yy = y - h * k / 6, half = tw / 2 - (tw * .2) * k / 6; s += `<rect x="${f(tx - half - 4)}" y="${f(yy)}" width="${f(half * 2 + 8)}" height="1.4"/>`; }
      return s;
    },
    turf(x, y, w, h) { return P(`M${f(x - w / 2)} ${y}Q${f(x - w / 2)} ${f(y - h * 1.1)} ${x} ${f(y - h)}Q${f(x + w / 2)} ${f(y - h * 1.1)} ${f(x + w / 2)} ${y}Z`) + P(`M${f(x - w * .18)} ${y}L${f(x - w * .18)} ${f(y - h * .7)}L${x} ${f(y - h * 1.05)}L${f(x + w * .18)} ${f(y - h * .7)}L${f(x + w * .18)} ${y}Z`); },
    palisade(x0, x1, y, h) { let s = "", r = rng(x0); for (let x = x0; x < x1; x += 4.2) { const hh = h * (.92 + r() * .12); s += P(`M${f(x)} ${y}V${f(y - hh)}L${f(x + 1.8)} ${f(y - hh - 3)}L${f(x + 3.6)} ${f(y - hh)}V${y}Z`); } return s; },
    wall(x0, x1, y, h, crenel = 1) { let s = `<rect x="${x0}" y="${f(y - h)}" width="${x1 - x0}" height="${h}"/>`; if (crenel) for (let x = x0; x < x1; x += 7) s += `<rect x="${x}" y="${f(y - h - 4)}" width="4" height="4"/>`; return s; },
    obelisk(x, y, h) { return P(`M${f(x - h * .05)} ${y}L${f(x - h * .035)} ${f(y - h * .9)}L${x} ${f(y - h)}L${f(x + h * .035)} ${f(y - h * .9)}L${f(x + h * .05)} ${y}Z`); },
    gnomon(x, y, w, h) { return P(`M${x} ${y}V${f(y - h)}L${f(x + w)} ${y}Z`); },
    samrat(x, y, w, h, light = "#fff") {
      let s = P(`M${f(x - w * .12)} ${y}L${f(x - w * .12)} ${f(y - h)}L${f(x + w * .5)} ${y}Z`) + P(`M${f(x - w * .5)} ${y}A${f(w * .36)} ${f(w * .36)} 0 0 1 ${f(x - w * .16)} ${f(y - h * .1)}L${f(x - w * .16)} ${y}Z`);
      for (let i = 1; i < 14; i++) { const t = i / 14; s += `<line x1="${f(x - w * .12 + t * w * .62)}" y1="${f(y - h * (1 - t))}" x2="${f(x - w * .12 + t * w * .62 - 3)}" y2="${f(y - h * (1 - t) + 3)}" stroke="${light}" stroke-width=".5" opacity=".3"/>`; }
      return s;
    },
    bowls(x, y, r) { return P(`M${f(x - r * 2.2)} ${f(y - r * .5)}A${r} ${r * .55} 0 0 0 ${f(x - r * .2)} ${f(y - r * .5)}Z`) + P(`M${f(x + r * .2)} ${f(y - r * .5)}A${r} ${r * .55} 0 0 0 ${f(x + r * 2.2)} ${f(y - r * .5)}Z`) + `<rect x="${f(x - r * 2.3)}" y="${f(y - r * .5)}" width="${f(r * 4.6)}" height="${f(r * .5)}"/>`; },
    pillars(x, y, n, gap, h) { let s = ""; for (let i = 0; i < n; i++) s += `<rect x="${f(x + i * gap)}" y="${f(y - h)}" width="2.4" height="${h}"/>`; return s; },
    terraces(x0, x1, y, h, n, light = "#fff") { let s = "", d = ""; for (let i = 0; i < n; i++) { const yy = y - i * h / n, a = x0 + i * (x1 - x0) * .07, b = x1 - i * (x1 - x0) * .07; d += `M${f(a)} ${f(yy)}L${f(b)} ${f(yy)}`; } return `<path d="M${x0} ${y}L${f(x0 + (x1 - x0) * .07 * n)} ${f(y - h)}L${f(x1 - (x1 - x0) * .07 * n)} ${f(y - h)}L${x1} ${y}Z"/><path d="${d}" stroke="${light}" stroke-width=".6" opacity=".25" fill="none"/>`; },
    palm(x, y, h) { const tx = x + h * .12, ty = y - h; let s = `<path d="M${f(x - 1.6)} ${y}Q${f(x + h * .02)} ${f(y - h * .5)} ${f(tx - 1)} ${f(ty)}L${f(tx + 1)} ${f(ty)}Q${f(x + h * .06)} ${f(y - h * .5)} ${f(x + 1.6)} ${y}Z"/>`; for (let i = 0; i < 7; i++) { const a = -Math.PI * .95 + i * Math.PI * .95 / 6, L = h * .42; s += P(`M${f(tx)} ${f(ty)}Q${f(tx + Math.cos(a) * L * .6)} ${f(ty + Math.sin(a) * L * .6 - 6)} ${f(tx + Math.cos(a) * L)} ${f(ty + Math.sin(a) * L * .4 + 8)}Q${f(tx + Math.cos(a) * L * .5)} ${f(ty + Math.sin(a) * L * .3)} ${f(tx)} ${f(ty)}Z`); } return s; },
    tree(x, y, h) { return `<rect x="${f(x - 1.5)}" y="${f(y - h * .45)}" width="3" height="${f(h * .45)}"/><circle cx="${x}" cy="${f(y - h * .65)}" r="${f(h * .3)}"/><circle cx="${f(x - h * .2)}" cy="${f(y - h * .52)}" r="${f(h * .22)}"/><circle cx="${f(x + h * .2)}" cy="${f(y - h * .55)}" r="${f(h * .22)}"/>`; },
    pine(x, y, h) { return `<rect x="${f(x - 1.4)}" y="${f(y - h * .8)}" width="2.8" height="${f(h * .8)}"/><ellipse cx="${x}" cy="${f(y - h * .86)}" rx="${f(h * .42)}" ry="${f(h * .12)}"/><ellipse cx="${f(x - h * .18)}" cy="${f(y - h * .8)}" rx="${f(h * .28)}" ry="${f(h * .09)}"/><ellipse cx="${f(x + h * .2)}" cy="${f(y - h * .81)}" rx="${f(h * .26)}" ry="${f(h * .08)}"/>`; },
    cypress(x, y, h) { return P(`M${x} ${f(y - h)}Q${f(x + h * .13)} ${f(y - h * .45)} ${f(x + h * .06)} ${y}L${f(x - h * .06)} ${y}Q${f(x - h * .13)} ${f(y - h * .45)} ${x} ${f(y - h)}Z`); },
    pinejp(x, y, h) { let s = P(`M${f(x - 3)} ${y}Q${f(x + h * .1)} ${f(y - h * .5)} ${f(x + h * .3)} ${f(y - h)}L${f(x + h * .32)} ${f(y - h + 4)}Q${f(x + h * .16)} ${f(y - h * .5)} ${f(x + 3)} ${y}Z`); [[.35, .5], [.62, .42], [.9, .3], [.55, .26]].forEach(([t, w], i) => { const cx = x + h * .3 * t, cy = y - h * t; s += `<ellipse cx="${f(cx + (i % 2 ? -h * .12 : h * .15))}" cy="${f(cy)}" rx="${f(h * w)}" ry="${f(h * .06)}"/>`; }); return s; },
    canopy(x0, x1, y, h, seed = 1) { const r = rng(seed); let s = `<rect x="${x0}" y="${f(y - h * .4)}" width="${x1 - x0}" height="${f(700 - y + h * .4)}"/>`; for (let x = x0; x < x1; x += 7 + r() * 9) s += `<circle cx="${f(x)}" cy="${f(y - h * (.4 + r() * .5))}" r="${f(h * (.35 + r() * .35))}"/>`; return s; },
    figure(x, y, h) { return `<circle cx="${x}" cy="${f(y - h * .88)}" r="${f(h * .11)}"/>` + P(`M${f(x - h * .14)} ${y}L${f(x - h * .1)} ${f(y - h * .74)}Q${x} ${f(y - h * .8)} ${f(x + h * .1)} ${f(y - h * .74)}L${f(x + h * .16)} ${y}Z`); },
    camel(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})">${P("M-14 0V-12Q-14 -16 -10 -17Q-6 -26 0 -18Q4 -24 8 -17Q11 -16 12 -20L15 -27Q18 -29 19 -26L15 -14Q14 -10 12 -10V0H10V-9H-11V0Z")}</g>`; },
    boat(x, y, w, sail = 1) { return P(`M${f(x - w / 2)} ${f(y - 4)}Q${x} ${f(y + 3)} ${f(x + w / 2)} ${f(y - 5)}L${f(x + w * .4)} ${y}L${f(x - w * .4)} ${y}Z`) + (sail ? `<rect x="${f(x - .6)}" y="${f(y - w * .6)}" width="1.2" height="${f(w * .6)}"/>` + P(`M${f(x + 1)} ${f(y - w * .56)}Q${f(x + w * .3)} ${f(y - w * .3)} ${f(x + 1)} ${f(y - w * .1)}Z`) : ""); },
    gondola(x, y, w) { return P(`M${f(x - w / 2)} ${f(y - 6)}Q${f(x - w * .3)} ${f(y + 2)} ${x} ${f(y + 1)}Q${f(x + w * .3)} ${f(y + 1)} ${f(x + w / 2)} ${f(y - 8)}L${f(x + w / 2 - 2)} ${f(y - 4)}Q${x} ${f(y - 1)} ${f(x - w / 2 + 2)} ${f(y - 3)}Z`) + T.figure(x + w * .3, y - 2, 14) + `<rect x="${f(x + w * .26)}" y="${f(y - 18)}" width="1" height="22" transform="rotate(-20 ${f(x + w * .26)} ${y})"/>`; },
    round(x, y, w, h) { let s = `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="none" stroke="currentColor" stroke-width="7"/><ellipse cx="${x}" cy="${f(y + h * .04)}" rx="${f(w * .36)}" ry="${f(h * .34)}" fill="none" stroke="currentColor" stroke-width="3"/>`; [0, .5, 1, 1.5].forEach(a => { const ang = a * Math.PI + .3; s += `<rect x="${f(x + Math.cos(ang) * w / 2 - 6)}" y="${f(y + Math.sin(ang) * h / 2 - 12)}" width="12" height="14"/>`; }); return s + `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${700 - y}"/>`; },
    shikhara(x, y, w, h) { return `<rect x="${f(x - w * .7)}" y="${f(y - h * .25)}" width="${f(w * 1.4)}" height="${f(h * .25)}"/>` + P(`M${f(x - w / 2)} ${f(y - h * .25)}C${f(x - w * .55)} ${f(y - h * .7)} ${f(x - w * .2)} ${f(y - h * .92)} ${f(x - w * .12)} ${f(y - h * .94)}L${f(x + w * .12)} ${f(y - h * .94)}C${f(x + w * .2)} ${f(y - h * .92)} ${f(x + w * .55)} ${f(y - h * .7)} ${f(x + w / 2)} ${f(y - h * .25)}Z`) + `<ellipse cx="${x}" cy="${f(y - h * .95)}" rx="${f(w * .2)}" ry="${f(w * .06)}"/><rect x="${f(x - 1.2)}" y="${f(y - h * 1.04)}" width="2.4" height="${f(h * .08)}"/>`; },
    shanku(x, y, r, light = "#fff") { return `<rect x="${f(x - 1.2)}" y="${f(y - r * .9)}" width="2.4" height="${f(r * .9)}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * .28)}" fill="none" stroke="${light}" stroke-width=".8" opacity=".5"/><line x1="${x}" y1="${y}" x2="${f(x + r * .9)}" y2="${f(y + r * .12)}" stroke="${light}" stroke-width=".7" opacity=".4"/>`; },
    armillary(x, y, r, light = "#fff") { return `<g fill="none" stroke="${light}" stroke-width=".9" opacity=".55"><circle cx="${x}" cy="${y}" r="${r}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * .35)}" transform="rotate(-23 ${x} ${y})"/><ellipse cx="${x}" cy="${y}" rx="${f(r * .35)}" ry="${r}"/></g>`; },
    suSong(x, y, w, h, light) { return `<rect x="${f(x - w / 2)}" y="${f(y - h * .78)}" width="${w}" height="${f(h * .78)}"/>` + [0.26, 0.52, 0.78].map(t => P(`M${f(x - w * .72)} ${f(y - h * t + 3)}Q${x} ${f(y - h * t - 6)} ${f(x + w * .72)} ${f(y - h * t + 3)}L${f(x + w * .5)} ${f(y - h * t - 2)}L${f(x - w * .5)} ${f(y - h * t - 2)}Z`)).join("") + `<rect x="${f(x - w * .4)}" y="${f(y - h * .84)}" width="${f(w * .8)}" height="${f(h * .06)}"/>` + T.armillary(x, y - h * .92, w * .32, light); },
    stela(x, y, h) { return P(`M${f(x - h * .18)} ${y}V${f(y - h * .85)}Q${x} ${f(y - h * 1.05)} ${f(x + h * .18)} ${f(y - h * .85)}V${y}Z`); },
    volcano(x, y, w, h, snow = "#fff") { return P(`M${f(x - w / 2)} ${y}Q${f(x - w * .2)} ${f(y - h * .7)} ${f(x - w * .07)} ${f(y - h)}L${f(x + w * .07)} ${f(y - h)}Q${f(x + w * .2)} ${f(y - h * .7)} ${f(x + w / 2)} ${y}Z`) + `<path d="M${f(x - w * .07)} ${f(y - h)}L${f(x + w * .07)} ${f(y - h)}L${f(x + w * .13)} ${f(y - h * .82)}Q${x} ${f(y - h * .88)} ${f(x - w * .13)} ${f(y - h * .8)}Z" fill="${snow}" opacity=".35"/>`; },
    bridge(x0, x1, y, h) { return P(`M${x0} ${y}Q${(x0 + x1) / 2} ${f(y - h * 2)} ${x1} ${y}L${x1 - 6} ${y}Q${(x0 + x1) / 2} ${f(y - h * 1.6)} ${x0 + 6} ${y}Z`); },
    rooftops(y) { return T.city(-10, 410, y, 30, 70, 31, "mansard", 0); },
    masonry(x0, x1, y, h, light = "#fff") { const r = rng(x0 + 3); let d = ""; for (let row = 0; row < 4; row++) { let x = x0; const yy = y - h + row * h / 4; while (x < x1) { const w = 10 + r() * 16; d += `M${f(x)} ${f(yy)}l2 ${f(h / 4)}`; x += w; } d += `M${x0} ${f(yy)}H${x1}`; } return `<rect x="${x0}" y="${f(y - h)}" width="${x1 - x0}" height="${h}"/><path d="${d}" stroke="${light}" stroke-width=".5" opacity=".18" fill="none"/>`; },
    posts(x0, x1, y, h) { let s = ""; for (let x = x0; x < x1; x += 26) s += `<rect x="${x}" y="${f(y - h)}" width="2" height="${h + 10}"/>`; return s; }
  };

  /* ---------- palettes (from v7) and compositions ---------- */
  const PAL = {
    mehrgarh: ["#1b1426", "#5a3a3a", "#c9895a", "#f3dcc0", "#2a1e22", "#4a3128", "#ffb36b"], mohenjodaro: ["#0f1a2a", "#3b3f55", "#b9805d", "#f6d9b8", "#2a1d1c", "#5b3426", "#ffc27a"],
    deir: ["#0b0a1c", "#2c2240", "#7b4f52", "#ffe2b0", "#1f1820", "#4a3326", "#fff1c8"], anyang: ["#0b1414", "#1f3a36", "#7b8f6a", "#e4efd8", "#16211d", "#2f4a3e", "#d8f0c0"],
    babylon: ["#060b24", "#16205a", "#2f4a9a", "#e8d48a", "#0c1440", "#1d3580", "#ffe9a8"], athens: ["#0c1a2c", "#2b5375", "#e2b98a", "#f4efe4", "#1a2430", "#3a4a5a", "#ffd79a"],
    pataliputra: ["#101622", "#3a3550", "#c98b5c", "#f2dfc2", "#1e1a22", "#3e2c24", "#ffc98a"], changan: ["#120c0c", "#3a1414", "#9a3a2a", "#f0e0c8", "#1c1010", "#4a1c16", "#ffcf9a"],
    rome: ["#120d14", "#3e2a2e", "#c47e5a", "#f5e6d0", "#221a1c", "#4c3230", "#ffd0a0"], ujjain: ["#0b0c1e", "#26214a", "#8a5a3a", "#ffd9a0", "#14122a", "#3a2a40", "#ffcf7a"],
    maya: ["#061418", "#0f3b44", "#2a7f86", "#f2e3c6", "#0b2226", "#123c40", "#ffe8a8"], baghdad: ["#07111c", "#123a4a", "#2c7a7f", "#f1d79a", "#0b1d26", "#16404a", "#ffe6a0"],
    iceland: ["#060a12", "#12263a", "#3d7a78", "#e6f2f0", "#0e1a22", "#1f3a3a", "#ffe0b0"], heian: ["#0e0b1a", "#2c2347", "#6b5a8e", "#f3e9f7", "#191428", "#33284a", "#fff4dc"],
    kaifeng: ["#08100e", "#173229", "#4f7a66", "#e8f1e2", "#101c18", "#22382e", "#ffe2a0"], venice: ["#0a0f1e", "#1d2a4a", "#b38a4a", "#f7e7c4", "#141a2c", "#2a3048", "#ffd98a"],
    cusco: ["#0b0d1a", "#2a2b4a", "#c0785a", "#f4e2c4", "#16161f", "#3a2e2c", "#ffd08a"], tenochtitlan: ["#05080c", "#10262a", "#5a3a3a", "#f0e1c0", "#0d1416", "#2a1c18", "#ff9a5a"],
    timbuktu: ["#140c08", "#4a2a16", "#d29a52", "#fff0d4", "#2a1a10", "#5a3a1e", "#ffd890"], jaipur: ["#120c18", "#4a2a40", "#d98a7a", "#ffe8dc", "#24161e", "#5a2e38", "#ffc0a0"],
    paris: ["#0a0e1c", "#2a3050", "#8a6a7a", "#f3eee6", "#141828", "#2c3048", "#ffe0b8"], today: ["#03050c", "#0b1430", "#2a2050", "#e9f0ff", "#08101e", "#14203a", "#9fd8ff"]
  };
  const C = {
    mehrgarh: { light: ["sun", 300, 436, 26], stars: 30, layers: [[.12, [["ridge", 420, 80, 3, 2.4, .6]]], [.35, [["ridge", 458, 30, 7, 3, .5]]], [.6, [["city", 40, 300, 480, 10, 22, 2, "flat", .25], ["tree", 322, 480, 28], ["tree", 352, 480, 20]]], [.82, [["hills", 506, 12, 11], ["figure", 120, 500, 13], ["figure", 132, 501, 9]]], [1, [["ground", 568, 22, 5]]]], fog: [468, 500] },
    mohenjodaro: { light: ["sun", 92, 382, 22], stars: 0, layers: [[.15, [["hills", 460, 8, 2]]], [.42, [["plateau", 210, 392, 474, 34], ["city", 228, 372, 440, 7, 16, 9, "flat", .2]]], [.64, [["city", -10, 232, 488, 14, 34, 4, "flat", .3]]], [.85, [["water", 506]]], [1, [["ground", 572, 8, 3]]]], fog: [476] },
    deir: { light: ["dawn", 70, 470, 0], stars: 140, star: [112, 380, 3.2, "Sirius"], layers: [[.42, [["cliff", -20, 420, 486, 120, 9]]], [.58, [["city", 112, 292, 494, 9, 19, 6, "flat", .35], ["wall", 106, 298, 494, 6, 0]]], [.82, [["hills", 522, 16, 2]]], [1, [["ground", 578, 12, 7]]]], fog: [490] },
    anyang: { light: ["sun", 262, 442, 18], stars: 20, layers: [[.18, [["ridge", 445, 24, 5, 2, .4]]], [.5, [["hall", 205, 484, 124, 42], ["hall", 325, 487, 72, 28]]], [.7, [["tree", 78, 496, 36], ["tree", 112, 496, 26], ["tree", 372, 498, 30]]], [.85, [["water", 508]]], [1, [["ground", 572, 10, 9]]]], fog: [478] },
    babylon: { light: ["crescent", 292, 210, 16], stars: 170, layers: [[.18, [["hills", 474, 5, 3]]], [.42, [["ziggurat", 236, 480, 152, 118, 4]]], [.6, [["gate", 88, 488, 92, 66]]], [.72, [["city", -10, 410, 496, 9, 22, 7, "flat", .3], ["palm", 28, 496, 46], ["palm", 366, 496, 40]]], [.86, [["water", 510]]], [1, [["ground", 580, 6, 2], ["palm", 18, 584, 96], ["palm", 386, 584, 74]]]], fog: [484] },
    athens: { light: ["sun", 286, 452, 20], stars: 10, layers: [[.18, [["ridge", 462, 32, 4, 2.2, .4]]], [.48, [["plateau", 108, 304, 490, 50], ["temple", 206, 440, 112, 36]]], [.7, [["city", -10, 410, 506, 7, 15, 12, "gable", .15], ["cypress", 56, 506, 42], ["tree", 360, 506, 26]]], [1, [["ground", 566, 22, 8], ["figure", 128, 556, 20], ["gnomon", 142, 556, 12, 26]]]], fog: [486] },
    pataliputra: { light: ["sun", 108, 432, 24], stars: 10, layers: [[.15, [["hills", 466, 4, 2]]], [.48, [["city", 150, 420, 476, 8, 16, 3, "thatch", .2], ["palisade", 140, 420, 486, 34], ["tower", 186, 486, 14, 48, "pyr"], ["tower", 304, 486, 14, 48, "pyr"]]], [.72, [["water", 498], ["boat", 70, 512, 42], ["boat", 228, 528, 30]]], [1, [["ground", 600, 14, 6], ["palm", 360, 604, 112], ["palm", 330, 604, 80]]]], fog: [482] },
    changan: { light: ["sun", 118, 420, 28], stars: 10, layers: [[.18, [["ridge", 444, 42, 8, 2, .5]]], [.48, [["wall", -10, 410, 492, 34], ["hall", 220, 460, 134, 48]]], [.7, [["city", -10, 410, 512, 8, 14, 5, "gable", .2]]], [.86, [["tower", 330, 556, 6, 112, "flat"]]], [1, [["ground", 566, 6, 4]]]], fog: [480, 505] },
    rome: { light: ["sun", 252, 446, 26], stars: 6, layers: [[.14, [["ridge", 452, 22, 5, 2, .4]]], [.34, [["hills", 480, 18, 8], ["arches", -10, 172, 480, 34, 9]]], [.55, [["temple", 250, 494, 124, 54], ["dome", 118, 496, 26], ["obelisk", 346, 496, 62]]], [.75, [["city", -10, 410, 514, 8, 22, 21, "gable", .28], ["cypress", 30, 514, 62], ["cypress", 382, 514, 52], ["pine", 92, 520, 48]]], [1, [["ground", 580, 10, 6], ["pine", 332, 582, 74], ["figure", 202, 578, 22]]]], fog: [470, 500] },
    ujjain: { light: ["none"], stars: 220, meridian: 1, layers: [[.18, [["hills", 472, 6, 5]]], [.5, [["shikhara", 252, 494, 62, 124], ["shikhara", 322, 494, 34, 62], ["city", -10, 200, 496, 8, 14, 3, "flat", .3]]], [.68, [["water", 506]]], [1, [["ground", 568, 8, 2], ["shanku", 104, 560, 22]]]], fog: [488] },
    maya: { light: ["dawn", 330, 470, 0], stars: 60, star: [298, 302, 3, "Venus"], layers: [[.2, [["canopy", -10, 410, 474, 20, 3]]], [.45, [["pyramid", 200, 482, 172, 134, 7]]], [.6, [["pyramid", 70, 490, 82, 52, 4], ["stela", 322, 502, 30]]], [.8, [["canopy", -10, 410, 534, 40, 7]]], [1, [["canopy", -20, 420, 606, 50, 13]]]], fog: [474, 506, 536] },
    baghdad: { light: ["crescent", 110, 230, 14], stars: 100, layers: [[.18, [["hills", 474, 3, 2]]], [.5, [["round", 210, 486, 262, 40], ["dome", 210, 474, 19]]], [.7, [["palm", 40, 504, 48], ["palm", 74, 504, 38], ["palm", 340, 504, 46], ["palm", 372, 504, 36]]], [.84, [["water", 512], ["boat", 270, 530, 34]]], [1, [["ground", 586, 6, 3]]]], fog: [478] },
    iceland: { light: ["none"], stars: 230, aurora: 1, layers: [[.15, [["ridge", 446, 66, 2, 2.4, .8]]], [.4, [["ridge", 474, 18, 6, 3, .4]]], [.66, [["turf", 150, 504, 92, 26], ["turf", 250, 506, 62, 20]]], [.84, [["ground", 534, 8, 9]]], [1, [["ground", 598, 14, 3]]]], fog: [470] },
    heian: { light: ["moon", 282, 250, 26], stars: 60, layers: [[.2, [["hills", 460, 34, 4]]], [.45, [["pagoda", 90, 474, 36, 104, 5]]], [.6, [["pavilion", 232, 496, 180, 42]]], [.75, [["water", 508]]], [1, [["ground", 600, 8, 2], ["pinejp", 30, 604, 100]]]], fog: [478, 500] },
    kaifeng: { light: ["sun", 322, 442, 18], stars: 10, layers: [[.18, [["hills", 468, 4, 2]]], [.45, [["suSong", 168, 482, 50, 112], ["pagoda", 312, 482, 28, 124, 9]]], [.65, [["city", -10, 410, 502, 10, 20, 8, "gable", .3]]], [.8, [["water", 512], ["boat", 300, 532, 30]]], [1, [["bridge", 50, 210, 556, 24], ["ground", 586, 6, 2]]]], fog: [484] },
    venice: { light: ["dawn", 240, 470, 0], stars: 60, layers: [[.15, [["ridge", 458, 18, 3, 3, .5]]], [.45, [["tower", 150, 490, 34, 92, "clock"], ["tower", 252, 490, 26, 160, "spire"], ["domes", 330, 490]]], [.65, [["city", -10, 410, 502, 14, 34, 17, "gable", .35]]], [.8, [["water", 506], ["posts", 20, 400, 530, 18]]], [1, [["gondola", 110, 548, 74], ["gondola", 304, 576, 54]]]], fog: [492] },
    cusco: { light: ["sun", 200, 404, 18], stars: 30, layers: [[.15, [["ridge", 424, 56, 7, 2.4, .8], ["mound", 200, 434, 150, 22], ["pillars", 182, 413, 4, 11, 12]]], [.42, [["ridge", 474, 30, 4, 2, .5], ["terraces", 30, 210, 476, 42, 7]]], [.66, [["city", 170, 410, 498, 8, 16, 6, "thatch", 0], ["masonry", 176, 412, 506, 34]]], [1, [["ground", 566, 10, 5]]]], fog: [440, 482] },
    tenochtitlan: { light: ["fire", 330, 440, 0], stars: 150, pleiades: [150, 196], layers: [[.12, [["volcano", 312, 474, 190, 120], ["volcano", 168, 474, 160, 74]]], [.34, [["mound", 330, 472, 130, 30]]], [.55, [["twin", 170, 492, 132, 104], ["city", -10, 410, 498, 7, 15, 4, "flat", .3]]], [.74, [["water", 506], ["boat", 90, 522, 26, 0], ["boat", 300, 536, 22, 0]]], [1, [["ground", 590, 6, 4]]]], fog: [478] },
    timbuktu: { light: ["sun", 320, 300, 22], stars: 0, layers: [[.15, [["hills", 458, 18, 3, 1.6]]], [.45, [["mosque", 222, 486, 136, 74]]], [.62, [["city", -10, 410, 496, 10, 20, 5, "flat", .1], ["palm", 360, 496, 42]]], [.82, [["hills", 528, 6, 7], ["camel", 64, 522, 1], ["camel", 98, 522, .9], ["figure", 32, 522, 16]]], [1, [["hills", 572, 22, 2, 1.4]]]], fog: [470, 500] },
    jaipur: { light: ["sun", 92, 440, 22], stars: 10, layers: [[.15, [["ridge", 444, 44, 6, 2.2, .5], ["wall", 220, 384, 432, 10]]], [.5, [["samrat", 236, 504, 236, 152]]], [.66, [["dome", 58, 504, 12], ["bowls", 330, 512, 18]]], [.84, [["city", -10, 120, 518, 8, 14, 7, "flat", .2]]], [1, [["ground", 572, 8, 4], ["figure", 190, 568, 20]]]], fog: [470, 500] },
    paris: { light: ["none"], stars: 80, layers: [[.15, [["hills", 460, 12, 3], ["dome", 300, 472, 30, .9]]], [.48, [["tower", 140, 484, 40, 72, "clockdec"]]], [.7, [["city", -10, 410, 506, 22, 46, 23, "mansard", .45]]], [1, [["city", -10, 410, 610, 26, 48, 41, "mansard", .2]]]], fog: [480] },
    today: { special: "earth" }
  };
  const CAPTION = {
    mehrgarh: "An early farming village below the Bolan Pass, based on excavated house plans. Roofs and details are conjectural.",
    mohenjodaro: "The brick city on its raised mound beside the Indus floodplain, after excavated plans. Upper storeys are conjectural.",
    deir: "The workmen’s village below the Theban cliffs before dawn, with Sirius rising.",
    anyang: "Rammed-earth halls on raised platforms beside the Huan river. Building forms are conjectural.",
    babylon: "The ziggurat and the Ishtar Gate under a new crescent Moon. Proportions follow excavated plans; colours are interpretive.",
    athens: "The Acropolis from the Pnyx at the summer-solstice sunrise; a gnomon stands for Meton’s marker.",
    pataliputra: "The timber palisade above the Ganges at dusk. Building forms are conjectural.",
    changan: "City wall and gate tower, with a tall gnomon (biao) for measuring the noon shadow.",
    rome: "Temple, dome, aqueduct and the obelisk of Augustus’s sundial at sunset — a composite of Rome across centuries.",
    ujjain: "Temple towers on the Śiprā under the nakṣatras, with a gnomon in its circle and the meridian line of Indian astronomy.",
    maya: "A stepped pyramid above the forest at dawn, with Venus as the morning star. Stela shown schematically.",
    baghdad: "The round city on the Tigris after descriptions in written sources, with the palace’s green dome at its centre.",
    iceland: "Turf longhouses below the mountains under the aurora.",
    heian: "A shinden-style pavilion on its pond under the full Moon, with a temple pagoda.",
    kaifeng: "Su Song’s astronomical clock tower, after the drawings in his treatise, beside the Iron Pagoda and a canal bridge.",
    venice: "The Torre dell’Orologio with its 24-hour dial, the campanile and the domes of San Marco across the lagoon.",
    cusco: "Horizon pillars framing the sunrise above terraces and fitted Inca masonry. The pillars’ exact form is unknown.",
    tenochtitlan: "The twin temples of the Templo Mayor on the lake, the New Fire on its hill and the Pleiades overhead.",
    timbuktu: "The Djinguereber Mosque and a caravan at the edge of the Sahara. The mosque has been rebuilt many times.",
    jaipur: "The Samrāṭ Yantra and Jai Prakāś bowls below the fortified hills.",
    paris: "Paris rooftops at night and a dial with ten decimal hours.",
    today: "Earth at night from orbit, with a navigation satellite and the Moon."
  };

  let uidN = 0;
  function build(id, opts = {}) {
    const p = PAL[id] || PAL.today, c = C[id] || C.today, u = "k" + (++uidN), r = rng(id.length * 97 + id.charCodeAt(0));
    const vb = opts.strip ? "0 300 400 230" : "0 0 400 700";
    const haze = mix(p[2], p[1], .35), defs = [], body = [];
    defs.push(`<linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".42" stop-color="${p[1]}"/><stop offset=".68" stop-color="${mix(p[2], p[6], .15)}"/><stop offset=".8" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[4]}"/></linearGradient>`);
    body.push(`<rect width="400" height="700" fill="url(#${u}s)"/>`);
    if (c.special === "earth") return earth(u, p, opts, vb, defs, body);
    // stars
    if (c.stars) { let s = ""; for (let i = 0; i < c.stars; i++) { const y = r() * 400, o = (.2 + r() * .8) * (1 - y / 460); s += `<circle cx="${f(r() * 400)}" cy="${f(y)}" r="${f(.3 + r() * r() * 1.3)}" opacity="${f(o)}"${r() < .12 ? ` class="tw" style="animation-delay:-${f(r() * 6)}s"` : ""}/>`; } body.push(`<g fill="${p[3]}">${s}</g>`); }
    if (c.meridian) body.push(`<line x1="200" y1="0" x2="200" y2="480" stroke="${p[6]}" stroke-width=".6" stroke-dasharray="2 5" opacity=".35"/><text x="205" y="64" fill="${p[6]}" opacity=".55" font-size="7" font-family="var(--mono)">meridian of Ujjayinī</text>`);
    if (c.pleiades) { const [x, y] = c.pleiades; body.push(`<g fill="${p[3]}">${[[0, 0], [7, -3], [12, 3], [5, 6], [16, -2], [10, 9], [2, 11]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="1.3"/>`).join("")}</g><circle cx="${x + 8}" cy="${y + 4}" r="18" fill="${p[3]}" opacity=".06"/>`); }
    if (c.star) { const [x, y, s] = c.star; body.push(`<g class="tw2"><circle cx="${x}" cy="${y}" r="${s * 5}" fill="${p[3]}" opacity=".12"/><path d="M${x - s * 6} ${y}H${x + s * 6}M${x} ${y - s * 6}V${y + s * 6}" stroke="${p[3]}" stroke-width=".6" opacity=".7"/><circle cx="${x}" cy="${y}" r="${s * .7}" fill="#fff"/></g>`); }
    if (c.aurora) { defs.push(`<linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ef0c4" stop-opacity="0"/><stop offset=".55" stop-color="#7ef0c4" stop-opacity=".2"/><stop offset="1" stop-color="#9fd8ff" stop-opacity="0"/></linearGradient>`); body.push(`<g class="aur" fill="url(#${u}a)"><path d="M-20 300Q80 180 160 250T330 200T430 240V380Q330 330 240 370T60 340T-20 380Z"/><path d="M0 220Q120 120 220 190T420 150V260Q300 220 200 270T0 250Z" opacity=".6"/></g>`); }
    // light
    const L = c.light || ["none"], k = L[0];
    if (k === "sun" || k === "moon" || k === "crescent" || k === "dawn" || k === "fire") {
      const [x, y, rad] = [L[1], L[2], L[3]];
      defs.push(`<radialGradient id="${u}g" cx="${x / 400}" cy="${y / 700}" r=".7" gradientTransform="translate(${x / 400} ${y / 700}) scale(1 .57) translate(${-x / 400} ${-y / 700})"><stop offset="0" stop-color="${p[6]}" stop-opacity="${k === "sun" || k === "dawn" ? .75 : k === "fire" ? .55 : .3}"/><stop offset=".35" stop-color="${p[6]}" stop-opacity="${k === "sun" ? .22 : .08}"/><stop offset="1" stop-color="${p[6]}" stop-opacity="0"/></radialGradient>`);
      body.push(`<rect width="400" height="700" fill="url(#${u}g)" class="glow"/>`);
      if (k === "sun") { body.push(`<mask id="${u}rm"><rect width="400" height="700" fill="url(#${u}rmg)"/></mask><g mask="url(#${u}rm)"><g class="rays" style="transform-origin:${x}px ${y}px" fill="${p[6]}" opacity=".06">${Array.from({ length: 7 }, (_, i) => { const a = -Math.PI * .92 + i * Math.PI * .84 / 6 + (r() - .5) * .1, w = .03 + r() * .03, L2 = 700; return `<path d="M${x} ${y}L${f(x + Math.cos(a - w) * L2)} ${f(y + Math.sin(a - w) * L2)}L${f(x + Math.cos(a + w) * L2)} ${f(y + Math.sin(a + w) * L2)}Z"/>`; }).join("")}</g></g>`); defs.push(`<radialGradient id="${u}rmg" cx="${x / 400}" cy="${y / 700}" r=".55" gradientTransform="translate(${x / 400} ${y / 700}) scale(1 .57) translate(${-x / 400} ${-y / 700})"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#000"/></radialGradient>`); body.push(`<circle cx="${x}" cy="${y}" r="${rad * 1.9}" fill="${p[6]}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${rad}" fill="${mix(p[6], "#ffffff", .55)}"/>`); }
      if (k === "moon") body.push(`<circle cx="${x}" cy="${y}" r="${rad * 2.4}" fill="${p[3]}" opacity=".08"/><circle cx="${x}" cy="${y}" r="${rad}" fill="${mix(p[3], "#ffffff", .5)}"/><circle cx="${x - rad * .3}" cy="${y - rad * .2}" r="${rad * .18}" fill="${p[1]}" opacity=".12"/><circle cx="${x + rad * .25}" cy="${y + rad * .3}" r="${rad * .12}" fill="${p[1]}" opacity=".1"/>`);
      if (k === "crescent") body.push(`<circle cx="${x}" cy="${y}" r="${rad * 3}" fill="${p[3]}" opacity=".06"/><circle cx="${x}" cy="${y}" r="${rad}" fill="${mix(p[3], "#fff", .45)}"/><circle cx="${f(x - rad * .42)}" cy="${f(y - rad * .2)}" r="${f(rad * .92)}" fill="${mix(p[0], p[1], .3)}"/>`);
      if (k === "fire") body.push(`<circle cx="${x}" cy="${y}" r="26" fill="${p[6]}" opacity=".25" class="flick"/><path d="M${x - 4} ${y + 6}Q${x - 6} ${y - 4} ${x} ${y - 14}Q${x + 6} ${y - 4} ${x + 4} ${y + 6}Z" fill="#ffd18a" class="flick"/>`);
    }
    // layers
    c.layers.forEach(([d, items], li) => {
      const col = mix(haze, p[4], Math.pow(d, .75)), top = mix(col, p[6], .22 * (1 - d) + .04);
      defs.push(`<linearGradient id="${u}l${li}" x1="0" x2="0" gradientUnits="userSpaceOnUse" y1="300" y2="620"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${mix(col, p[4], .6)}"/></linearGradient>`);
      let g = "";
      items.forEach(it => {
        const [name, ...a] = it;
        if (name === "water") { const y = a[0]; defs.push(`<linearGradient id="${u}w${li}" x1="0" y1="${y}" x2="0" y2="700" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${mix(p[2], p[6], .2)}" stop-opacity=".9"/><stop offset=".25" stop-color="${mix(p[1], p[4], .4)}"/><stop offset="1" stop-color="${p[4]}"/></linearGradient>`); let sh = ""; const lx = L[1] || 200; for (let i = 0; i < 26; i++) { const yy = y + 3 + i * i * .45, w = 6 + r() * 22; sh += `<rect x="${f(lx - w / 2 + (r() - .5) * (10 + i * 3))}" y="${f(yy)}" width="${f(w)}" height=".8"/>`; } for (let i = 0; i < 30; i++) sh += `<rect x="${f(r() * 400)}" y="${f(y + 4 + r() * 120)}" width="${f(4 + r() * 14)}" height=".5" opacity=".5"/>`; g += `<rect x="-10" y="${y}" width="420" height="${700 - y}" fill="url(#${u}w${li})"/><g fill="${p[6]}" opacity="${k === "none" ? .15 : .35}" class="shim">${sh}</g>`; return; }
        if (!T[name]) return;
        const light = p[6];
        if (["city"].includes(name)) g += T.city(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], p[6]);
        else if (["ziggurat", "pyramid", "terraces", "samrat", "shanku", "armillary", "volcano", "masonry"].includes(name)) g += T[name](...a, name === "volcano" ? p[3] : light);
        else if (name === "suSong") g += T.suSong(a[0], a[1], a[2], a[3], light);
        else if (name === "tower") g += T.tower(a[0], a[1], a[2], a[3], a[4], p[6]);
        else if (name === "round") g += `<g color="${col}">${T.round(...a)}</g>`;
        else g += T[name](...a);
      });
      body.push(`<g class="sl" data-d="${d}" fill="url(#${u}l${li})">${g}</g>`);
      const fy = (c.fog || [])[li];
      if (fy) { defs.push(`<linearGradient id="${u}f${li}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${haze}" stop-opacity="0"/><stop offset=".5" stop-color="${mix(haze, p[6], .15)}" stop-opacity=".45"/><stop offset="1" stop-color="${haze}" stop-opacity="0"/></linearGradient>`); body.push(`<rect class="fog" x="-40" y="${fy - 26}" width="480" height="52" fill="url(#${u}f${li})"/>`); }
    });
    // vignette
    defs.push(`<radialGradient id="${u}v" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>`);
    body.push(`<rect width="400" height="700" fill="url(#${u}v)" pointer-events="none"/>`);
    return `<svg class="scene" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${(CAPTION[id] || "").replace(/"/g, "")}" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join("")}</defs>${body.join("")}</svg>`;
  }

  function earth(u, p, opts, vb, defs, body) {
    const r = rng(77); let s = "";
    for (let i = 0; i < 260; i++) s += `<circle cx="${f(r() * 400)}" cy="${f(r() * 520)}" r="${f(.3 + r() * r() * 1.2)}" opacity="${f(.2 + r() * .8)}"/>`;
    body.push(`<g fill="#fff">${s}</g>`);
    defs.push(`<radialGradient id="${u}e" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#1b2c4c"/><stop offset=".5" stop-color="#0a1222"/><stop offset="1" stop-color="#03060c"/></radialGradient><radialGradient id="${u}at" cx=".5" cy=".5" r=".5"><stop offset=".93" stop-color="#9fd8ff" stop-opacity="0"/><stop offset=".97" stop-color="#9fd8ff" stop-opacity=".55"/><stop offset="1" stop-color="#9fd8ff" stop-opacity="0"/></radialGradient>`);
    body.push(`<circle cx="330" cy="150" r="13" fill="#e8ecf4"/><circle cx="325" cy="146" r="13" fill="#03050c" opacity=".55"/>`);
    body.push(`<g class="sl" data-d=".3"><circle cx="200" cy="1060" r="640" fill="url(#${u}at)"/><circle cx="200" cy="1060" r="600" fill="url(#${u}e)"/>`);
    let lights = ""; for (let i = 0; i < 420; i++) { const a = -Math.PI / 2 + (r() - .5) * 1.4, rr = 600 - r() * r() * 160, x = 200 + Math.cos(a) * rr, y = 1060 + Math.sin(a) * rr; if (y > 470 && (Math.sin(x * .05) + Math.cos(y * .07) > -.2)) lights += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.4 + r() * .7)}"/>`; }
    body.push(`<g fill="#ffd690" opacity=".8" class="lit">${lights}</g></g>`);
    body.push(`<path d="M-20 470Q200 420 420 470" stroke="#bfe6ff" stroke-width="1.5" fill="none" opacity=".5"/><circle cx="60" cy="455" r="40" fill="#fff4d6" opacity=".12"/>`);
    body.push(`<g class="sl" data-d=".8" transform="translate(110 300) rotate(-18)" fill="#9aa6bb"><rect x="-6" y="-4" width="12" height="8"/><rect x="-36" y="-3" width="26" height="6" fill="#3a5a9a"/><rect x="10" y="-3" width="26" height="6" fill="#3a5a9a"/><circle cx="0" cy="0" r="40" fill="#9fd8ff" opacity=".05"/></g>`);
    return `<svg class="scene" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${CAPTION.today}" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join("")}</defs>${body.join("")}</svg>`;
  }

  return { build, PAL, CAPTION, mix, rng };
})();
