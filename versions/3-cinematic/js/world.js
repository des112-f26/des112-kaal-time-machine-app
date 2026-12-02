/* =====================================================================
   KAAL · a world — title card, then eight chapters, each with its own
   visual treatment, layered from a concise view into deeper reading.
   ===================================================================== */
(() => {
  const A = KAAL.app, K = KAAL, { $, $$, esc, ev, I, st } = A;
  const CH = K.CHAPTERS, pad2 = n => String(n).padStart(2, "0");
  const IDEA_OF = { babylon: 5, pataliputra: 0, ujjain: 1, jaipur: 3, today: 2, heian: 4, changan: 4 };
  const PHILO_OF = { rome: "augustine", athens: "aristotle", baghdad: "ashari", today: "einstein", ujjain: "nyaya", pataliputra: "kshana", paris: "kant", venice: "newton" };
  const INST_OF = id => K.INSTR.find(i => i.w === id);

  /* ---------- line-art icons for daily life ---------- */
  const LIFEICON = {
    "Food": '<path d="M12 40h50a25 25 0 0 1-50 0z"/><path d="M20 40c4-6 10-8 17-8s13 2 17 8"/><path d="M28 26c-3-4 3-6 0-11M38 24c-3-4 3-6 0-11M48 26c-3-4 3-6 0-11"/><path d="M30 65h14"/>',
    "Clothing": '<path d="M28 12l-14 8 6 12 6-3v34h22V29l6 3 6-12-14-8c-2 5-5 7-9 7s-7-2-9-7z"/><path d="M33 30v33M41 30v33"/>',
    "Homes": '<path d="M8 36L26 20l18 16M14 32v28h24V32"/><path d="M36 26l12-10 18 16v28H38"/><path d="M22 60V46h8v14M52 40h6v6h-6z"/>',
    "Leisure & travel": '<rect x="12" y="14" width="50" height="34" rx="2"/><path d="M12 25h50M12 37h50M24 14v34M37 14v34M49 14v34"/><circle cx="18" cy="20" r="2.5"/><circle cx="43" cy="31" r="2.5"/><path d="M14 60c10-6 20 6 30 0s14-4 18-2"/>',
    "Work": '<path d="M16 58l26-26M36 22l10-10 12 12-10 10z"/><path d="M58 58L36 36M18 18l8 8-6 6-8-8z"/>',
    "Family & learning": '<rect x="18" y="12" width="38" height="50" rx="3"/><path d="M26 24h22M26 32h22M26 40h16M26 48h20"/>',
    "Belief": '<path d="M37 14c8 10 10 16 10 22a10 10 0 0 1-20 0c0-6 2-12 10-22z"/><path d="M37 30c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z"/><path d="M22 58h30M27 58v-8h20v8"/>'
  };
  /* ---------- pictograms for museum objects ---------- */
  const KIND = { tablet: "tablet", fasti: "tablet", book: "book", codex: "book", scroll: "scroll", palm: "palm", figure: "figure", bust: "figure", capital: "figure", relief: "mural", mural: "mural", vessel: "vessel", ding: "vessel", sundial: "sundial", clock: "clock", watch: "clock", astrolabe: "astrolabe", gate: "building", mosque: "building", tower: "building", yantra: "building", wall: "building", landscape: "building", posts: "building", obelisk: "building", quipu: "quipu", disc: "disc", tooth: "small", bead: "small", weights: "small", jade: "small", bone: "small", stone: "small", wood: "small", atom: "orbit", satellite: "orbit" };
  const PICT = {
    tablet: '<rect x="40" y="38" width="90" height="118" rx="10"/><path d="M54 58h22M82 58h14M102 58h14M54 74h36M96 74h20M54 90h14M74 90h42M54 106h28M88 106h28M54 122h46M54 138h20"/>',
    book: '<path d="M85 50c-16-8-34-10-52-6v96c18-4 36-2 52 6 16-8 34-10 52-6V44c-18-4-36-2-52 6z"/><path d="M85 50v96M44 64c12-2 24 0 32 4M44 80c12-2 24 0 32 4M94 68c8-4 20-6 32-4M94 84c8-4 20-6 32-4"/>',
    scroll: '<rect x="30" y="66" width="110" height="60" rx="4"/><path d="M30 66c-10 0-10 60 0 60M140 66c10 0 10 60 0 60"/><path d="M44 80h40M44 92h60M44 104h50M92 80h34"/>',
    palm: '<rect x="22" y="70" width="126" height="12" rx="6"/><rect x="22" y="88" width="126" height="12" rx="6"/><rect x="22" y="106" width="126" height="12" rx="6"/><circle cx="85" cy="94" r="3"/><path d="M85 60v68"/>',
    figure: '<circle cx="85" cy="52" r="16"/><path d="M62 150c0-30 4-60 23-80 19 20 23 50 23 80z"/><path d="M60 156h50"/>',
    mural: '<rect x="28" y="42" width="114" height="110"/><path d="M28 120c20-10 40 6 60-4s34-4 54 2"/><circle cx="58" cy="82" r="8"/><path d="M58 90v20M98 76v34M90 90h16M122 80v30"/>',
    vessel: '<path d="M56 60h58l-6 76a10 10 0 0 1-10 8H72a10 10 0 0 1-10-8z"/><path d="M50 60h70M64 44h42M74 44v16M96 44v16M74 144l-6 12M96 144l6 12"/>',
    sundial: '<path d="M30 130a55 55 0 0 1 110 0z"/><path d="M85 130V70"/><path d="M85 130L38 104M85 130L50 86M85 130L67 76M85 130l18-54M85 130l35-44M85 130l47-26"/><path d="M24 136h122"/>',
    clock: '<circle cx="85" cy="96" r="56"/><circle cx="85" cy="96" r="46"/><path d="M85 96V62M85 96l22 12"/><path d="M85 44v8M85 140v8M33 96h8M129 96h8"/>',
    astrolabe: '<circle cx="85" cy="100" r="54"/><circle cx="85" cy="100" r="44"/><circle cx="92" cy="100" r="28"/><path d="M85 46v-10M75 30h20M41 100h88"/><path d="M66 82l20 18 24-26M80 128l12-28"/>',
    building: '<path d="M30 150h110M40 150V96l45-38 45 38v54"/><path d="M58 150v-36h54v36M85 58V36M74 40h22"/><path d="M58 104h54"/>',
    quipu: '<path d="M30 50h110"/><path d="M40 50c0 30 4 60 0 96M60 50c2 30-2 60 2 88M80 50c0 34 4 50 0 100M100 50c2 26-2 50 2 76M120 50c0 30 2 64-2 92"/><circle cx="40" cy="80" r="3"/><circle cx="40" cy="110" r="3"/><circle cx="61" cy="96" r="3"/><circle cx="80" cy="120" r="3"/><circle cx="101" cy="90" r="3"/><circle cx="120" cy="104" r="3"/>',
    disc: '<circle cx="85" cy="98" r="60"/><circle cx="85" cy="98" r="44"/><circle cx="85" cy="98" r="18"/><path d="M85 38v16M85 142v16M25 98h16M129 98h16M43 56l11 11M116 129l11 11M127 56l-11 11M54 129l-11 11"/>',
    small: '<path d="M40 140h90"/><path d="M60 140c-4-18 4-36 18-40 16-4 30 8 30 26 0 8-2 12-4 14"/><circle cx="114" cy="110" r="10"/><rect x="44" y="114" width="14" height="14"/>',
    orbit: '<circle cx="85" cy="98" r="10"/><ellipse cx="85" cy="98" rx="60" ry="20"/><ellipse cx="85" cy="98" rx="60" ry="20" transform="rotate(60 85 98)"/><ellipse cx="85" cy="98" rx="60" ry="20" transform="rotate(-60 85 98)"/>'
  };
  const medallion = (name, evk) => { const ini = name === "No names survive" ? "?" : name.split(/\s+/).filter(w => /^[A-ZĀĪŪṚÞŚṢ]/.test(w)).slice(0, 2).map(w => w[0]).join(""); return `<svg viewBox="0 0 72 72" aria-hidden="true"><defs><radialGradient id="md${ini}${evk}" cx=".35" cy=".3"><stop offset="0" stop-color="#3a3350"/><stop offset="1" stop-color="#0f0f1a"/></radialGradient></defs><circle cx="36" cy="36" r="34" fill="url(#md${ini}${evk})"/><circle cx="36" cy="36" r="34" fill="none" stroke="var(--e-${evk})" stroke-opacity=".6"/><circle cx="36" cy="36" r="28" fill="none" stroke="#e8c27a" stroke-opacity=".25" stroke-dasharray="1 3"/><text x="36" y="44" text-anchor="middle" font-family="Instrument Serif, serif" font-size="24" fill="#f6f1e7">${esc(ini)}</text></svg>`; };

  /* ---------- the day ring: how the day was divided ---------- */
  function dayRing(w) {
    const dk = K.DAYKIND[w.day] || K.DAYKIND.nr, R = 52, C = 65, P = (h, r) => { const a = (h / 24) * Math.PI * 2 + Math.PI / 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
    const tms = K.astro.sunTimes(new Date(), w.lat, w.lon), solar = t => { const d = new Date(t + w.lon / 15 * 3600000); return d.getUTCHours() + d.getUTCMinutes() / 60; };
    const rise = tms.rise ? solar(tms.rise) : 6, set = tms.set ? solar(tms.set) : 18, polar = tms.polar;
    const arc = (h0, h1, r) => { const [x0, y0] = P(h0, r), [x1, y1] = P(h1, r), la = ((h1 - h0 + 24) % 24) > 12 ? 1 : 0; return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${la} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
    let s = `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#1c2147" stroke-width="10"/>`;
    if (polar !== "night") s += `<path d="${polar === "day" ? arc(0, 23.99, R) : arc(rise, set, R)}" fill="none" stroke="#e8c27a" stroke-opacity=".55" stroke-width="10"/>`;
    const tick = (h, len = 7, col = "#f6f1e7", o = .85) => { const [a, b] = P(h, R - 6), [c, d] = P(h, R - 6 + len); return `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke="${col}" stroke-opacity="${o}" stroke-width="1"/>`; };
    if (dk.day) { const dl = (set - rise + 24) % 24, nl = 24 - dl; for (let i = 0; i <= dk.day; i++) s += tick(rise + dl * i / dk.day); for (let i = 1; i < dk.night; i++) s += tick(set + nl * i / dk.night, 7, "#9cc9e8"); }
    else if (dk.ring) { const start = dk.from === "sunset" ? set : dk.from === "sunrise" ? rise : 0, step = 24 / dk.ring; for (let i = 0; i < dk.ring; i++) s += tick(start + i * step, dk.major && i % 2 ? 4 : 7); if (dk.fine) for (let i = 0; i < dk.fine; i++) s += tick(i * .24, 3, "#9cc9e8", .5); if (dk.names) for (let i = 0; i < 12; i += 3) { const [x, y] = P(i * 2 + (dk.offset || 0) + 1, R - 18); s += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" font-size="6.5" text-anchor="middle" fill="#ece6da" fill-opacity=".7" font-family="Geist Mono, monospace">${dk.names[(i + 12) % 12]}</text>`; } }
    else if (dk.marks) dk.marks.forEach(([n, h]) => { s += tick(h, 10, "#e8c27a", 1); const [x, y] = P(h, R - 20); s += `<text x="${x.toFixed(1)}" y="${(y + 2).toFixed(1)}" font-size="6" text-anchor="middle" fill="#ece6da" fill-opacity=".75" font-family="Geist, sans-serif">${esc(n)}</text>`; });
    else s += `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#a8a3b0" stroke-dasharray="2 4" stroke-opacity=".6"/><text x="${C}" y="${C + 8}" font-size="26" text-anchor="middle" fill="#a8a3b0" font-family="Instrument Serif, serif">?</text>`;
    const nowH = (() => { const d = new Date(Date.now() + w.lon / 15 * 3600000); return d.getUTCHours() + d.getUTCMinutes() / 60; })(), [nx, ny] = P(nowH, R);
    s += `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="3.5" fill="#fff"/><text x="${C}" y="${C - 2}" font-size="7" text-anchor="middle" fill="#ece6da" fill-opacity=".6" font-family="Geist Mono, monospace">NOON ↑</text>`;
    const fmt = h => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60) % 60).padStart(2, "0")}`;
    const daylight = polar ? (polar === "day" ? "The Sun does not set there today." : "The Sun does not rise there today.") : `Drawn for today’s daylight at ${esc(w.name)}: sunrise about ${fmt(rise)}, sunset about ${fmt(set)} local solar time. The white dot is the time there now.`;
    return `<div class="dayring reveal"><svg viewBox="0 0 130 130" role="img" aria-label="How the day was divided in ${esc(w.title)}">${s}</svg><div><h5>How the day was divided</h5><p>${esc(dk.t)}</p>${ev(dk.ev)}<p class="small" style="margin-top:8px">${daylight}</p></div></div>`;
  }

  /* ---------- chapters ---------- */
  const opener = (w, n) => `<div class="chap-open reveal"><div class="num" aria-hidden="true">${pad2(n)}</div><div class="k">Chapter ${pad2(n)}</div><h2>${CH[n - 1][0]}</h2><p class="d">${CH[n - 1][1]}</p><span class="save">${A.saveBtn({ key: `ch:${w.id}:${n}`, title: `${w.title} — ${CH[n - 1][0]}`, sub: w.spanL, kind: "Chapter" })}</span></div>`;
  const docline = (items, w, here) => `<div class="docline">${items.map(s => s === "HERE" ? `<div class="de here reveal"><div class="meta">You arrive · ${esc(w.label)}</div><h4>${esc(w.name)}</h4><p>${esc(w.hook)}</p></div>` : `<div class="de reveal${here === "after" ? "" : ""}"><div class="meta">${esc(s[1])}</div><h4>${esc(s[2])}</h4><p>${esc(s[3])}</p>${ev(s[4])}</div>`).join("")}</div>`;

  function c1(w) {
    const before = w.story.filter(s => s[0] <= w.y), items = [...before, "HERE"];
    return opener(w, 1) + (w.origins ? `<p class="lede pad reveal" style="margin-top:28px">${esc(w.origins[0])} ${ev(w.origins[1])}</p>` : "") +
      `<div class="pad reveal" style="margin-top:22px"><div class="meta">Setting</div><p class="read" style="margin-top:6px">${esc(w.env)}</p></div>` + docline(items, w);
  }
  function c2(w) {
    const rows = w.ctx.filter(r => r[0] !== "Society");
    return opener(w, 2) + `<div class="mini reveal" id="wMini" role="group" aria-label="Map of places in ${esc(w.title)}"><canvas></canvas><div class="lbl">Places · positions approximate</div></div><div class="siteinfo" id="wSite" aria-live="polite"><p class="small">Tap a point on the map to see what happened there.</p></div>` +
      `<div class="rows pad reveal" style="margin:22px var(--m) 0;padding:0">${rows.map(r => `<div class="row"><h5>${esc(r[0])}</h5><div><p>${esc(r[1])}</p>${ev(r[2])}</div></div>`).join("")}</div>`;
  }
  function c3(w) {
    const soc = w.ctx.find(r => r[0] === "Society"), lf = w.life.filter(l => ["Work", "Family & learning"].includes(l[0]));
    return opener(w, 3) + `<blockquote class="pull reveal"><p>${esc(w.diff[0])}</p><div style="margin-top:10px">${ev(w.diff[1])}</div></blockquote>` +
      `<div class="rows reveal" style="margin:26px var(--m) 0">${(soc ? [soc] : []).concat(lf).map(r => `<div class="row"><h5>${esc(r[0])}</h5><div><p>${esc(r[1])}</p>${ev(r[2])}</div></div>`).join("")}</div>` +
      `<div class="pad" style="margin-top:34px"><div class="meta">People</div></div><div class="people">${w.people.map(p => `<article class="person reveal">${medallion(p[0], p[4])}<div><h4>${esc(p[0])}</h4><div class="meta">${esc(p[1])} · ${esc(p[2])}</div><p>${esc(p[3])}</p>${ev(p[4])}</div></article>`).join("")}</div>`;
  }
  function c4(w) {
    const ins = INST_OF(w.id);
    return opener(w, 4) + `<p class="tquote reveal">${esc(w.time.q)}</p><div class="wheel reveal" id="wWheel"></div><div class="wheel-read" id="wRead" aria-live="polite"></div>` + dayRing(w) +
      `<div class="cmp reveal"><div class="k">In comparison</div><p>${esc(w.time.think)}</p></div>` +
      `<div class="actions"><button class="btn sm" data-act="compare" data-a="${w.id}" data-b="${w.rel[0] && !K.WORLDS.find(x => x.id === w.rel[0]).now ? w.rel[0] : "rome"}">${I.cmp} Compare with another world</button>${ins ? `<button class="btn sm" data-go="instruments-${ins.id}">${I.clock} ${esc(ins.n.split(":")[0].split("(")[0].trim())}</button>` : ""}<button class="btn sm" data-go="time">${I.target} The celestial clock</button></div>`;
  }
  function c5(w) {
    const b = w.life.find(l => l[0] === "Belief"), t = w.trad && K.TRAD.find(x => x.id === w.trad), q = IDEA_OF[w.id] != null ? K.IDEAS[IDEA_OF[w.id]] : null, indian = w.rc === "SA" && w.trad === "india";
    return opener(w, 5) + `<div class="belief reveal"><p class="big">${esc(b ? b[1] : "")}</p>${b ? ev(b[2]) : ""}</div>` +
      (t ? `<article class="trad reveal"><div class="k">An idea of time from this world</div><h4>${esc(t.t)}</h4><div class="s2">${esc(t.sub)}</div><p>${esc(t.x)}</p><div style="margin-top:10px">${ev(t.ev)}</div><div class="src">${esc(t.src)}</div></article>` : "") +
      (PHILO_OF[w.id] ? (pp => `<article class="trad reveal" style="background:radial-gradient(120% 120% at 100% 0%,rgba(232,194,122,.1),transparent 60%),rgba(255,255,255,.02);box-shadow:inset 0 0 0 .5px rgba(232,194,122,.3)"><div class="k" style="color:var(--gold)">A philosophy of time from this age</div><h4>${esc(pp.big)}</h4><div class="s2">${esc(pp.who)} · ${esc(pp.when)}</div>${pp.quote ? `<p class="it" style="color:var(--gold)">${esc(pp.quote)}<br><span class="small" style="font-style:normal">${esc(pp.qsrc)}</span></p>` : ""}<p>${esc(pp.x)}</p><div style="margin-top:10px">${ev(pp.ev)}</div><div class="src">${esc(pp.src)}</div></article>`)(K.PHILO.find(x => x.id === PHILO_OF[w.id])) : "") +
      (q ? `<article class="trad reveal" style="background:rgba(255,255,255,.02);box-shadow:inset 0 0 0 .5px var(--line2)"><div class="k" style="color:var(--gold)">A question</div><h4>${esc(q.q)}</h4><p>${esc(q.a)}</p><p style="font-size:.92rem">${esc(q.more)}</p><div style="margin-top:10px">${ev(q.ev)}</div></article>` : "") +
      `<div class="actions"><button class="btn sm" data-go="ideas">Philosophies of time ${I.right}</button>${indian ? `<button class="btn sm" data-go="time-kala">Indian understandings of time ${I.right}</button>` : ""}</div>`;
  }
  function c6(w) {
    const keys = ["Food", "Clothing", "Homes", "Leisure & travel"], items = w.life.filter(l => keys.includes(l[0])), col = K.scenes.PAL[w.id] ? K.scenes.PAL[w.id][6] : "#e8c27a";
    const all = items.length >= 2 ? items : w.life.filter(l => l[0] !== "Belief");
    return opener(w, 6) + `<div class="gal reveal" id="wGal" style="--wc:${col}">${all.map(l => `<article class="life"><svg class="icon" viewBox="0 0 74 74" aria-hidden="true">${LIFEICON[l[0]] || LIFEICON.Work}</svg><h5>${esc(l[0])}</h5><p>${esc(l[1])}</p>${ev(l[2])}</article>`).join("")}</div><div class="galnav"><div class="dots" id="wGalDots">${all.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div></div>` +
      `<div class="dyk reveal"><div class="meta" style="padding:16px 0 4px">Did you know</div>${w.dyk.map(d => `<details><summary><span>${esc(d[0])}</span><i></i></summary><div><p>${esc(d[1])}</p>${ev(d[2])}</div></details>`).join("")}</div>`;
  }
  function c7(w) {
    return opener(w, 7) + `<p class="breakthrough pad reveal">${esc(w.sci)}</p><div class="museum" aria-roledescription="gallery"><div class="gal" id="wMus" style="padding:0;scroll-padding:0">${w.art.map((a, i) => { const ph = A.S.get(`photo.${w.id}.${i}`, null), g = KIND[a.k] || "small";
      return `<article class="vit" style="flex:0 0 100%"><div class="stagebox"><div class="cone"></div><div class="obj" id="obj-${w.id}-${i}">${ph ? `<img src="${ph}" alt="Your photograph of ${esc(a.n)}">` : `<svg viewBox="0 0 170 190" aria-hidden="true">${PICT[g]}</svg>`}</div><div class="plinth"></div></div>
      <div class="label"><div class="meta">${String(i + 1).padStart(2, "0")} / ${String(w.art.length).padStart(2, "0")} · ${esc(a.d)}</div><h4>${esc(a.n)}</h4><div class="m">${esc(a.m)} · ${esc(a.o)}<br>${esc(a.c)}</div><p class="fn">${esc(a.fn)}</p><p class="why">${esc(a.why)}</p><div class="row2">${ev(a.ev)}<label class="btn sm photo-in">${I.cam}<span>${ph ? "Replace photo" : "Add your photo"}</span><input type="file" accept="image/*" data-photo="${w.id}.${i}" aria-label="Add your own photograph of ${esc(a.n)}"></label>${ph ? `<button class="btn sm" data-unphoto="${w.id}.${i}">Remove</button>` : ""}</div><p class="small" style="margin-top:8px">${ph ? "Your photograph, kept only in this browser." : "Line drawing for orientation — not a depiction of the object."}</p></div></article>`; }).join("")}</div>
      <div class="galnav"><button class="ib" data-mus="-1" aria-label="Previous object">${I.left}</button><div class="dots" id="wMusDots">${w.art.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div><button class="ib" data-mus="1" aria-label="Next object">${I.right}</button></div></div>`;
  }
  function c8(w, next) {
    const after = w.story.filter(s => s[0] > w.y), rel = w.rel.map(A.W).filter(Boolean);
    const n = rel.length, nodes = rel.map((r, i) => { const a = -Math.PI / 2 + (i + .5) * (Math.PI * 2 / Math.max(3, n)), rr = 34; return { r, x: 50 + Math.cos(a) * rr, y: 50 + Math.sin(a) * rr * 1.05 }; });
    return opener(w, 8) + (w.legacy ? `<p class="lede pad reveal" style="margin-top:28px">${esc(w.legacy[0])} ${ev(w.legacy[1])}</p>` : "") +
      (after.length ? docline(after, w, "after") : `<p class="read pad" style="margin-top:20px">The story continues in the present.</p>`) +
      `<div class="pad" style="margin-top:30px"><div class="meta">Connections</div><p class="sub" style="margin-top:6px">Worlds linked to this one by ideas, trade or comparison.</p></div>
      <div class="const reveal"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${nodes.map(o => `<line x1="50" y1="50" x2="${o.x}" y2="${o.y}" stroke="#e8c27a" stroke-opacity=".35" stroke-width=".25" stroke-dasharray="1 1"/>`).join("")}<circle cx="50" cy="50" r="2.2" fill="#fff"/>${nodes.map(o => `<circle cx="${o.x}" cy="${o.y}" r="1.4" fill="#e8c27a"/>`).join("")}</svg>
      <button style="left:50%;top:58%" disabled><b>${esc(w.title)}</b><span>${esc(w.label)}</span></button>${nodes.map(o => `<button style="left:${o.x}%;top:${o.y + 8}%" data-go="world-${o.r.id}"><b>${esc(o.r.title)}</b><span>${esc(o.r.label)}</span></button>`).join("")}</div>
      <div class="srcs reveal"><h5>Sources</h5><ol>${w.src.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p class="small" style="margin-top:12px">${ev(w.conf)} ${esc(w.confNote)}</p></div>
      <button class="next" data-go="world-${next.id}">${K.scenes.build(next.id, { strip: 1 })}<div><span class="meta" style="color:var(--gold)">Next world · ${esc(next.spanL)}</span><b>${esc(next.title)}</b></div></button>
      <div class="actions" style="justify-content:center;margin-top:20px"><button class="btn sm" data-go="worlds">All worlds</button><button class="btn sm" data-go="timeline">See it on the timeline</button></div>`;
  }

  /* ---------- the view ---------- */
  A.register("world", {
    init() { this.id = null; },
    enter(params, from) {
      const id = params[0], w = A.W(id); if (!w) { A.go("worlds"); return; }
      const ch = params[1] ? +params[1] : 0;
      if (this.id !== id) this.render(w);
      A.addRecent({ route: "world-" + id, title: w.title, sub: w.label });
      if (ch) setTimeout(() => this.toCh(ch, from === "world" ? "smooth" : "auto"), from ? 420 : 60);
      else if (from !== "world") { $("#wScroll", this.el).scrollTop = 0; }
      this.startDust();
    },
    leave() { this.stopDust(); },
    toCh(n, behavior = "smooth") { const s = $("#wScroll", this.el), c = $("#ch" + n, this.el); if (c) s.scrollTo({ top: c.offsetTop + $(".w-body", this.el).offsetTop - 40, behavior: A.rm() ? "auto" : behavior }); },
    render(w) {
      this.id = w.id; this.w = w;
      const idx = K.WORLDS.indexOf(w), next = K.WORLDS[(idx + 1) % K.WORLDS.length];
      const chapters = [c1, c2, c3, c4, c5, c6, c7, c8].map((f, i) => `<section class="chap" id="ch${i + 1}" data-ch="${i + 1}" aria-labelledby="chT${i + 1}">${f(w, next)}</section>`).join("");
      this.el.innerHTML = `<div class="bar" id="wBar"><button class="ib" data-act="back" aria-label="Back">${I.back}</button><span class="bt" id="wBt">${esc(w.title)}</span><button class="ib" data-act="search" aria-label="Search">${I.search}</button>${A.saveBtn({ key: "world:" + w.id, title: w.title, sub: w.spanL, kind: "World" })}</div>
      <div class="scroll" id="wScroll">
        <header class="w-hero" id="wHero">${K.scenes.build(w.id)}<canvas class="dust" id="wDust" aria-hidden="true"></canvas><div class="shade" id="wShade"></div>
          <div class="w-card" id="wCard"><div class="arr">You arrive in ${esc(w.label)} · ${esc(w.name)}</div><h1>${esc(w.title)}</h1><div class="span"><span>${esc(w.spanL)}</span>${ev(w.spanEv)}</div><p class="tag">${esc(w.tag)}</p></div>
          <div class="w-cue" aria-hidden="true"><i></i>Begin the journey</div><div class="w-cap"><button data-act="cap">About this scene</button></div>
        </header>
        <div class="w-body">
          <div class="chbar" id="wChbar"><div class="chips" role="tablist" aria-label="Chapters">${CH.map((c, i) => `<button class="chip" data-ch="${i + 1}"><b>${pad2(i + 1)}</b>${c[0]}</button>`).join("")}</div><div class="prog"><i id="wProg"></i></div></div>
          <section class="arrival reveal"><div class="eyebrow">The moment · ${esc(w.label)}</div><p class="lede">${esc(w.hook)}</p>
            <dl class="facts"><div><dt>Place</dt><dd>${esc(w.place)}</dd></div><div><dt>Today</dt><dd>${esc(w.modern)}</dd></div><div><dt>Civilisation</dt><dd>${esc(w.civ)}</dd></div><div><dt>Period</dt><dd>${esc(w.period)}</dd></div><div><dt>Region</dt><dd>${esc(K.REGION[w.rc])}</dd></div></dl>
            <div class="note">${ev(w.conf)}<div>${esc(w.confNote)}${w.spanNote ? " " + esc(w.spanNote) : ""}</div></div>
            <nav class="contents" aria-label="Contents">${CH.map((c, i) => `<button data-ch="${i + 1}"><span class="n">${pad2(i + 1)}</span><span><b>${c[0]}</b><span class="d">${c[1]}</span></span><i class="${(st.prog[w.id] || []).includes(i + 1) ? "on" : ""}"></i></button>`).join("")}</nav>
          </section>
          ${chapters}
        </div>
      </div>`;
      this.mount(w);
    },
    mount(w) {
      const el = this.el, sc = $("#wScroll", el), hero = $("#wHero", el), card = $("#wCard", el), bar = $("#wBar", el), chbar = $("#wChbar", el), prog = $("#wProg", el), shade = $("#wShade", el), svg = $(".scene", hero), layers = $$(".sl", svg).map(g => [g, +g.dataset.d]);
      requestAnimationFrame(() => card.classList.add("in"));
      let px = 0, raf = 0;
      const upd = () => {
        raf = 0; const t = sc.scrollTop, H = hero.offsetHeight;
        if (t < H * 1.1 && !A.rm()) { svg.style.transform = `translateY(${t * .42}px)`; layers.forEach(([g, d]) => g.style.transform = `translate(${(px * d * -10).toFixed(1)}px,${(-t * d * .3).toFixed(1)}px)`); card.style.transform = `translateY(${-t * .18}px)`; card.style.opacity = Math.max(0, 1 - t / (H * .55)); shade.style.background = `linear-gradient(180deg, rgba(5,6,10,.5) 0%, rgba(5,6,10,${Math.min(.85, t / H)}) 40%, rgba(5,6,10,.95) 100%)`; }
        bar.classList.toggle("solid", t > H - 100); chbar.classList.toggle("show", t > H * .85);
        prog.style.transform = `scaleX(${Math.min(1, t / Math.max(1, sc.scrollHeight - sc.clientHeight))})`;
      };
      sc.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
      hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; if (!raf) raf = requestAnimationFrame(upd); });
      upd();
      // chapters
      const chips = $$("#wChbar .chip", el); let curCh = 0;
      const chio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const n = +e.target.dataset.ch; A.markProgress(w.id, n); $$(".contents i", el)[n - 1].classList.add("on");
        if (n !== curCh) { curCh = n; chips.forEach(c => c.setAttribute("aria-current", +c.dataset.ch === n)); const c = chips[n - 1]; c.parentNode.scrollTo({ left: c.offsetLeft - 30, behavior: "smooth" }); $("#wBt", el).textContent = `${w.title} · ${CH[n - 1][0]}`; A.addRecent({ route: `world-${w.id}-${n}`, title: w.title, sub: CH[n - 1][0] }); } }), { root: sc, rootMargin: "-45% 0px -45% 0px" });
      $$(".chap", el).forEach(c => chio.observe(c));
      el.addEventListener("click", e => { const b = e.target.closest("[data-ch]"); if (b && !b.classList.contains("chap")) { A.haptic(5); this.toCh(+b.dataset.ch); } });
      // reveals
      const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }), { root: sc, rootMargin: "0px 0px -8% 0px" });
      $$(".reveal, .de", el).forEach(r => rio.observe(r));
      $("[data-act=cap]", el).onclick = () => A.openSheet("About this scene", `<p class="story-p" style="margin-top:0">${esc(K.scenes.CAPTION[w.id] || "")}</p><p class="small" style="margin-top:14px">${ev("rec")} Environments in KAAL are drawn in code from known plans, sources and landscapes. Shapes are simplified, and colours and light are interpretive.</p>`);
      this.mini(w); this.wheel(w); this.gal($("#wGal", el), $("#wGalDots", el)); this.gal($("#wMus", el), $("#wMusDots", el));
      $$("[data-mus]", el).forEach(b => b.onclick = () => { const g = $("#wMus", el); g.scrollBy({ left: g.clientWidth * +b.dataset.mus, behavior: "smooth" }); });
      $$("[data-photo]", el).forEach(inp => inp.onchange = () => this.photo(inp));
      $$("[data-unphoto]", el).forEach(b => b.onclick = () => { A.S.del("photo." + b.dataset.unphoto); this.id = null; const y = sc.scrollTop; this.render(w); $("#wScroll", this.el).scrollTop = y; A.toast("Photo removed"); });
    },
    gal(g, dots) { if (!g || !dots) return; g.addEventListener("scroll", () => { const i = Math.round(g.scrollLeft / Math.max(1, g.firstElementChild.offsetWidth + 12)); $$("i", dots).forEach((d, k) => d.classList.toggle("on", k === Math.min(i, dots.children.length - 1))); }, { passive: true }); },
    photo(inp) {
      const f = inp.files && inp.files[0]; if (!f) return; const key = inp.dataset.photo, rd = new FileReader();
      rd.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); const url = c.toDataURL("image/jpeg", .82);
        if (A.S.set("photo." + key, url)) { const sc = $("#wScroll", this.el), y = sc.scrollTop; this.id = null; this.render(this.w); $("#wScroll", this.el).scrollTop = y; A.toast("Photo added"); } else A.toast("Not enough space in this browser for that photo"); }; im.src = rd.result; };
      rd.readAsDataURL(f);
    },
    mini(w) {
      const box = $("#wMini", this.el); if (!box) return; const cv = $("canvas", box), info = $("#wSite", this.el);
      const pts = w.sites.map(s => ({ n: s[0], lat: s[1], lon: s[2], x: s[3], ev: s[4] }));
      let la0 = Math.min(w.lat, ...pts.map(p => p.lat)), la1 = Math.max(w.lat, ...pts.map(p => p.lat)), lo0 = Math.min(w.lon, ...pts.map(p => p.lon)), lo1 = Math.max(w.lon, ...pts.map(p => p.lon));
      const local = Math.max(la1 - la0, lo1 - lo0) < 2.5, cla = (la0 + la1) / 2, clo = (lo0 + lo1) / 2;
      let span = Math.max(local ? 14 : 6, (lo1 - lo0) * 1.35, (la1 - la0) * 2.2);
      const draw = () => {
        const W = box.clientWidth, H = box.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        const k = W / span, kx = k * Math.cos(cla * Math.PI / 180), X = lo => W / 2 + (lo - clo) * kx, Y = la => H / 2 - (la - cla) * k;
        c.strokeStyle = "rgba(156,201,232,.08)"; c.lineWidth = .5; for (let g = -180; g <= 180; g += 5) { c.beginPath(); c.moveTo(X(g), 0); c.lineTo(X(g), H); c.stroke(); } for (let g = -80; g <= 80; g += 5) { c.beginPath(); c.moveTo(0, Y(g)); c.lineTo(W, Y(g)); c.stroke(); }
        c.fillStyle = "rgba(40,46,80,.85)"; c.strokeStyle = "rgba(232,194,122,.55)"; c.lineWidth = .8;
        for (const poly of K.LAND) { c.beginPath(); for (let i = 0; i < poly.length; i += 2) { const x = X(poly[i]), y = Y(poly[i + 1]); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fill(); c.stroke(); }
        c.fillStyle = "#070a14"; for (const poly of K.WATER) { c.beginPath(); for (let i = 0; i < poly.length; i += 2) { const x = X(poly[i]), y = Y(poly[i + 1]); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fill(); }
        const g = c.createRadialGradient(X(w.lon), Y(w.lat), 0, X(w.lon), Y(w.lat), 60); g.addColorStop(0, "rgba(232,194,122,.25)"); g.addColorStop(1, "rgba(232,194,122,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
        $$(".pin", box).forEach(p => p.remove());
        const list = local ? [{ n: w.name, lat: w.lat, lon: w.lon, x: w.place + " — " + w.modern, ev: "doc", main: 1 }] : pts;
        list.forEach((p, i) => { const b = document.createElement("button"); b.className = "pin" + (p.main || (Math.abs(p.lat - w.lat) < .05 && Math.abs(p.lon - w.lon) < .05) ? " main" : ""); b.style.left = X(p.lon) + "px"; b.style.top = Y(p.lat) + "px"; b.setAttribute("aria-label", p.n); b.setAttribute("aria-pressed", "false"); b.onclick = () => { $$(".pin", box).forEach(q => q.setAttribute("aria-pressed", q === b)); info.innerHTML = `<div class="meta" style="color:var(--ice)">${esc(p.lat.toFixed(2))}°, ${esc(p.lon.toFixed(2))}°</div><div class="t-s" style="margin-top:4px">${esc(p.n)}</div><p class="sub" style="margin-top:4px">${esc(p.x)}</p><div style="margin-top:6px">${ev(p.ev)}</div>`; }; box.appendChild(b); });
        if (local) info.innerHTML = `<p class="small">These places lie close together around ${esc(w.name)}:</p><div class="chips" style="margin-top:8px">${pts.map((p, i) => `<button class="chip" data-site="${i}">${esc(p.n)}</button>`).join("")}</div><div id="wSiteX" style="margin-top:10px"></div>`;
      };
      new ResizeObserver(draw).observe(box);
      info.addEventListener("click", e => { const b = e.target.closest("[data-site]"); if (!b) return; const p = pts[+b.dataset.site]; $$("[data-site]", info).forEach(x => x.setAttribute("aria-pressed", x === b)); $("#wSiteX", info).innerHTML = `<div class="t-s">${esc(p.n)}</div><p class="sub" style="margin-top:4px">${esc(p.x)}</p><div style="margin-top:6px">${ev(p.ev)}</div>`; });
    },
    wheel(w) {
      const box = $("#wWheel", this.el), read = $("#wRead", this.el); if (!box) return;
      const rows = w.time.rows, C = 170, R1 = 158, R0 = 98, n = rows.length;
      const seg = (i) => { const a0 = -Math.PI / 2 + i * 2 * Math.PI / n + .02, a1 = a0 + 2 * Math.PI / n - .04, p = (a, r) => `${(C + Math.cos(a) * r).toFixed(1)} ${(C + Math.sin(a) * r).toFixed(1)}`; return `M${p(a0, R0)}L${p(a0, R1)}A${R1} ${R1} 0 0 1 ${p(a1, R1)}L${p(a1, R0)}A${R0} ${R0} 0 0 0 ${p(a0, R0)}Z`; };
      const lab = i => { const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / n; return [C + Math.cos(a) * (R0 + R1) / 2, C + Math.sin(a) * (R0 + R1) / 2]; };
      let ticks = ""; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r0 = i % 6 ? 84 : 78; ticks += `<line x1="${(C + Math.cos(a) * r0).toFixed(1)}" y1="${(C + Math.sin(a) * r0).toFixed(1)}" x2="${(C + Math.cos(a) * 90).toFixed(1)}" y2="${(C + Math.sin(a) * 90).toFixed(1)}" stroke="#e8c27a" stroke-opacity="${i % 6 ? .25 : .6}" stroke-width=".8"/>`; }
      box.innerHTML = `<svg viewBox="0 0 340 340" role="tablist" aria-label="Aspects of time in ${esc(w.title)}"><defs><radialGradient id="wwg"><stop offset="0" stop-color="#e8c27a" stop-opacity=".18"/><stop offset="1" stop-color="#e8c27a" stop-opacity="0"/></radialGradient></defs><circle cx="${C}" cy="${C}" r="168" fill="url(#wwg)"/><g class="spin">${ticks}</g>${rows.map((r, i) => { const [x, y] = lab(i); return `<g class="seg" data-i="${i}" role="tab" tabindex="0" aria-label="${esc(r[0])}"><path d="${seg(i)}" fill="rgba(255,255,255,.035)" stroke="rgba(232,194,122,.35)" stroke-width=".8"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="9.5" letter-spacing=".8" fill="#ece6da">${esc(r[0].toUpperCase())}</text><circle cx="${x.toFixed(1)}" cy="${(y - 12).toFixed(1)}" r="2.2" fill="var(--e-${r[2]})"/></g>`; }).join("")}<circle cx="${C}" cy="${C}" r="62" fill="#090a14" stroke="rgba(232,194,122,.4)"/><text id="wwN" x="${C}" y="${C + 14}" text-anchor="middle" font-family="Instrument Serif, serif" font-size="44" fill="#e8c27a">1</text><text x="${C}" y="${C - 22}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="8" letter-spacing="1.5" fill="#ece6da" fill-opacity=".5">ASPECT</text></svg>`;
      const set = i => { $$(".seg", box).forEach((g, k) => { const p = $("path", g); p.setAttribute("fill", k === i ? "rgba(232,194,122,.22)" : "rgba(255,255,255,.035)"); p.setAttribute("stroke", k === i ? "#e8c27a" : "rgba(232,194,122,.35)"); g.setAttribute("aria-selected", k === i); }); $("#wwN", box).textContent = i + 1; read.innerHTML = `<h5>${esc(rows[i][0])}</h5><p>${esc(rows[i][1])}</p>${ev(rows[i][2])}`; };
      box.addEventListener("click", e => { const g = e.target.closest(".seg"); if (g) { A.haptic(4); set(+g.dataset.i); } });
      box.addEventListener("keydown", e => { const g = e.target.closest(".seg"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); set(+g.dataset.i); } });
      set(0);
    },
    startDust() {
      const cv = $("#wDust", this.el); if (!cv || A.rm()) return; this.stopDust();
      const p = K.scenes.PAL[this.id] || K.scenes.PAL.today, rgb = [1, 3, 5].map(i => parseInt(p[6].slice(i, i + 2), 16)).join(","), R = K.scenes.rng(9);
      const motes = Array.from({ length: 46 }, () => ({ x: R(), y: R(), r: .4 + R() * 1.4, vx: (R() - .3) * .006, vy: -(.002 + R() * .006), p: R() * 6 }));
      const ctx = cv.getContext("2d"), hero = $("#wHero", this.el), sc = $("#wScroll", this.el);
      const tick = t => { this.raf = requestAnimationFrame(tick); if (sc.scrollTop > hero.offsetHeight) return; const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W) { cv.width = W; cv.height = H; } ctx.clearRect(0, 0, W, H);
        for (const m of motes) { m.x += m.vx * .1; m.y += m.vy * .1; if (m.y < -.02) { m.y = 1.02; m.x = R(); } if (m.x > 1.02) m.x = -.02; const a = .25 + .35 * Math.sin(t / 900 + m.p); ctx.fillStyle = `rgba(${rgb},${a})`; ctx.beginPath(); ctx.arc(m.x * W, m.y * H, m.r, 0, 6.3); ctx.fill(); } };
      this.raf = requestAnimationFrame(tick);
    },
    stopDust() { cancelAnimationFrame(this.raf); }
  });
})();
