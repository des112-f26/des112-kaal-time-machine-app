/* =====================================================================
   KAAL · astronomy and calendars
   Sun: Meeus, Astronomical Algorithms ch. 25 (low precision, ~0.01°).
   Moon: Meeus ch. 47, principal periodic terms (~0.02°).
   Ayanāṃśa: Lahiri, as used by the Indian Calendar Reform Committee.
   ===================================================================== */
window.KAAL = window.KAAL || {};
KAAL.astro = (() => {
  const RAD = Math.PI / 180, sin = d => Math.sin(d * RAD), cos = d => Math.cos(d * RAD), norm = a => ((a % 360) + 360) % 360;
  const jd = (d = new Date()) => d.getTime() / 86400000 + 2440587.5;
  const dateOf = j => new Date((j - 2440587.5) * 86400000);

  function sun(j) {
    const T = (j - 2451545) / 36525, L0 = 280.46646 + 36000.76983 * T + .0003032 * T * T, M = 357.52911 + 35999.05029 * T - .0001537 * T * T;
    const C = (1.914602 - .004817 * T - .000014 * T * T) * sin(M) + (.019993 - .000101 * T) * sin(2 * M) + .000289 * sin(3 * M);
    const Om = 125.04 - 1934.136 * T, lon = norm(L0 + C - .00569 - .00478 * sin(Om));
    const eps = 23.439291 - .0130042 * T + .00256 * cos(Om);
    const ra = norm(Math.atan2(cos(eps) * sin(lon), cos(lon)) / RAD), dec = Math.asin(sin(eps) * sin(lon)) / RAD;
    return { lon, ra, dec, L0: norm(L0) };
  }
  /* principal terms of Meeus table 47.A: [D, M, M′, F, Σl] */
  const ML = [[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487]];
  function moon(j) {
    const T = (j + 69 / 86400 - 2451545) / 36525, T2 = T * T, T3 = T2 * T;
    const Lp = 218.3164477 + 481267.88123421 * T - .0015786 * T2 + T3 / 538841, D = 297.8501921 + 445267.1114034 * T - .0018819 * T2 + T3 / 545868;
    const M = 357.5291092 + 35999.0502909 * T - .0001536 * T2, Mp = 134.9633964 + 477198.8675055 * T + .0087414 * T2 + T3 / 69699, F = 93.272095 + 483202.0175233 * T - .0036539 * T2;
    const A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.29 * T, E = 1 - .002516 * T - .0000074 * T2;
    let sl = 0;
    for (const [d, m, mp, f, l] of ML) { const e = Math.abs(m) === 1 ? E : Math.abs(m) === 2 ? E * E : 1; sl += l * e * sin(d * D + m * M + mp * Mp + f * F); }
    sl += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
    const Om = 125.04452 - 1934.136261 * T;
    return norm(Lp + sl / 1e6 - .00478 * sin(Om));
  }
  /* Lahiri ayanāṃśa: 23°15′00.658″ at 1956-03-21, advanced by general precession */
  const ayan = j => { const p = t => (5029.0966 * t + 1.11113 * t * t) / 3600, T = (j - 2451545) / 36525, T0 = (2435553.5 - 2451545) / 36525; return 23.245524743 + p(T) - p(T0); };
  const elong = j => norm(moon(j) - sun(j).lon);

  /* time of the most recent new moon before j (iterative) */
  function newMoonBefore(j) {
    let t = j - elong(j) / 12.1907;
    for (let i = 0; i < 6; i++) { let e = elong(t); if (e > 180) e -= 360; t -= e / 12.1907; }
    return t;
  }
  /* time the Sun last entered its current sidereal sign */
  function sankrantiBefore(j) {
    const sid = j2 => norm(sun(j2).lon - ayan(j2)), s0 = Math.floor(sid(j) / 30) * 30;
    let t = j - (norm(sid(j) - s0)) / .9856;
    for (let i = 0; i < 5; i++) { let d = norm(sid(t) - s0); if (d > 180) d -= 360; t -= d / .9856; }
    return t;
  }

  /* sunrise and sunset (UTC ms) for a calendar date at a place — NOAA-style approximation */
  function sunTimes(date, lat, lon) {
    const d0 = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12) - lon / 15 * 3600000;
    const j = d0 / 86400000 + 2440587.5, s = sun(j);
    let eot = (s.L0 - .0057183 - s.ra); eot = ((eot + 540) % 360) - 180; // degrees
    const noon = d0 - eot * 4 * 60000;
    const cH = (sin(-.833) - sin(lat) * sin(s.dec)) / (cos(lat) * cos(s.dec));
    if (cH > 1) return { noon, rise: null, set: null, polar: "night" };
    if (cH < -1) return { noon, rise: null, set: null, polar: "day" };
    const H = Math.acos(cH) / RAD;
    return { noon, rise: noon - H * 4 * 60000, set: noon + H * 4 * 60000, dec: s.dec };
  }

  const TITHI = ["Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī", "Ṣaṣṭhī", "Saptamī", "Aṣṭamī", "Navamī", "Daśamī", "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī", "Pūrṇimā", "Amāvasyā"];
  const NAK = ["Aśvinī", "Bharaṇī", "Kṛttikā", "Rohiṇī", "Mṛgaśirā", "Ārdrā", "Punarvasu", "Puṣya", "Āśleṣā", "Maghā", "Pūrva Phalgunī", "Uttara Phalgunī", "Hasta", "Citrā", "Svātī", "Viśākhā", "Anurādhā", "Jyeṣṭhā", "Mūla", "Pūrva Āṣāḍhā", "Uttara Āṣāḍhā", "Śravaṇa", "Dhaniṣṭhā", "Śatabhiṣā", "Pūrva Bhādrapadā", "Uttara Bhādrapadā", "Revatī"];
  const YOGA = ["Viṣkambha", "Prīti", "Āyuṣmān", "Saubhāgya", "Śobhana", "Atigaṇḍa", "Sukarmā", "Dhṛti", "Śūla", "Gaṇḍa", "Vṛddhi", "Dhruva", "Vyāghāta", "Harṣaṇa", "Vajra", "Siddhi", "Vyatīpāta", "Varīyān", "Parigha", "Śiva", "Siddha", "Sādhya", "Śubha", "Śukla", "Brahma", "Indra", "Vaidhṛti"];
  const KAR = ["Bava", "Bālava", "Kaulava", "Taitila", "Gara", "Vaṇija", "Viṣṭi"];
  const VARA = ["Ravivāra", "Somavāra", "Maṅgalavāra", "Budhavāra", "Guruvāra", "Śukravāra", "Śanivāra"];
  const VARA_EN = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const RASI = ["Meṣa", "Vṛṣabha", "Mithuna", "Karka", "Siṃha", "Kanyā", "Tulā", "Vṛścika", "Dhanu", "Makara", "Kumbha", "Mīna"];
  const MASA = ["Caitra", "Vaiśākha", "Jyeṣṭha", "Āṣāḍha", "Śrāvaṇa", "Bhādrapada", "Āśvina", "Kārttika", "Mārgaśīrṣa", "Pauṣa", "Māgha", "Phālguna"];

  function lunarMonth(j) {
    const nm = newMoonBefore(j), nm2 = newMoonBefore(nm + 31), sid = t => Math.floor(norm(sun(t).lon - ayan(t)) / 30);
    const s0 = sid(nm), s1 = sid(nm2);
    return { i: (s0 + 1) % 12, name: MASA[(s0 + 1) % 12], adhika: s0 === s1, start: nm, end: nm2 };
  }

  function panchanga(date = new Date(), place = [23.18, 75.78]) {
    const j = jd(date), s = sun(j), m = moon(j), a = ayan(j), e = norm(m - s.lon);
    const ti = Math.floor(e / 12), sidS = norm(s.lon - a), sidM = norm(m - a);
    const k = Math.floor(e / 6), kar = k === 0 ? "Kiṃstughna" : k >= 57 ? ["Śakuni", "Catuṣpāda", "Nāga"][k - 57] : KAR[(k - 1) % 7];
    const st = sunTimes(date, place[0], place[1]);
    let rise = st.rise; if (rise && rise > date.getTime()) rise = sunTimes(new Date(date.getTime() - 86400000), place[0], place[1]).rise;
    const sinceRise = rise ? (date.getTime() - rise) / 60000 : null;
    const lm = lunarMonth(j);
    return {
      tithi: ti + 1, tithiName: ti === 14 ? TITHI[14] : ti === 29 ? TITHI[15] : TITHI[ti % 15], paksha: ti < 15 ? "Śukla" : "Kṛṣṇa", tithiLeft: (12 - (e % 12)) / 12.1907,
      nak: NAK[Math.floor(sidM / (360 / 27))], nakI: Math.floor(sidM / (360 / 27)), yoga: YOGA[Math.floor(norm(sidS + sidM) / (360 / 27))], karana: kar,
      rasi: RASI[Math.floor(sidS / 30)], moonRasi: RASI[Math.floor(sidM / 30)], month: lm, elong: e, illum: (1 - cos(e)) / 2, waxing: e < 180,
      sunLon: s.lon, sidSun: sidS, sidMoon: sidM, ayan: a, rise, set: st.set, sinceRise,
      muhurta: sinceRise != null ? Math.floor(((sinceRise % 1440) + 1440) % 1440 / 48) + 1 : null, ghatika: sinceRise != null ? (((sinceRise % 1440) + 1440) % 1440) / 24 : null
    };
  }

  /* ---------- calendar conversions ---------- */
  const fmt = (cal, opt, d) => { try { return new Intl.DateTimeFormat("en-GB-u-ca-" + cal, Object.assign({ timeZone: "UTC" }, opt)).format(d); } catch (e) { return null; } };
  function julianDate(j) { // JD → Julian calendar (Meeus 7)
    const Z = Math.floor(j + .5), B = Z + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E), month = E < 14 ? E - 1 : E - 13, year = month > 2 ? C - 4716 : C - 4715; return [year, month, day];
  }
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const yr = y => y > 0 ? y + " CE" : (1 - y) + " BCE";
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const TZ = ["Imix", "Ik’", "Ak’b’al", "K’an", "Chikchan", "Kimi", "Manik’", "Lamat", "Muluk", "Ok", "Chuwen", "Eb’", "B’en", "Ix", "Men", "K’ib’", "Kab’an", "Etz’nab’", "Kawak", "Ajaw"];
  const HAAB = ["Pop", "Wo’", "Sip", "Sotz’", "Sek", "Xul", "Yaxk’in", "Mol", "Ch’en", "Yax", "Sak’", "Keh", "Mak", "K’ank’in", "Muwan", "Pax", "K’ayab", "Kumk’u", "Wayeb’"];
  const EGY = ["Thoth", "Phaophi", "Athyr", "Choiak", "Tybi", "Mechir", "Phamenoth", "Pharmouthi", "Pachon", "Payni", "Epiphi", "Mesore"];
  const FR = ["Vendémiaire", "Brumaire", "Frimaire", "Nivôse", "Pluviôse", "Ventôse", "Germinal", "Floréal", "Prairial", "Messidor", "Thermidor", "Fructidor"];
  const FRD = ["Primidi", "Duodi", "Tridi", "Quartidi", "Quintidi", "Sextidi", "Septidi", "Octidi", "Nonidi", "Décadi"];
  const TAMM = ["Cittirai", "Vaikāci", "Āni", "Āṭi", "Āvaṇi", "Puraṭṭāci", "Aippaci", "Kārttikai", "Mārkaḻi", "Tai", "Māci", "Paṅkuni"];
  const SAMV = ["Prabhava", "Vibhava", "Śukla", "Pramoduta", "Prajotpatti", "Āṅgīrasa", "Śrīmukha", "Bhava", "Yuva", "Dhātu", "Īśvara", "Bahudhānya", "Pramāthi", "Vikrama", "Vṛṣa", "Citrabhānu", "Svabhānu", "Tāraṇa", "Pārthiva", "Vyaya", "Sarvajit", "Sarvadhāri", "Virodhi", "Vikṛti", "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi", "Hevilambi", "Vilambi", "Vikāri", "Śārvari", "Plava", "Śubhakṛt", "Śobhakṛt", "Krodhi", "Viśvāvasu", "Parābhava", "Plavaṅga", "Kīlaka", "Saumya", "Sādhāraṇa", "Virodhikṛt", "Paridhāvi", "Pramādi", "Ānanda", "Rākṣasa", "Nala", "Piṅgala", "Kālayukti", "Siddhārthi", "Raudri", "Durmati", "Dundubhi", "Rudhirodgāri", "Raktākṣi", "Krodhana", "Akṣaya"];
  const BEN = [["Boishakh", 31], ["Joishtho", 31], ["Asharh", 31], ["Shrabon", 31], ["Bhadro", 31], ["Ashshin", 31], ["Kartik", 30], ["Ogrohayon", 30], ["Poush", 30], ["Magh", 30], ["Falgun", 29], ["Choitro", 30]];
  const NAN = [["Chet", 31], ["Vaisakh", 31], ["Jeth", 31], ["Harh", 31], ["Sawan", 31], ["Bhadon", 30], ["Assu", 30], ["Katak", 30], ["Maghar", 30], ["Poh", 30], ["Magh", 30], ["Phagun", 30]];
  const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const dayN = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const SEKKI = ["Spring equinox (Shunbun)", "Clear and bright (Seimei)", "Grain rain (Kokuu)", "Start of summer (Rikka)", "Grain full (Shōman)", "Grain in ear (Bōshu)", "Summer solstice (Geshi)", "Minor heat (Shōsho)", "Major heat (Taisho)", "Start of autumn (Risshū)", "End of heat (Shosho)", "White dew (Hakuro)", "Autumn equinox (Shūbun)", "Cold dew (Kanro)", "Frost descends (Sōkō)", "Start of winter (Rittō)", "Minor snow (Shōsetsu)", "Major snow (Taisetsu)", "Winter solstice (Tōji)", "Minor cold (Shōkan)", "Major cold (Daikan)", "Start of spring (Risshun)", "Rain water (Usui)", "Insects awaken (Keichitsu)"];

  function equinoxDay(Y) { // Paris local day containing the September equinox
    let t = jd(new Date(Date.UTC(Y, 8, 22, 12)));
    for (let i = 0; i < 6; i++) { let d = norm(sun(t).lon - 180); if (d > 180) d -= 360; t -= d / .9856; }
    const paris = new Date((t - 2440587.5) * 86400000 + 561000);
    return dayN(paris.getUTCFullYear(), paris.getUTCMonth() + 1, paris.getUTCDate());
  }

  function calendars(date = new Date()) {
    const local = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
    const Y = local.getUTCFullYear(), M = local.getUTCMonth() + 1, D = local.getUTCDate(), j = jd(local), J0 = Math.floor(j + .5), out = {};
    out.gregorian = [D + " " + MON[M - 1] + " " + yr(Y), ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][local.getUTCDay()]];
    const [jy, jm, jdd] = julianDate(j); out.julian = [jdd + " " + MON[jm - 1] + " " + yr(jy), "13 days behind the Gregorian"];
    out.shaka = [fmt("indian", { day: "numeric", month: "long", year: "numeric" }, local), "Śaka era"];
    out.chinese = [fmt("chinese", { day: "numeric", month: "long", year: "numeric" }, local), "Lunar month and day; year in the 60-year cycle"];
    out.japanese = [fmt("japanese", { day: "numeric", month: "long", year: "numeric", era: "long" }, local), SEKKI[Math.floor(sun(j).lon / 15)]];
    out.hijri = [fmt("islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }, local), "Umm al-Qura reckoning"];
    out.hebrew = [fmt("hebrew", { day: "numeric", month: "long", year: "numeric" }, local), "Anno Mundi"];
    out.persian = [fmt("persian", { day: "numeric", month: "long", year: "numeric" }, local), "Solar Hijri"];
    out.ethiopian = [fmt("ethiopic", { day: "numeric", month: "long", year: "numeric" }, local), "Ethiopian reckoning"];
    // Egyptian (era of Nabonassar)
    const ed = J0 - 1448638, ey = Math.floor(ed / 365) + 1, edo = ((ed % 365) + 365) % 365, em = Math.floor(edo / 30);
    out.egyptian = [em < 12 ? (edo % 30 + 1) + " " + EGY[em] : "Epagomenal day " + (edo - 359), "Year " + ey.toLocaleString("en") + " of Nabonassar"];
    // Maya
    const md = J0 - 584283, tz = ((md + 3) % 13 + 13) % 13 + 1, tn = TZ[((md + 19) % 20 + 20) % 20], hb = ((md + 348) % 365 + 365) % 365;
    out.tzolkin = [tz + " " + tn, "Day " + ((((md + 159) % 260) + 260) % 260 + 1) + " of 260"];
    out.haab = [(hb % 20) + " " + HAAB[Math.floor(hb / 20)], "Day " + (hb + 1) + " of 365"];
    const lc = [Math.floor(md / 144000), Math.floor(md % 144000 / 7200), Math.floor(md % 7200 / 360), Math.floor(md % 360 / 20), md % 20];
    out.longcount = [lc.join("."), "Days since 11 August 3114 BCE: " + md.toLocaleString("en")];
    // French Republican
    let fy = Y, fs = equinoxDay(Y); const today = dayN(Y, M, D);
    if (today < fs) { fy = Y - 1; fs = equinoxDay(Y - 1); }
    const fi = today - fs, fm = Math.floor(fi / 30);
    out.french = [fm < 12 ? (fi % 30 + 1) + " " + FR[fm] + ", Year " + (fy - 1791) : "Complementary day " + (fi - 359) + ", Year " + (fy - 1791), fm < 12 ? FRD[fi % 10] + " of décade " + (Math.floor((fi % 30) / 10) + 1) : "Sansculottides"];
    // Hindu lunisolar (Vikram), Tamil, Bengali, Nanakshahi
    const p = panchanga(new Date(local.getTime() - 6.5 * 3600000), [23.18, 75.78]), lm = p.month;
    const vs = (M <= 4 && lm.i >= 9) ? Y + 56 : Y + 57;
    out.vikram = [(lm.adhika ? "Adhika " : "") + lm.name + " " + p.paksha + " " + p.tithiName, "Vikram Samvat " + vs + " (estimated)"];
    const sk = sankrantiBefore(j), tdays = Math.floor(j - sk) + 1, tm = Math.floor(norm(sun(j).lon - ayan(j)) / 30);
    const tamY = (M < 4 || (M === 4 && tm === 11)) ? Y - 1 : Y;
    out.tamil = [tdays + " " + TAMM[tm], SAMV[((tamY - 1987) % 60 + 60) % 60] + " year"];
    let by = Y - 593, bstart = dayN(Y, 4, 14); if (today < bstart) { by--; bstart = dayN(Y - 1, 4, 14); }
    let bi = today - bstart, bm = 0; const bl = BEN.map(([n, l], i) => [n, i === 10 && leap(bstart > dayN(Y, 1, 1) ? Y + 1 : Y) ? 30 : l]);
    while (bm < 11 && bi >= bl[bm][1]) { bi -= bl[bm][1]; bm++; }
    out.bengali = [(bi + 1) + " " + bl[bm][0] + " " + by, "Bangabda (Bangladesh, revised)"];
    let ny = Y - 1468, nstart = dayN(Y, 3, 14); if (today < nstart) { ny--; nstart = dayN(Y - 1, 3, 14); }
    let ni = today - nstart, nm = 0; const nl = NAN.map(([n, l], i) => [n, i === 11 && leap(new Date(nstart * 86400000).getUTCFullYear() + 1) ? 31 : l]);
    while (nm < 11 && ni >= nl[nm][1]) { ni -= nl[nm][1]; nm++; }
    out.nanakshahi = [(ni + 1) + " " + nl[nm][0] + " " + ny, "Nanakshahi (2003 rules)"];
    for (const k in out) if (!out[k][0]) out[k] = ["Not available in this browser", "Your browser lacks this calendar’s data"];
    return out;
  }

  /* years elapsed since the traditional start of the Kali Yuga (JD 588465.5) */
  const kaliYears = (d = new Date()) => (jd(d) - 588465.5) / 365.25636;

  return { jd, dateOf, sun, moon, ayan, elong, newMoonBefore, sunTimes, panchanga, calendars, kaliYears, RASI, MASA, NAK, VARA, VARA_EN, TITHI, SEKKI, ord, yr };
})();
