/* ==== v10 · place-styled backgrounds ====
   Every destination page wears its own decorative language (friezes, tiles, textiles, emblems
   drawn from that place) and each chapter of the journey uses a different arrangement of it.
   Lines are thin and low-contrast so all text stays readable. */
function kaalDress(page, id) {
  if (!kaalDress.run) kaalDress.run = (() => {
  const SVG = (w, h, b) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${b}</svg>`)}")`;
  const hexRgba = (h, a) => { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); const n = parseInt(h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const rnd = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const f1 = v => (+v).toFixed(1);
  const P = (d, c, sw = 1.2, f = "none") => `<path d='${d}' fill='${f}' stroke='${c}' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'/>`;
  const F = (d, c) => `<path d='${d}' fill='${c}'/>`;
  const C = (x, y, r, c, sw = 1.2, f = "none") => `<circle cx='${f1(x)}' cy='${f1(y)}' r='${r}' fill='${f}' stroke='${c}' stroke-width='${sw}'/>`;
  const D = (x, y, r, c) => `<circle cx='${f1(x)}' cy='${f1(y)}' r='${r}' fill='${c}'/>`;
  const E = (x, y, rx, ry, c, sw = 1.1, rot = 0, f = "none") => `<ellipse cx='${f1(x)}' cy='${f1(y)}' rx='${rx}' ry='${ry}' transform='rotate(${f1(rot)} ${f1(x)} ${f1(y)})' fill='${f}' stroke='${c}' stroke-width='${sw}'/>`;
  const star = (cx, cy, R, r, n = 5, rot = -90) => { let d = ""; for (let k = 0; k < n * 2; k++) { const a = (rot + k * 180 / n) * Math.PI / 180, q = k % 2 ? r : R; d += (k ? "L" : "M") + f1(cx + Math.cos(a) * q) + " " + f1(cy + Math.sin(a) * q); } return d + "Z"; };
  const ring = (cx, cy, r1, r2, n, c, sw = 1, off = 0) => { let s = ""; for (let k = 0; k < n; k++) { const a = (off + k * 360 / n) * Math.PI / 180; s += `M${f1(cx + Math.cos(a) * r1)} ${f1(cy + Math.sin(a) * r1)}L${f1(cx + Math.cos(a) * r2)} ${f1(cy + Math.sin(a) * r2)}`; } return P(s, c, sw); };
  const petals = (cx, cy, n, L, W, c, f = "none", sw = 1, off = 0, span = 360) => Array.from({ length: n }, (_, k) => `<path d='M0 0C${W} ${f1(-L * .3)} ${W} ${f1(-L * .75)} 0 ${-L}C${-W} ${f1(-L * .75)} ${-W} ${f1(-L * .3)} 0 0Z' transform='translate(${cx} ${cy}) rotate(${f1(off + k * span / (span === 360 ? n : n - 1))})' fill='${f}' stroke='${c}' stroke-width='${sw}'/>`).join("");
  const mask = (id, x, y, w, h, holes) => `<mask id='${id}' maskUnits='userSpaceOnUse' x='${x}' y='${y}' width='${w}' height='${h}'><rect x='${x}' y='${y}' width='${w}' height='${h}' fill='white'/>${holes}</mask>`;

  /* tiles: (c = line colour, o = {k: accent colour, seed}) → [w, h, svg body] */
  const T = {
    mudbrick: c => [56, 34, P("M0 .5H56M0 17.5H56M.5 0V17M28.5 17V34", c, 1.3) + P("M8 9h6M38 26h7M20 27h4", c, .8)],
    bond: c => [64, 32, P("M0 .5H64M0 16.5H64M.5 0V16M32.5 0V16M8.5 16V32M24.5 16V32M40.5 16V32M56.5 16V32", c, 1.2)],
    circles: c => [40, 40, C(0, 0, 20, c) + C(40, 0, 20, c) + C(0, 40, 20, c) + C(40, 40, 20, c) + C(20, 20, 20, c)],
    pipal: c => [40, 36, P("M20 3C29 4 33 13 20 27C7 13 11 4 20 3ZM20 27V35M20 6V24M20 13L25 9M20 18L15 14M20 22L24 19", c, 1.1) + P("M0 35.5H40", c, .7)],
    trefoil: c => { const t = (x, y) => [0, 120, 240].map(a => { const r = (a - 90) * Math.PI / 180, px = x + Math.cos(r) * 6, py = y + Math.sin(r) * 6; return C(px, py, 5.5, c, 1.1) + D(px, py, 1.4, c); }).join(""); return [46, 46, t(11.5, 11.5) + t(34.5, 34.5)]; },
    pottery: c => { let z = "M0 9", m = "", d = "", z2 = "M0 44"; for (let x = 0; x < 60; x += 6) { z += `L${x + 3} ${x % 12 ? 9 : 3}L${x + 6} 9`; z2 += `L${x + 3} ${x % 12 ? 38 : 44}L${x + 6} 44`; } for (let x = 1; x < 60; x += 4) m += `M${x} 17V25`; for (let x = 5; x < 60; x += 10) d += D(x, 31, 1.6, c); return [60, 48, P(z, c, 1.2) + P(m, c, 1) + d + P(z2, c, 1.2)]; },
    steps: c => [48, 26, P("M0 25.5H48M0 25.5V20H6V14H12V8H18V2H30V8H36V14H42V20H48V25.5", c, 1.2) + P("M21 25V12H27V25", c, .9)],
    lotus: c => [72, 42, P("M18 34C10 26 8 14 10 6C14 14 16 20 18 22C20 20 22 14 26 6C28 14 26 26 18 34ZM18 30C15 20 16 10 18 3C20 10 21 20 18 30ZM18 34V41", c, 1.1) + P("M54 34C48 26 50 16 54 9C58 16 60 26 54 34ZM54 34V41M0 41.5H72", c, 1.1)],
    starceil: (c, o) => [36, 36, F(star(9, 9, 5.5, 2.2), o.k || c) + F(star(27, 27, 5.5, 2.2), o.k || c)],
    papyrus: c => [34, 92, P("M17 92V30M17 30L4 11M17 30L9 6M17 30L17 4M17 30L25 6M17 30L30 11M4 11Q17 -2 30 11", c, 1.1)],
    rosette: (c, o) => [64, 64, petals(32, 32, 8, 13, 5, c, o.k || "none", 1) + C(32, 32, 3.5, c, 1, o.k || "none") + C(32, 32, 17, c, .8)],
    glazed: c => [48, 24, P("M0 .5H48M0 12.5H48M.5 0V12M24.5 0V12M12.5 12V24M36.5 12V24", c, 1.4)],
    cuneiform: (c, o) => { const r = rnd(41); let s = P("M0 1.5H72M0 20.5H72M0 39.5H72", c, .7); [10.5, 29.5].forEach(y => { let x = 3; while (x < 64) { const k = r(); if (k < .45) { s += F(`M${f1(x)} ${y}l5 -3v6Z`, c) + P(`M${f1(x + 5)} ${y}h6`, c, 1); x += 13; } else if (k < .8) { s += F(`M${f1(x + 3)} ${y - 6}l-3 -2.5h6Z`, c) + P(`M${f1(x + 3)} ${y - 8}v13`, c, 1); x += 8; } else { s += P(`M${f1(x + 6)} ${y - 4}L${f1(x)} ${y}L${f1(x + 6)} ${y + 4}`, c, 1.3); x += 9; } } }); return [72, 40, s]; },
    leiwen: c => [32, 32, P("M3 3H29V29H7V7H25V25H11V11H21V21H15V15H18", c, 1.3)],
    cracks: c => [72, 72, E(16, 22, 4, 8, c, 1) + P("M16 14V32M16 22L24 18", c, 1.2) + E(52, 54, 4, 8, c, 1) + P("M52 46V64M52 54L44 50", c, 1.2) + P("M44 12V22M44 16L49 14M10 50V58M10 53L14 51", c, .8)],
    bronzeband: c => [48, 40, P("M0 3.5H48M0 36.5H48", c, 1.2) + E(24, 20, 7, 4.5, c, 1.1) + D(24, 20, 1.6, c) + P("M3 11H14V29H6V15H11V25M45 11H34V29H42V15H37V25", c, 1.1)],
    cloud: c => [96, 56, P("M-4 40C10 40 14 20 30 20C44 20 44 36 34 36C27 36 28 27 34 27M44 46C58 46 62 28 76 28C90 28 90 44 80 44C73 44 74 35 80 35M52 14C60 6 70 6 76 12", c, 1.2)],
    lozenge: c => [48, 32, P("M0 16L24 0L48 16L24 32ZM12 16L24 8L36 16L24 24Z", c, 1) + D(24, 16, 1.6, c) + D(0, 0, 1.6, c) + D(48, 0, 1.6, c) + D(0, 32, 1.6, c) + D(48, 32, 1.6, c)],
    lattice: c => [40, 40, P("M0 10H40M0 30H40M10 0V40M30 0V40", c, 1) + P("M20 13L27 20L20 27L13 20Z", c, 1)],
    icecrack: c => [80, 80, P("M0 22L18 26L40 14L30 0M40 14L70 24L80 22M70 24L64 0M40 14L52 40L70 24M18 26L26 52L0 58M26 52L30 80M26 52L52 40L66 62L80 58M66 62L64 80", c, 1.1)],
    waves: c => [60, 24, P("M0 5Q7.5 -1 15 5T30 5T45 5T60 5M0 13Q7.5 7 15 13T30 13T45 13T60 13M0 21Q7.5 15 15 21T30 21T45 21T60 21", c, 1) + P("M22 9q3 -3 6 0", c, .8)],
    coins: c => { const coin = (x, y) => C(x, y, 11, c, 1.1) + P(`M${x - 3.5} ${y - 3.5}h7v7h-7Z`, c, 1); return [44, 44, coin(22, 22) + coin(0, 0) + coin(44, 0) + coin(0, 44) + coin(44, 44)]; },
    meander: c => [24, 24, P("M0 21.5H24M4 21.5V3.5H20.5V15.5H9.5V9.5H15", c, 1.3) + P("M0 .5H24", c, .8)],
    eggdart: c => [28, 26, E(14, 12, 6, 8.5, c) + E(14, 12, 3, 5.5, c, .8) + P("M0 2V20M-3 15L0 22L3 15M28 2V20M25 15L28 22L31 15M0 25.5H28", c, 1)],
    scales: c => [30, 16, P("M0 16A15 15 0 0 1 30 16M-15 8A15 15 0 0 1 15 8M15 8A15 15 0 0 1 45 8", c, 1)],
    vedika: c => [30, 48, P("M2.5 0V48M7.5 0V48", c, 1.1) + [10, 24, 38].map(y => P(`M8 ${y}Q20 ${y - 5.5} 32 ${y}Q20 ${y + 5.5} 8 ${y}Z`, c, 1) + C(19.5, y, 1.8, c, .8)).join("")],
    palmette: c => [40, 42, petals(20, 34, 7, 22, 4, c, "none", 1, -60, 120) + P("M8 38C8 31 15 30 20 34C25 30 32 31 32 38M0 41.5H40", c, 1)],
    wheels: c => [48, 48, C(24, 24, 9, c, 1.1) + ring(24, 24, 2, 9, 8, c, .8) + D(24, 24, 1.4, c) + D(0, 0, 1.6, c) + D(48, 0, 1.6, c) + D(0, 48, 1.6, c) + D(48, 48, 1.6, c)],
    opus: c => [40, 40, P("M0 .5H40M.5 0V40M20 5L35 20L20 35L5 20Z", c, 1) + C(20, 20, 5.5, c, 1)],
    guilloche: c => [40, 24, P("M0 12Q10 0 20 12T40 12M0 12Q10 24 20 12T40 12", c, 1.2) + C(10, 12, 3, c, 1) + C(30, 12, 3, c, 1)],
    tesserae: (c, o) => { let s = ""; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) s += `<rect x='${i * 8 + .8}' y='${j * 8 + .8}' width='6.4' height='6.4' fill='${Math.abs(i - 2.5) + Math.abs(j - 2.5) === 2 ? (o.k || c) : "none"}' stroke='${c}' stroke-width='.7'/>`; return [48, 48, s]; },
    yantra: c => [64, 64, P("M12 12H26V8H38V12H52V26H56V38H52V52H38V56H26V52H12V38H8V26H12Z", c, 1) + C(32, 32, 14, c, 1) + P("M32 21L41.5 37.5H22.5ZM32 43L22.5 26.5H41.5Z", c, .8)],
    naks: (c, o) => { const r = rnd(27); let s = "", pts = []; for (let k = 0; k < 27; k++) { const x = r() * 180, y = r() * 180; pts.push([x, y]); s += D(x, y, f1(.8 + r() * 1.6), o.k || c); } for (let k = 0; k < 24; k += 3) s += P(`M${f1(pts[k][0])} ${f1(pts[k][1])}L${f1(pts[k + 1][0])} ${f1(pts[k + 1][1])}L${f1(pts[k + 2][0])} ${f1(pts[k + 2][1])}`, c, .6); return [180, 180, s]; },
    lotusrow: c => [48, 30, petals(24, 28, 7, 18, 4.5, c, "none", 1, -72, 144) + C(24, 28, 3, c, 1) + P("M0 29.5H48", c, .8)],
    glyphs: c => { const cell = (x, y, n) => { let s = `<rect x='${x + 4}' y='${y + 4}' width='36' height='36' rx='5' fill='none' stroke='${c}' stroke-width='1.1'/>`; if (n === 0) return s + E(x + 22, y + 22, 9, 5, c); const bars = Math.floor(n / 5), dots = n % 5; for (let k = 0; k < bars; k++) s += P(`M${x + 12} ${y + 30 - k * 6}H${x + 32}`, c, 1.8); for (let k = 0; k < dots; k++) s += D(x + 22 + (k - (dots - 1) / 2) * 6, y + 30 - bars * 6 - 2, 1.8, c); return s; }; return [88, 88, cell(0, 0, 3) + cell(44, 0, 7) + cell(0, 44, 12) + cell(44, 44, 0)]; },
    fret: c => [48, 24, P("M0 22.5H10V16.5H16V10.5H22V4.5H38V16.5H28V10.5H33M38 4.5H48", c, 1.3)],
    jaguar: (c, o) => { const ros = (x, y, s) => Array.from({ length: 5 }, (_, k) => { const a = (k * 72 + s) * Math.PI / 180; return E(x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5, 3, 1.8, c, 0, k * 72 + s + 90, c); }).join("") + D(x, y, 1.5, o.k || c); return [64, 64, ros(16, 18, 10) + ros(46, 46, 40) + ros(50, 12, 70) + D(14, 50, 2.2, c) + D(30, 32, 1.6, c)]; },
    khatam: c => [60, 60, P(star(30, 30, 18, 12.5, 8, -90) + "M30 0V12M30 48V60M0 30H12M48 30H60", c, 1.1) + P(star(30, 30, 8, 5.5, 8, -67.5), c, .8)],
    hexstar: c => { let s = ""; [[0, 0], [52, 0], [26, 15], [0, 30], [52, 30]].forEach(([x, y]) => s += P(star(x, y, 10, 5.77, 6), c, 1)); return [52, 30, s + P("M10 0H42M36 15H68M-16 15H16M10 30H42", c, .6)]; },
    arches: c => [40, 44, P("M0 44V22C0 14 4 10 8 8C8 3 13 1 20 1C27 1 32 3 32 8C36 10 40 14 40 22V44", c, 1.1) + P("M6 44V26C6 20 10 16 14 15M34 44V26C34 20 30 16 26 15", c, .8)],
    herring: c => [24, 24, P("M2 10L10 2M14 10L22 2M2 14L10 22M14 14L22 22", c, 1.2) + P("M0 12H24", c, .7)],
    plait: c => { const a = "M0 20C10 20 10 4 20 4C30 4 30 20 40 20", b = "M0 4C10 4 10 20 20 20C30 20 30 4 40 4", a1 = "M0 20C10 20 10 4 20 4", b2 = "M20 20C30 20 30 4 40 4"; const m = (id, own, cut) => mask(id, -5, -5, 50, 34, `<path d='${own}' fill='none' stroke='black' stroke-width='2.2'/><path d='${cut}' fill='none' stroke='black' stroke-width='8.5'/>`); return [40, 24, m("pa", a, b2) + m("pb", b, a1) + `<path d='${a}' fill='none' stroke='${c}' stroke-width='5.6' mask='url(#pa)'/><path d='${b}' fill='none' stroke='${c}' stroke-width='5.6' mask='url(#pb)'/>`]; },
    runes: c => [64, 32, P("M6 5V27M6 9L13 5M6 15L13 11M20 27V5L28 11V27M36 5V27M36 10L42 15L36 20M50 5V27M50 9L57 14M50 15L57 20", c, 1.2) + P("M0 31H64", c, .6)],
    kikko: c => [30, 52, P("M0 0L15 8.66M30 0L15 8.66M15 8.66V25.98M15 25.98L0 34.64M15 25.98L30 34.64M0 34.64V52M30 34.64V52", c, 1.1) + P("M15 13V22M11 17.5H19", c, .7)],
    seigaiha: c => { const cs = [[20, -10], [0, 0], [40, 0], [20, 10], [0, 20], [40, 20], [20, 30]]; let s = ""; cs.forEach(([x, y], i) => { const later = cs.slice(i + 1).map(([a, b]) => `<circle cx='${a}' cy='${b}' r='20' fill='black'/>`).join(""); s += mask("s" + i, -25, -35, 90, 90, later) + `<g mask='url(#s${i})'>${[20, 15, 10, 5].map(r => C(x, y, r, c, r === 20 ? 1.1 : .85)).join("")}</g>`; }); return [40, 20, s]; },
    sakura: c => [56, 56, petals(14, 14, 5, 9, 4.5, c, "none", .9) + petals(42, 42, 5, 7, 3.5, c, "none", .9, 36)],
    quatrefoil: c => [40, 40, P("M20 0L40 20L20 40L0 20Z", c, 1) + C(20, 13, 6.5, c, 1) + C(27, 20, 6.5, c, 1) + C(20, 27, 6.5, c, 1) + C(13, 20, 6.5, c, 1)],
    terrazzo: (c, o) => { const r = rnd(91); let s = ""; for (let k = 0; k < 46; k++) { const x = r() * 120, y = r() * 120, q = 1 + r() * 3.4, a = r() * 6.28; s += F(`M${f1(x + Math.cos(a) * q)} ${f1(y + Math.sin(a) * q)}L${f1(x + Math.cos(a + 2.1) * q * .8)} ${f1(y + Math.sin(a + 2.1) * q * .8)}L${f1(x + Math.cos(a + 4.2) * q)} ${f1(y + Math.sin(a + 4.2) * q)}Z`, k % 3 ? c : (o.k || c)); } return [120, 120, s]; },
    lagoon: c => [64, 22, P("M0 8Q16 0 32 8T64 8", c, 1.1) + P("M0 18Q16 10 32 18T64 18", c, .7)],
    tocapu: c => [48, 48, P("M.5 .5H47.5V47.5H.5ZM24 0V48M0 24H48M4 4L20 20M20 4L4 20M30 6H42V18H30ZM34 10H38V14H34ZM4 44V36H10V30H16V28M28 28H36V36H44V44H36V36", c, 1)],
    ashlar: c => [100, 70, P("M0 0L38 0L42 26L4 30ZM38 0L100 0L96 22L42 26ZM4 30L42 26L46 54L0 58ZM42 26L96 22L100 50L46 54ZM0 58L46 54L50 70L0 70ZM46 54L100 50L100 70L50 70Z", c, 1.2)],
    quipu: c => { let s = P("M0 5H60", c, 1.6); [[8, 70, [20, 34, 52]], [20, 88, [16, 40, 62, 74]], [32, 56, [26, 44]], [44, 80, [18, 30, 58]], [56, 64, [22, 50]]].forEach(([x, L, ks]) => { s += P(`M${x} 5C${x + 2} ${L * .4} ${x - 2} ${L * .7} ${x} ${L}`, c, 1.1); ks.forEach(k => s += E(x, k, 2.2, 1.6, c, 0, 0, c)); }); return [60, 96, s]; },
    chakana: c => [48, 28, P("M20 2H28V6H32V10H36V18H32V22H28V26H20V22H16V18H12V10H16V6H20Z", c, 1.1) + C(24, 14, 3, c, 1) + P("M0 .5H48M0 27.5H48M0 14H8M40 14H48", c, .8)],
    chinampa: c => [80, 60, P("M4 4H36V26H4ZM44 4H76V26H44ZM24 34H56V56H24ZM64 34H96V56H64ZM-16 34H16V56H-16Z", c, 1) + P("M38 12q2 -2 4 0M38 20q2 -2 4 0M18 30q2 -2 4 0M58 30q2 -2 4 0", c, .8) + [8, 16, 24, 32, 48, 56, 64, 72].map(x => D(x, 7.5, 1.3, c)).join("")],
    chalchihuitl: c => [44, 44, C(22, 22, 9, c, 1.1) + C(22, 22, 4, c, 1) + D(22, 9, 1.4, c) + D(35, 22, 1.4, c) + D(22, 35, 1.4, c) + D(9, 22, 1.4, c) + C(0, 0, 3, c, .9) + C(44, 0, 3, c, .9) + C(0, 44, 3, c, .9) + C(44, 44, 3, c, .9)],
    feathers: c => [24, 40, P("M12 38V5M12 4C20 10 20 28 12 38C4 28 4 10 12 4Z", c, 1) + C(12, 13, 2.6, c, .9) + P("M12 22L16 19M12 28L8 25", c, .7)],
    toron: c => { let s = ""; [[8, 10], [40, 14], [24, 34], [60, 30], [10, 56], [46, 58], [70, 70]].forEach(([x, y]) => s += P(`M${x} ${y}h9`, c, 3.2)); return [80, 80, s + P("M0 22C20 18 50 26 80 22M0 46C24 50 52 42 80 46M0 70C20 66 56 74 80 70", c, .7)]; },
    sahel: c => [36, 20, P("M0 19L9 1L18 19ZM18 1L27 19L36 1M4.5 19L9 10L13.5 19", c, 1)],
    bogolan: c => [64, 64, P("M0 .5H64M.5 0V64", c, 1.4) + C(16, 16, 4, c, 1) + D(16, 16, 1.2, c) + C(48, 48, 4, c, 1) + D(48, 48, 1.2, c) + P("M32 4L40 10L32 16L40 22L32 28M44 10L52 18M52 10L44 18M12 44L20 52M20 44L12 52M4 32H10M16 32H22M42 32H48M54 32H60", c, 1)],
    jaali: c => [40, 40, P("M12 12H28V28H12ZM20 8.7L31.3 20L20 31.3L8.7 20ZM0 20H8.7M31.3 20H40M20 0V8.7M20 31.3V40", c, 1)],
    bandhani: (c, o) => { const cl = (x, y) => [[0, -4.5], [4.5, 0], [0, 4.5], [-4.5, 0], [0, 0]].map(([a, b]) => C(x + a, y + b, 1.6, c, .9) + D(x + a, y + b, .6, o.k || c)).join(""); return [40, 40, cl(10, 10) + cl(30, 30)]; },
    stripes: (c, o) => [24, 24, P("M-6 6L6 -6M-6 30L30 -6M18 30L30 18", c, 1.4) + P("M-2 10L10 -2M10 26L26 10", o.k || c, 1.4)],
    laurel: c => { let s = P("M0 12H40", c, 1); for (let x = 4; x < 40; x += 9) s += E(x, 7, 4, 2, c, .9, -28) + E(x + 4, 17, 4, 2, c, .9, 28); return [40, 24, s]; },
    decimal: c => [64, 64, C(32, 32, 18, c, 1.1) + ring(32, 32, 14, 18, 10, c, 1, -90) + P("M32 32L32 20M32 32L40 36", c, 1.1) + C(0, 0, 7, c, .9) + C(64, 0, 7, c, .9) + C(0, 64, 7, c, .9) + C(64, 64, 7, c, .9)],
    circuit: c => [60, 60, P("M0 10H18V30H42V50H60M30 0V12M48 30H60M10 60V44H24", c, 1) + C(18, 30, 2.2, c, 1) + C(42, 50, 2.2, c, 1) + C(30, 12, 2.2, c, 1) + C(24, 44, 2.2, c, 1)],
    grid: c => [40, 40, P("M0 10H40M0 20H40M0 30H40M10 0V40M20 0V40M30 0V40", c, .5) + P("M0 .5H40M.5 0V40", c, 1)],
    dots: (c, o) => { const r = rnd((o.seed || 7) * 131 + 5); let s = ""; for (let k = 0; k < 30; k++) s += D(r() * 160, r() * 160, f1(.5 + r() * 1.3), c); return [160, 160, s]; }
  };

  /* emblems: large single watermarks drawn in a 300 × 300 box */
  const EM = {
    potdisc: c => C(150, 150, 120, c, 2) + C(150, 150, 96, c, 1.2) + P(Array.from({ length: 36 }, (_, k) => { const a = k * 10 * Math.PI / 180, r = k % 2 ? 96 : 120; return (k ? "L" : "M") + f1(150 + Math.cos(a) * r) + " " + f1(150 + Math.sin(a) * r); }).join("") + "Z", c, 1.4) + petals(150, 150, 8, 70, 18, c),
    sealsq: c => `<clipPath id='q'><rect x='54' y='112' width='192' height='134'/></clipPath><rect x='40' y='40' width='220' height='220' rx='18' fill='none' stroke='${c}' stroke-width='2.4'/>` + P("M64 64V92Q64 98 70 98H82Q88 98 88 92V64M58 64H94M110 80Q124 64 140 80Q124 96 110 80ZM140 80L148 72M140 80L148 88M168 64V96M178 64V96M188 64V96M206 64V88Q206 96 220 96Q234 96 234 88V64", c, 2.2) + `<g clip-path='url(#q)'>${[[90, 146], [150, 146], [210, 146], [90, 206], [150, 206], [210, 206], [120, 176], [180, 176], [60, 176], [240, 176]].map(([x, y]) => C(x, y, 30, c, 1.6)).join("")}</g>`,
    wingsun: c => C(150, 150, 34, c, 2.5) + P("M116 150C80 140 50 128 14 104C46 108 80 120 118 136M184 150C220 140 250 128 286 104C254 108 220 120 182 136M120 162C88 170 54 172 22 166M180 162C212 170 246 172 278 166M134 186C140 196 160 196 166 186", c, 2),
    bone: c => P("M110 30C150 22 190 30 196 60C204 110 196 200 180 268C170 280 130 282 116 270C98 200 92 110 100 60C102 44 104 34 110 30Z", c, 2) + E(136, 84, 8, 16, c, 1.6) + E(136, 160, 8, 16, c, 1.6) + E(136, 230, 8, 16, c, 1.6) + P("M136 70V100M136 84L156 74M136 146V176M136 160L156 150M136 216V246M136 230L156 220", c, 2.4),
    rosette16: c => petals(150, 150, 16, 110, 18, c, "none", 1.6) + C(150, 150, 22, c, 2) + C(150, 150, 130, c, 1.4),
    ionic: c => P("M40 120C40 80 90 70 110 100C122 120 104 142 86 136C70 130 74 110 88 110M260 120C260 80 210 70 190 100C178 120 196 142 214 136C230 130 226 110 212 110M30 76H270M40 64H260M110 100H190M126 140V290M174 140V290M138 140V290M150 140V290M162 140V290", c, 2),
    chakra: c => C(150, 150, 120, c, 3) + C(150, 150, 104, c, 1.2) + C(150, 150, 18, c, 3) + ring(150, 150, 18, 104, 24, c, 1.8) + Array.from({ length: 24 }, (_, k) => { const a = (k * 15 + 7.5) * Math.PI / 180; return D(150 + Math.cos(a) * 112, 150 + Math.sin(a) * 112, 2.4, c); }).join(""),
    bi: c => C(150, 150, 126, c, 2.4) + C(150, 150, 46, c, 2.4) + Array.from({ length: 60 }, (_, k) => { const a = k * 6 * Math.PI / 180 + (k % 2) * .05, r = 58 + (k % 5) * 14; return C(150 + Math.cos(a) * r, 150 + Math.sin(a) * r, 4, c, 1.1); }).join(""),
    wreath: c => { let s = ""; for (let k = 0; k < 26; k++) { const a = (200 + k * 11) * Math.PI / 180, x = 150 + Math.cos(a) * 110, y = 160 + Math.sin(a) * 110, rot = 200 + k * 11 + 120; s += E(x, y, 16, 6, c, 1.6, rot) + E(300 - x, y, 16, 6, c, 1.6, -rot); } return s + P("M150 272C110 262 70 230 48 180M150 272C190 262 230 230 252 180", c, 1.6); },
    lotus16: c => petals(150, 150, 8, 118, 34, c, "none", 1.8) + petals(150, 150, 8, 84, 26, c, "none", 1.4, 22.5) + C(150, 150, 26, c, 2) + C(150, 150, 132, c, 1),
    cartouche: c => `<rect x='30' y='30' width='240' height='240' rx='30' fill='none' stroke='${c}' stroke-width='2.4'/>` + E(150, 110, 60, 28, c, 2.4) + D(150, 110, 8, c) + P("M80 190H220M80 222H220", c, 5) + [110, 150, 190].map(x => D(x, 160, 7, c)).join(""),
    astrolabe: c => C(150, 160, 120, c, 2.4) + C(150, 160, 104, c, 1.2) + ring(150, 160, 104, 120, 72, c, .8) + C(150, 140, 70, c, 2) + P("M150 160L96 96M150 160L214 104M150 160L90 214M150 160L222 222M150 40V20", c, 1.6) + C(150, 14, 10, c, 2),
    triquetra: c => P("M150 60C210 110 210 190 150 230C90 190 90 110 150 60ZM70 200C80 130 150 100 210 130C200 200 130 240 70 200ZM230 200C220 130 150 100 90 130C100 200 170 240 230 200Z", c, 2.2) + C(150, 160, 60, c, 1.6),
    mon: c => C(150, 150, 120, c, 2) + petals(150, 150, 5, 92, 42, c, "none", 2) + C(150, 150, 14, c, 2),
    armillary: c => C(150, 150, 110, c, 2.2) + E(150, 150, 110, 36, c, 2) + E(150, 150, 110, 40, c, 1.6, -23) + E(150, 150, 36, 110, c, 1.6) + C(150, 150, 10, c, 2) + P("M150 260V296M110 296H190", c, 2.4),
    dial24: c => C(150, 150, 126, c, 2) + C(150, 150, 98, c, 1.4) + ring(150, 150, 104, 122, 24, c, 1.6) + C(150, 150, 60, c, 1.2) + P(star(150, 150, 30, 8, 8, -90), c, 1.6),
    inti: c => C(150, 150, 62, c, 2.4) + C(150, 150, 48, c, 1.2) + Array.from({ length: 16 }, (_, k) => { const a = k * 22.5 * Math.PI / 180, r1 = 76, r2 = k % 2 ? 112 : 134; return P(`M${f1(150 + Math.cos(a - .08) * r1)} ${f1(150 + Math.sin(a - .08) * r1)}L${f1(150 + Math.cos(a) * r2)} ${f1(150 + Math.sin(a) * r2)}L${f1(150 + Math.cos(a + .08) * r1)} ${f1(150 + Math.sin(a + .08) * r1)}`, c, 1.6); }).join("") + P("M128 140h10M162 140h10M140 172C146 178 154 178 160 172", c, 2.2),
    sunstone: c => C(150, 150, 132, c, 2) + C(150, 150, 110, c, 1.4) + C(150, 150, 84, c, 1.4) + ring(150, 150, 84, 110, 20, c, 1.2) + C(150, 150, 34, c, 2) + P(star(150, 150, 80, 36, 4, -45), c, 1.6) + ring(150, 150, 110, 132, 40, c, .8),
    agadez: c => C(150, 92, 52, c, 3) + C(150, 92, 30, c, 2) + P("M150 144V250M110 214L150 250L190 214M96 190H204M150 250L130 280H170Z", c, 3),
    sun16: c => C(150, 150, 54, c, 2.4) + C(150, 150, 40, c, 1.2) + petals(150, 150, 16, 128, 12, c, "none", 1.6),
    cockade: c => C(150, 150, 120, c, 2) + C(150, 150, 84, c, 2) + C(150, 150, 46, c, 2) + ring(150, 150, 46, 120, 48, c, .8),
    orbits: c => E(150, 150, 128, 46, c, 1.6) + E(150, 150, 128, 46, c, 1.6, 60) + E(150, 150, 128, 46, c, 1.6, -60) + C(150, 150, 14, c, 2.4) + D(278, 150, 5, c) + D(86, 39, 5, c) + D(86, 261, 5, c)
  };

  /* per destination: ink / accent / light colours, three light tiles, frieze band, emblem, two dark tiles (dk = accent on dark) */
  const PLACE = {
    mehrgarh: { ink: "#6A3E28", acc: "#B5652F", lite: "#F6D2A8", t: ["pottery", "steps", "mudbrick"], band: "pottery", em: "potdisc", d: ["steps", "dots"] },
    mohenjodaro: { ink: "#7A3B22", acc: "#B9603A", lite: "#F7D6B2", t: ["circles", "bond", "trefoil"], band: "pipal", em: "sealsq", d: ["trefoil", "circles"] },
    deir: { ink: "#3E4E7A", acc: "#B08A3A", lite: "#F3DDA6", t: ["papyrus", "lotus", "starceil"], band: "lotus", em: "wingsun", d: ["starceil", "papyrus"], dk: "#E8C56E" },
    anyang: { ink: "#2F5A4E", acc: "#8A5A2E", lite: "#CFE6D6", t: ["leiwen", "cracks", "bronzeband"], band: "bronzeband", em: "bone", d: ["leiwen", "cracks"] },
    babylon: { ink: "#1E3F8A", acc: "#C39A2E", lite: "#F2D27C", t: ["glazed", "rosette", "cuneiform"], band: "rosette", em: "rosette16", d: ["glazed", "cuneiform"], dk: "#E8C25A" },
    athens: { ink: "#2E5675", acc: "#A85A3A", lite: "#F3E7D2", t: ["meander", "eggdart", "scales"], band: "meander", em: "ionic", d: ["meander", "scales"] },
    pataliputra: { ink: "#6B4A2A", acc: "#3E6E5A", lite: "#F2DDB8", t: ["vedika", "palmette", "wheels"], band: "palmette", em: "chakra", d: ["wheels", "dots"] },
    changan: { ink: "#8A2A20", acc: "#2F5A4E", lite: "#F4D2B8", t: ["cloud", "lozenge", "lattice"], band: "cloud", em: "bi", d: ["cloud", "lozenge"] },
    rome: { ink: "#7A3A2A", acc: "#2E4E6E", lite: "#F6DCC2", t: ["opus", "guilloche", "tesserae"], band: "guilloche", em: "wreath", d: ["opus", "tesserae"] },
    ujjain: { ink: "#5A3A7A", acc: "#C0622F", lite: "#FFD9A0", t: ["yantra", "naks", "lotusrow"], band: "lotusrow", em: "lotus16", d: ["naks", "yantra"] },
    maya: { ink: "#1F5A5E", acc: "#A8402E", lite: "#F2E3C6", t: ["glyphs", "fret", "jaguar"], band: "fret", em: "cartouche", d: ["glyphs", "jaguar"] },
    baghdad: { ink: "#1E5A66", acc: "#B08A3A", lite: "#F1D79A", t: ["khatam", "hexstar", "arches"], band: "khatam", em: "astrolabe", d: ["hexstar", "khatam"], dk: "#E8C56E" },
    iceland: { ink: "#2E4A52", acc: "#6A7A3A", lite: "#E6F2F0", t: ["herring", "plait", "runes"], band: "plait", em: "triquetra", d: ["runes", "herring"] },
    heian: { ink: "#4A3A7A", acc: "#B04A6A", lite: "#F3E9F7", t: ["seigaiha", "kikko", "sakura"], band: "seigaiha", em: "mon", d: ["seigaiha", "sakura"] },
    kaifeng: { ink: "#2A5A48", acc: "#A0462E", lite: "#E8F1E2", t: ["icecrack", "waves", "coins"], band: "waves", em: "armillary", d: ["icecrack", "coins"] },
    venice: { ink: "#2A3A6A", acc: "#B38A4A", lite: "#F7E7C4", t: ["quatrefoil", "terrazzo", "lagoon"], band: "lagoon", em: "dial24", d: ["quatrefoil", "terrazzo"], dk: "#E8C56E" },
    cusco: { ink: "#5A3A2E", acc: "#B04A2E", lite: "#F4E2C4", t: ["tocapu", "ashlar", "quipu"], band: "chakana", em: "inti", d: ["ashlar", "tocapu"] },
    tenochtitlan: { ink: "#2E4A4E", acc: "#B0402A", lite: "#F0E1C0", t: ["chinampa", "chalchihuitl", "feathers"], band: "feathers", em: "sunstone", d: ["chalchihuitl", "chinampa"] },
    timbuktu: { ink: "#6A4020", acc: "#2E5A6A", lite: "#FFF0D4", t: ["toron", "sahel", "bogolan"], band: "sahel", em: "agadez", d: ["bogolan", "sahel"] },
    jaipur: { ink: "#8A3A4A", acc: "#C0703A", lite: "#FFE8DC", t: ["jaali", "bandhani", "lattice"], band: "arches", em: "sun16", d: ["jaali", "bandhani"] },
    paris: { ink: "#2A3A6A", acc: "#B0302A", lite: "#F3EEE6", t: ["stripes", "laurel", "decimal"], band: "laurel", em: "cockade", d: ["decimal", "laurel"] },
    today: { ink: "#2A3A6A", acc: "#3E7F80", lite: "#E9F0FF", t: ["circuit", "grid", "dots"], band: "circuit", em: "orbits", d: ["circuit", "grid"] }
  };
  const ORDER = Object.keys(PLACE);

  const tile = (n, c, o = {}, sc = 1, p = "0 0") => { const [w, h, b] = T[n](c, o); return { i: SVG(w, h, b), s: `${f1(w * sc)}px ${f1(h * sc)}px`, r: "repeat", p }; };
  const band = (n, c, o = {}, h = 26, at = "top", y = 0) => { const [w, hh, b] = T[n](c, o), sc = h / hh; return { i: SVG(w, hh, b), s: `${f1(w * sc)}px ${h}px`, r: "repeat-x", p: `0 ${at} ${y}px` }; };
  const emb = (n, c, size = 300, p = "right -60px top 40px") => ({ i: SVG(300, 300, EM[n](c)), s: `${size}px ${size}px`, r: "no-repeat", p });
  const grad = g => ({ i: g, s: "100% 100%", r: "no-repeat", p: "0 0" });
  const apply = (el, L) => { if (!el) return; el.style.backgroundImage = L.map(l => l.i).join(","); el.style.backgroundSize = L.map(l => l.s).join(","); el.style.backgroundRepeat = L.map(l => l.r).join(","); el.style.backgroundPosition = L.map(l => l.p).join(","); el.classList.add("mot"); };

  return function dress(page, id) {
    if (!page) return;
    const B = PLACE[id] || PLACE.today, k = Math.max(0, ORDER.indexOf(id));
    const ink = a => hexRgba(B.ink, a), acc = a => hexRgba(B.acc, a), lite = a => hexRgba(B.lite, a), dk = a => hexRgba(B.dk || B.lite, a);
    const [t1, t2, t3] = B.t, [d1, d2] = B.d;
    /* seven arrangements for the light chapters; each journey starts the rotation at a different point,
       so the same chapter is dressed differently from one destination to the next */
    const R = [
      () => [band(B.band, ink(.2), {}, 26, "top", 14), emb(B.em, ink(.07), 340, "right -110px top 60px"), null, tile(t1, ink(.085), { k: acc(.1) }, 1)],
      () => [band(B.band, acc(.2), {}, 22, "bottom", 8), null, tile(t2, ink(.085), { k: acc(.1) }, 1.25)],
      () => [band(B.band, ink(.18), {}, 24, "bottom", 16), null, tile(t3, ink(.08), { k: acc(.1) }, .9)],
      () => [emb(B.em, acc(.08), 300, "left -100px top 30px"), null, tile(t1, acc(.09), { k: ink(.08) }, 1.4)],
      () => [band(B.band, acc(.2), {}, 24, "top", 14), emb(B.em, ink(.065), 380, "left -150px bottom -70px"), null, tile(t2, ink(.07), { k: acc(.08) }, .8, "12px 6px")],
      () => [band(B.band, ink(.16), {}, 22, "top", 12), null, tile(t3, acc(.085), { k: ink(.08) }, 1.3, "20px 10px")],
      () => [emb(B.em, ink(.06), 260, "right -70px bottom 40px"), null, tile(t1, ink(.06), { k: acc(.07) }, .7)]
    ];
    const light = [
      [".x-over", "radial-gradient(90% 55% at 88% 42%,var(--d-glow),transparent 70%)"],
      [".tl-pin .pin-stage", "linear-gradient(180deg,var(--d-paper) 0%,var(--d-paper2) 100%)"],
      [".x-place", "radial-gradient(90% 55% at 10% 55%,var(--d-glow),transparent 70%)"],
      [".x-life", "radial-gradient(100% 50% at 80% 60%,var(--d-glow),transparent 72%)"],
      [".x-know", "radial-gradient(90% 55% at 88% 42%,var(--d-glow),transparent 70%)"],
      [".x-world", "radial-gradient(100% 50% at 80% 60%,var(--d-glow),transparent 72%)"],
      [".x-src", "radial-gradient(90% 55% at 10% 55%,var(--d-glow),transparent 70%)"]
    ];
    light.forEach(([sel, g], i) => page.querySelectorAll(sel).forEach(el => { const L = R[(i + k) % R.length](), n = L.indexOf(null); if (g.startsWith("linear")) { L.splice(n, 1); L.push(grad(g)); } else L[n] = grad(g); apply(el, L); }));
    page.querySelectorAll(".x-onward").forEach(el => apply(el, [band(B.band, ink(.2), {}, 26, "top", 18), emb(B.em, lite(.24), 360, "right -120px bottom -40px"), grad("linear-gradient(180deg,var(--d-paper) 0%,var(--d-sky2) 55%,var(--d-sky1) 100%)")]));
    /* dark chapters: the clock story, the instrument close-up and the gallery */
    const darkG = "linear-gradient(180deg,var(--d-dark) 0%,#171B36 70%,#1E2242 100%)";
    page.querySelectorAll(".x-time,.x-time2").forEach((el, j) => apply(el, j % 2
      ? [tile(d2, dk(.07), { k: dk(.1), seed: k + 3 }, 1.3), emb(B.em, lite(.045), 320, "left -110px bottom 60px"), grad(darkG)]
      : [band(B.band, dk(.14), {}, 24, "top", 20), tile(d1, dk(.07), { k: dk(.1), seed: k }, 1.1), emb(B.em, lite(.05), 360, "right -130px top 120px"), grad(darkG)]));
    page.querySelectorAll(".ins-pin .pin-stage").forEach(el => apply(el, [emb(B.em, lite(.055), 420, "center top 40px"), tile(d2, dk(.055), { k: dk(.085), seed: k + 5 }, 1), grad("radial-gradient(110% 62% at 50% 30%,rgba(255,226,186,.13),rgba(0,0,0,0) 62%)"), grad("linear-gradient(180deg,var(--d-dark),#171B36)")]));
    page.querySelectorAll(".x-art").forEach(el => apply(el, [band(B.band, dk(.12), {}, 22, "top", 56), tile(d1, dk(.045), { k: dk(.065), seed: k + 9 }, 1.5), grad("radial-gradient(120% 60% at 50% 30%,#3A302D 0%,#28211F 60%,#1F1A19 100%)")]));
  };
})();
  return kaalDress.run(page, id);
}
