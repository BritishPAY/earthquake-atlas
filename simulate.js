'use strict';
/* ===========================================================
   Атлас землетрясений — «Устроить землетрясение» (сценарий пользователя)

   Пользователь выбирает эпицентр (клик по карте, готовое место или случайно),
   силу, глубину и тип разлома — и видит последствия на карте:
   волны P и S, зоны интенсивности IV…X+, города в зоне с населением,
   а в Казахстане — условные повреждения зданий (сетка OSM ~1 км).

   Все расчёты — те же, что для реальных событий каталога:
   длина разрыва — Уэллс и Копперсмит (1994), интенсивность — Allen, Wald & Worden (2012),
   повреждения — макросейсмический метод Лагомарсино–Джовинацци (2006)
   с биномиальным распределением степеней D0…D5.

   Сценарий записывается в массивы EQ как «виртуальное событие» с индексом N
   (сразу после каталога): фильтры, поиск и списки его не видят (они идут до N),
   а функции зон и зданий (computeKzEvent, applyCityIntensity, selectKz3Event)
   работают с ним как с обычным событием.
   Подключается после app.js и enhance.js.
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const SIM = N;                                    // index of the virtual scenario event
  const KZ_NC = META.countries.indexOf('Kazakhstan');
  const STY_IDX = { 'strike-slip': META.styles.indexOf('strike-slip'), reverse: META.styles.indexOf('reverse'), normal: META.styles.indexOf('normal') };
  const STY_RU = { 'strike-slip': 'сдвиг', reverse: 'взброс', normal: 'сброс', point: 'точечный очаг' };

  const LEVELS = [4, 5, 6, 7, 8, 9, 10];
  const ROMAN = { 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X+' };
  const LEVEL_COLOR = { 4: '#5FB8D9', 5: '#57CFA0', 6: '#E8D547', 7: '#E8A13A', 8: '#E8642F', 9: '#D6293D', 10: '#A3123A' };
  const LEVEL_FILL = { 4: 0.10, 5: 0.13, 6: 0.17, 7: 0.22, 8: 0.27, 9: 0.32, 10: 0.38 };
  const LEVEL_TEXT = {
    4: 'Ощущают многие в помещениях: дребезжит посуда, скрипят двери.',
    5: 'Ощущают почти все, спящие просыпаются; падают мелкие предметы, трескается штукатурка.',
    6: 'Страшно, трудно устоять; сдвигается мебель, трещины в стенах слабых зданий.',
    7: 'Повреждения плохо построенных зданий, падают трубы, карнизы, облицовка.',
    8: 'Сильные повреждения обычных зданий, обрушения отдельных слабых.',
    9: 'Серьёзные повреждения даже прочных зданий, многие слабые рушатся.',
    10: 'Большинство зданий разрушено, трещины и оползни в грунте.',
  };
  const DMG_LABEL = ['без повреждений', 'лёгкие (трещины в штукатурке)', 'умеренные (трещины в стенах)', 'значительные (обрушение перегородок, трещины в несущих стенах)', 'тяжёлые (частичное обрушение)', 'разрушение'];
  const V_P = 6.5, V_S = 3.6;                       // km/s, typical crustal P and S wave speeds
  const KZ_BOX = { lat0: 39.0, lat1: 56.5, lon0: 45.0, lon1: 90.0 };   // Kazakhstan + border mountains (Tien Shan, Altai)
  const KZ_VIEW = { lat0: 40.5, lat1: 55.5, lon0: 46.5, lon1: 87.5 };

  // ready-made places. Historical magnitudes and epicentres are approximate (macroseismic estimates).
  const KZ_PRESETS = [
    { n: 'Под Алматы', lat: 43.20, lon: 76.95, mw: 7.0, dep: 15, sty: 'reverse', strike: 80, note: 'Заилийский Алатау, разлом у южной окраины города' },
    { n: 'Верненское 1887', lat: 43.10, lon: 76.80, mw: 7.3, dep: 20, sty: 'reverse', strike: 80, note: 'Повторение землетрясения, разрушившего г. Верный (≈M7,3)' },
    { n: 'Чиликское 1889', lat: 43.20, lon: 78.70, mw: 8.1, dep: 20, sty: 'reverse', strike: 75, note: 'Одно из сильнейших в Тянь-Шане (оценки M8,0–8,3)' },
    { n: 'Кеминское 1911', lat: 42.85, lon: 77.30, mw: 7.9, dep: 20, sty: 'reverse', strike: 80, note: 'Разрыв ≈200 км по долинам Чон-Кемина и Чилика (оценки M7,7–8,2)' },
    { n: 'Жаркент', lat: 44.17, lon: 80.00, mw: 7.0, dep: 15, sty: 'reverse', strike: 95, note: 'Джунгарский Алатау' },
    { n: 'Шымкент', lat: 42.30, lon: 69.80, mw: 6.5, dep: 15, sty: 'strike-slip', strike: 130, note: 'Каратау, продолжение Таласо-Ферганского разлома' },
    { n: 'Усть-Каменогорск', lat: 49.95, lon: 82.60, mw: 6.5, dep: 15, sty: 'reverse', strike: 130, note: 'Алтай' },
    { n: 'Астана', lat: 51.17, lon: 71.43, mw: 5.5, dep: 10, sty: 'strike-slip', strike: 90, note: 'Сейсмически спокойный район — для сравнения' },
  ];
  const WORLD_PRESETS = [
    { n: 'Токио', lat: 35.30, lon: 139.40, mw: 7.9, dep: 25, sty: 'reverse', strike: 120, note: 'Сагамский жёлоб, как Великое Кантоское 1923' },
    { n: 'Стамбул', lat: 40.80, lon: 28.60, mw: 7.4, dep: 12, sty: 'strike-slip', strike: 85, note: 'Северо-Анатолийский разлом под Мраморным морем' },
    { n: 'Лос-Анджелес', lat: 34.20, lon: -117.60, mw: 7.8, dep: 12, sty: 'strike-slip', strike: 120, note: 'Южный участок разлома Сан-Андреас' },
    { n: 'Сан-Франциско', lat: 37.70, lon: -122.50, mw: 7.8, dep: 10, sty: 'strike-slip', strike: 145, note: 'Как землетрясение 1906 года' },
    { n: 'Тегеран', lat: 35.75, lon: 51.40, mw: 7.0, dep: 15, sty: 'reverse', strike: 100, note: 'Разлом Мошa и северный край города' },
    { n: 'Катманду', lat: 28.10, lon: 84.70, mw: 7.8, dep: 15, sty: 'reverse', strike: 110, note: 'Гималайский надвиг, как Непал-2015' },
    { n: 'Лима', lat: -12.20, lon: -77.40, mw: 8.6, dep: 30, sty: 'reverse', strike: 150, note: 'Субдукция у побережья Перу' },
    { n: 'Каскадия', lat: 45.50, lon: -125.00, mw: 9.0, dep: 25, sty: 'reverse', strike: 0, note: 'Мегаземлетрясение у побережья США и Канады' },
  ];

  const sim = {
    region: 'world', open: false, collapsed: false, active: false,
    lat: null, lon: null, mw: 7.0, dep: 15, sty: 'reverse', strike: 90, auto: true, autoSrc: '', manualFault: false,
    place: '', placeNote: '', onLand: true, nc: -1,
    res: null, anim: null, revealed: true, drawerOn: false, dtab: 'summary', citySort: 'I',
  };
  window.atlasSim = sim;                            // handy for debugging from the console

  // ---------- small helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isDesktop = () => window.innerWidth > 900;
  const catOf = mw => mw < 5 ? 0 : mw < 6 ? 1 : mw < 7 ? 2 : mw < 8 ? 3 : 4;
  const ruptureLen = mw => Math.pow(10, -2.44 + 0.59 * mw);       // Wells & Coppersmith (1994), all slip types
  const fmt1 = x => x.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function fmtLatLon(lat, lon) {
    return `${Math.abs(lat).toFixed(2).replace('.', ',')}° ${lat >= 0 ? 'с. ш.' : 'ю. ш.'}, ${Math.abs(lon).toFixed(2).replace('.', ',')}° ${lon >= 0 ? 'в. д.' : 'з. д.'}`;
  }
  function fmtSec(s) {
    if (s < 90) return Math.round(s) + ' с';
    const m = Math.floor(s / 60), r = Math.round(s - m * 60);
    return `${m} мин ${r < 10 ? '0' : ''}${r} с`;
  }
  function energyCompare(mw) {
    const J = Math.pow(10, 1.5 * mw + 4.8);
    const mt = J / 4.184e15, hiro = J / 6.3e13;
    const tnt = mt >= 1 ? `${mt >= 100 ? fmtInt(mt) : fmt1(mt)} Мт` : `${mt * 1000 >= 10 ? fmtInt(mt * 1000) : fmt1(mt * 1000)} кт`;
    const h = hiro >= 1 ? `≈ ${hiro >= 10 ? fmtInt(hiro) : fmt1(hiro)} ${plural(Math.round(hiro), 'бомба', 'бомбы', 'бомб')} над Хиросимой` : `≈ ${Math.round(hiro * 100)}% бомбы над Хиросимой`;
    return { tnt, h };
  }
  function levelOf(I) { return I >= 10 ? 10 : Math.floor(I); }
  function toast(msg) {
    let el = $('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 3200);
  }
  function switchView(view) {
    const btn = document.querySelector(`.viewtab[data-view="${view}"]`);
    if (btn && state.view !== view) btn.click();
  }

  // point-in-land test against the map contours (even-odd over all rings, like the map fill)
  function onLandTest(lat, lon) {
    if (!landReady || !landRings2D.length) return null;
    let inside = false;
    for (const shift of [0, 360, -360]) {
      const x = lon + shift;
      for (const ring of landRings2D) {
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
          if ((yi > lat) !== (yj > lat) && x < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
        }
      }
      if (inside) return true;
    }
    return false;
  }
  function nearestCity(lat, lon, maxKm) {
    let best = -1, bd = maxKm;
    const box = maxKm / 100 + 0.5;
    for (let c = 0; c < CITY.n.length; c++) {
      if (Math.abs(CITY.lat[c] - lat) > box) continue;
      const d = haversineKm(lat, lon, CITY.lat[c], CITY.lon[c]);
      if (d < bd) { bd = d; best = c; }
    }
    return best < 0 ? null : { c: best, d: bd };
  }
  function describePlace(lat, lon) {
    const land = onLandTest(lat, lon);
    const big = (() => {                              // a recognisable name: the largest city within 60 km, else the nearest one with ≥100k people
      let best = -1, bd = 400, top = -1, td = 0;
      for (let c = 0; c < CITY.n.length; c++) {
        if (CITY.p[c] < 100000 || Math.abs(CITY.lat[c] - lat) > 4.5) continue;
        const d = haversineKm(lat, lon, CITY.lat[c], CITY.lon[c]);
        if (d < bd) { bd = d; best = c; }
        if (d <= 60 && (top < 0 || CITY.p[c] > CITY.p[top])) { top = c; td = d; }
      }
      if (top >= 0) return { c: top, d: td };
      return best < 0 ? null : { c: best, d: bd };
    })();
    const near = nearestCity(lat, lon, 300);
    const onLand = land === null ? !!(near && near.d < 40) : land;
    let place, country = near ? CITY.c[near.c] : '';
    if (big && big.d < 25) place = `${CITY.n[big.c]}, ${ruCountry(CITY.c[big.c])}`;
    else if (big) place = `${fmtInt(big.d)} км от г. ${CITY.n[big.c]} (${ruCountry(CITY.c[big.c])})`;
    else if (near) place = `рядом с ${CITY.n[near.c]}, ${ruCountry(CITY.c[near.c])}`;
    else place = onLand ? 'удалённый район' : 'открытый океан';
    if (!onLand && (big || near)) place = (big && big.d < 25 ? 'у побережья: ' : 'в море, ') + place;
    if (big && big.d < 300) country = CITY.c[big.c];
    return { place, onLand, nc: country ? META.countries.indexOf(country) : -1, country };
  }

  // fault orientation and type "like the real faults nearby": strongest catalogue event with a known mechanism
  function autoFault(lat, lon) {
    for (const R of [250, 600]) {
      let best = -1;
      const box = R / 100 + 0.5;
      for (let i = 0; i < N; i++) {
        if (EQ.mech[i] !== 1 || EQ.mw[i] < 5.3 || EQ.dep[i] > 70) continue;
        if (Math.abs(EQ.lat[i] - lat) > box) continue;
        if (haversineKm(lat, lon, EQ.lat[i], EQ.lon[i]) > R) continue;
        if (best < 0 || EQ.mw[i] > EQ.mw[best]) best = i;
      }
      if (best >= 0) return { strike: Math.round(((EQ.strk[best] % 180) + 180) % 180), sty: META.styles[EQ.sty[best]] || 'reverse', src: best };
    }
    return null;
  }

  // ===========================================================
  // Model
  // ===========================================================
  function radiusFor(L, mw, dep, shift) {           // distance from the rupture trace at which intensity drops to L
    if (intensityAt(0, mw, dep, shift) < L) return 0;
    let lo = 0, hi = 6000;
    if (intensityAt(hi, mw, dep, shift) >= L) return hi;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (intensityAt(m, mw, dep, shift) >= L) lo = m; else hi = m; }
    return lo;
  }
  function distFn() {
    const lat0 = sim.lat, lon0 = sim.lon, half = sim.sty === 'point' ? 0 : ruptureLen(sim.mw) / 2, st = sim.strike;
    return half > 0 ? (la, lo) => pointToSegmentKm(la, lo, lat0, lon0, st, half) : (la, lo) => haversineKm(lat0, lon0, la, lo);
  }

  function compute() {
    if (sim.lat == null) return null;
    const mw = sim.mw, dep = sim.dep, shift = ipeShift;
    const mech = sim.sty !== 'point';
    const L = ruptureLen(mw), half = mech ? L / 2 : 0;
    const radii = {};
    LEVELS.forEach(l => { radii[l] = radiusFor(l, mw, dep, shift); });
    const rf = radii[4], rs = radii[7];
    const dist = distFn();
    const I0 = intensityAt(0, mw, dep, shift);

    // ---- cities from the world cities database ----
    const hits = [];
    const popBy = {}, cntBy = {};
    LEVELS.forEach(l => { popBy[l] = 0; cntBy[l] = 0; });
    const boxDeg = (half + rf) / 110 + 2;
    for (let c = 0; c < CITY.n.length; c++) {
      if (Math.abs(CITY.lat[c] - sim.lat) > boxDeg) continue;
      const d = dist(CITY.lat[c], CITY.lon[c]);
      if (d > rf) continue;
      const I = intensityAt(d, mw, dep, shift);
      if (I < 4) continue;
      const l = levelOf(I);
      hits.push({ c, d, I, l, tS: Math.sqrt(d * d + dep * dep) / V_S });
      popBy[l] += CITY.p[c]; cntBy[l]++;
    }
    hits.sort((a, b) => CITY.p[b.c] - CITY.p[a.c]);
    const popTotal = hits.reduce((s, h) => s + CITY.p[h.c], 0);
    const popGE = l => LEVELS.filter(x => x >= l).reduce((s, x) => s + popBy[x], 0);
    const cntGE = l => LEVELS.filter(x => x >= l).reduce((s, x) => s + cntBy[x], 0);

    // ---- Kazakhstan building grid: exposure and expected damage grades (binomial D0..D5 from the mean grade) ----
    let kzr = null;
    if (initKz()) {
      const dg = [0, 0, 0, 0, 0, 0];
      let e5 = 0, e6 = 0, e7 = 0, e8 = 0, reached = 0;
      const cellDist = new Float32Array(kz.nc);
      const B = [1, 5, 10, 10, 5, 1];
      for (let c = 0; c < kz.nc; c++) {
        const d = dist(kz.lat[c], kz.lon[c]);
        cellDist[c] = d;
        if (d > rf) continue;
        const I = intensityAt(d, mw, dep, shift);
        const n = kz.n[c];
        reached += n;
        if (I >= 5) e5 += n; if (I >= 6) e6 += n; if (I >= 7) e7 += n; if (I >= 8) e8 += n;
        if (I < 4.5) continue;
        for (let k = 0; k < 6; k++) {
          const cnt = kz.cls[c * 6 + k];
          if (!cnt) continue;
          const p = damageGrade(I, k) / 5, q = 1 - p;
          for (let j = 1; j <= 5; j++) dg[j] += cnt * B[j] * Math.pow(p, j) * Math.pow(q, 5 - j);
        }
      }
      kzr = { e5, e6, e7, e8, reached, dg, d3: dg[3] + dg[4] + dg[5], d45: dg[4] + dg[5], cellDist, total: kz.total };
    }

    // ---- similar real events nearby (same region, similar magnitude) ----
    const near = [];
    for (let i = 0; i < N; i++) {
      if (Math.abs(EQ.lat[i] - sim.lat) > 5.5) continue;
      const d = haversineKm(sim.lat, sim.lon, EQ.lat[i], EQ.lon[i]);
      if (d <= 500) near.push({ i, d });
    }
    let similar = near.filter(x => Math.abs(EQ.mw[x.i] - mw) <= 0.5).sort((a, b) => a.d - b.d).slice(0, 4);
    let similarKind = 'similar';
    if (!similar.length) { similar = near.sort((a, b) => EQ.mw[b.i] - EQ.mw[a.i]).slice(0, 3); similarKind = 'strongest'; }

    // ---- tsunami: rough rule of thumb used by warning centres for shallow undersea events ----
    let tsu = null;
    if (!sim.onLand && dep <= 100 && mw >= 6.5) {
      let lvl = mw >= 7.9 ? 3 : mw >= 7.1 ? 2 : 1;
      if (sim.sty === 'strike-slip' && lvl > 1) lvl--;
      tsu = lvl;
    }

    // ---- Almaty centre ----
    const dA = dist(CITY_ANCHOR.lat, CITY_ANCHOR.lon);
    const IA = intensityAt(dA, mw, dep, shift);

    const res = { mw, dep, mech, L, half, radii, rf, rs, I0, hits, popBy, cntBy, popTotal, popGE, cntGE, kzr, similar, similarKind, tsu, dA, IA, shift };
    sim.res = res;
    writeVirtualEvent(res);
    return res;
  }

  function writeVirtualEvent(r) {
    const i = SIM;
    EQ.id[i] = 0; EQ.t[i] = 'сценарий';
    EQ.lat[i] = sim.lat; EQ.lon[i] = sim.lon; EQ.dep[i] = sim.dep; EQ.mw[i] = sim.mw; EQ.cat[i] = catOf(sim.mw);
    EQ.mech[i] = r.mech ? 1 : 0; EQ.strk[i] = sim.strike; EQ.rlen[i] = r.L; EQ.sty[i] = r.mech ? STY_IDX[sim.sty] : -1;
    EQ.rf[i] = r.rf; EQ.rs[i] = r.rs; EQ.nc[i] = sim.nc; EQ.tac[i] = r.hits.length; EQ.tap[i] = r.popTotal;
    EQ.tsu[i] = 0;
    kzEvent = null;                                 // drop the cached building colours of the previous scenario
    simKzCells = null;
  }

  let simKzCells = null;                            // [cellIndex...] with a visible damage colour, for the map overlay
  function kzDamageCells() {
    if (simKzCells) return simKzCells;
    const ev = computeKzEvent(SIM);
    simKzCells = [];
    if (ev) for (let c = 0; c < kz.nc; c++) if (ev.colors[c]) simKzCells.push(c);
    return simKzCells;
  }

  // ===========================================================
  // Map drawing
  // ===========================================================
  let suppressSimOverlay = false;
  function unwrapLon(lon) { while (lon - sim.lon > 180) lon -= 360; while (lon - sim.lon < -180) lon += 360; return lon; }
  function zonePath(radiusKm) {                    // same geodesic band as the event overlay in app.js
    const r = sim.res, pts = [];
    if (r.half > 0) {
      const A = destPoint(sim.lat, sim.lon, sim.strike, r.half), B = destPoint(sim.lat, sim.lon, sim.strike + 180, r.half);
      const outA = bearingRad(A[0], A[1], sim.lat, sim.lon) * 180 / Math.PI + 180;
      const outB = bearingRad(B[0], B[1], sim.lat, sim.lon) * 180 / Math.PI + 180;
      const step = radiusKm > 300 ? 3 : 5;
      for (let b = -90; b <= 90; b += step) pts.push(destPoint(A[0], A[1], outA + b, radiusKm));
      for (let b = -90; b <= 90; b += step) pts.push(destPoint(B[0], B[1], outB + b, radiusKm));
    } else {
      for (let b = 0; b < 360; b += 3) pts.push(destPoint(sim.lat, sim.lon, b, radiusKm));
    }
    ctx2d.beginPath();
    pts.forEach((p, k) => { const [x, y] = proj2D(clamp(p[0], -89.9, 89.9), unwrapLon(p[1])); if (k === 0) ctx2d.moveTo(x, y); else ctx2d.lineTo(x, y); });
    ctx2d.closePath();
  }

  function drawSimOverlay() {
    if (!sim.active || !sim.res || suppressSimOverlay) return;
    const r = sim.res, dpr = window.devicePixelRatio || 1;
    const front = sim.anim ? sim.anim.front : Infinity;
    const w = canvas2d.width, h = canvas2d.height;

    // 1. intensity zones (outer first)
    for (const l of LEVELS) {
      const R = Math.min(r.radii[l], front);
      if (!(R > 0.3)) continue;
      zonePath(R);
      ctx2d.globalAlpha = LEVEL_FILL[l]; ctx2d.fillStyle = LEVEL_COLOR[l]; ctx2d.fill();
      if (!sim.anim || R === r.radii[l]) {
        ctx2d.globalAlpha = 0.8; ctx2d.strokeStyle = LEVEL_COLOR[l]; ctx2d.lineWidth = 1.1 * dpr;
        ctx2d.setLineDash(l === 4 ? [5 * dpr, 4 * dpr] : []); ctx2d.stroke(); ctx2d.setLineDash([]);
      }
    }
    ctx2d.globalAlpha = 1;

    // 2. Kazakhstan buildings: conditional damage, revealed as the S wave passes
    if (state.kzLayer && r.kzr) {
      const ev = computeKzEvent(SIM);
      if (ev) {
        const cells = kzDamageCells(), cd = r.kzr.cellDist;
        const cw = Math.max(1.4, kz.dlon / 360 * map2d.W0 * map2d.scale), ch = Math.max(1.4, kz.dlat / 180 * map2d.H0 * map2d.scale);
        let last = null;
        for (const c of cells) {
          if (cd[c] > front) continue;
          const [x, y] = proj2D(kz.lat[c] + kz.dlat / 2, unwrapLon(kz.lon[c] - kz.dlon / 2));
          if (x < -cw || y < -ch || x > w || y > h) continue;
          const col = ev.colors[c];
          if (col !== last) { ctx2d.fillStyle = col; last = col; }
          ctx2d.fillRect(x, y, cw, ch);
        }
      }
    }

    // 3. rupture trace
    if (r.half > 0) {
      const A = destPoint(sim.lat, sim.lon, sim.strike, r.half), B = destPoint(sim.lat, sim.lon, sim.strike + 180, r.half);
      const brg = bearingRad(A[0], A[1], B[0], B[1]) * 180 / Math.PI;
      ctx2d.strokeStyle = '#FFFFFF'; ctx2d.lineWidth = 2.6 * dpr; ctx2d.lineCap = 'round';
      ctx2d.beginPath();
      for (let k = 0; k <= 24; k++) {
        const p = destPoint(A[0], A[1], brg, 2 * r.half * k / 24);
        const [x, y] = proj2D(p[0], unwrapLon(p[1]));
        if (k === 0) ctx2d.moveTo(x, y); else ctx2d.lineTo(x, y);
      }
      ctx2d.stroke();
    }

    // 4. wave fronts while animating
    if (sim.anim) {
      const fade = clamp(1 - front / (r.rf * 1.05 || 1), 0.15, 1);
      const frontP = front * V_P / V_S;
      if (frontP < (r.rf || 50) * 1.8) {
        zonePath(frontP);
        ctx2d.globalAlpha = 0.55 * fade; ctx2d.strokeStyle = '#BFD9FF'; ctx2d.lineWidth = 1.2 * dpr;
        ctx2d.setLineDash([3 * dpr, 5 * dpr]); ctx2d.stroke(); ctx2d.setLineDash([]);
      }
      if (front > 0.5) {
        zonePath(front);
        ctx2d.globalAlpha = 0.95 * fade; ctx2d.strokeStyle = '#FFFFFF'; ctx2d.lineWidth = 2.4 * dpr; ctx2d.stroke();
        ctx2d.globalAlpha = 0.25 * fade; ctx2d.lineWidth = 9 * dpr; ctx2d.stroke();
      }
      ctx2d.globalAlpha = 1;
    }

    // 5. cities in the zone
    const lim = Math.min(r.hits.length, 1500);
    for (let k = lim - 1; k >= 0; k--) {
      const hh = r.hits[k];
      if (hh.d > front) continue;
      const [x, y] = proj2D(CITY.lat[hh.c], unwrapLon(CITY.lon[hh.c]));
      if (x < -10 || y < -10 || x > w + 10 || y > h + 10) continue;
      const rad = (1.6 + Math.log10(CITY.p[hh.c] + 10) * 0.55) * dpr;
      ctx2d.beginPath(); ctx2d.arc(x, y, rad, 0, Math.PI * 2);
      ctx2d.fillStyle = LEVEL_COLOR[hh.l]; ctx2d.fill();
      ctx2d.lineWidth = 1 * dpr; ctx2d.strokeStyle = 'rgba(10,18,32,.9)'; ctx2d.stroke();
    }

    // 6. labels of the main cities
    if (!sim.anim || front > 0) {
      const placed = [];
      ctx2d.font = `600 ${11.5 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx2d.textBaseline = 'middle';
      const cand = r.hits.filter(x => x.l >= 5 && x.d <= front).slice(0, 40);
      const maxI = r.hits.reduce((m, x) => (!m || x.I > m.I) && x.d <= front ? x : m, null);
      if (maxI && !cand.includes(maxI)) cand.splice(Math.min(1, cand.length), 0, maxI);
      let n = 0;
      for (const hh of cand) {
        if (n >= 9) break;
        const [x, y] = proj2D(CITY.lat[hh.c], unwrapLon(CITY.lon[hh.c]));
        const txt = `${CITY.n[hh.c]} · ${ROMAN[hh.l]}`;
        const tw = ctx2d.measureText(txt).width, th = 15 * dpr, lx = x + 7 * dpr, ly = y;
        if (lx < 0 || lx + tw > w || ly < th || ly > h - th) continue;
        const box = [lx - 3 * dpr, ly - th / 2, lx + tw + 3 * dpr, ly + th / 2];
        if (placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]))) continue;
        placed.push(box); n++;
        ctx2d.lineWidth = 3.5 * dpr; ctx2d.strokeStyle = 'rgba(10,18,32,.92)'; ctx2d.lineJoin = 'round';
        ctx2d.strokeText(txt, lx, ly);
        ctx2d.fillStyle = '#F2F5FA'; ctx2d.fillText(txt, lx, ly);
      }
    }

    // 7. epicentre marker (star)
    const [ex, ey] = proj2D(sim.lat, sim.lon);
    const pulse = sim.anim ? 1 + 0.35 * Math.sin(performance.now() / 70) : 1;
    ctx2d.beginPath();
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + k * Math.PI / 5, rr = (k % 2 ? 3.4 : 8.5) * dpr * pulse;
      const x = ex + Math.cos(ang) * rr, y = ey + Math.sin(ang) * rr;
      if (k === 0) ctx2d.moveTo(x, y); else ctx2d.lineTo(x, y);
    }
    ctx2d.closePath();
    ctx2d.fillStyle = '#FFFFFF'; ctx2d.fill(); ctx2d.lineWidth = 2 * dpr; ctx2d.strokeStyle = '#D6293D'; ctx2d.stroke();
  }

  // hook into the map renderer: our overlay is drawn after the event overlay, once per world copy
  const _drawSelectedOverlay = drawSelectedOverlay;
  drawSelectedOverlay = function () { _drawSelectedOverlay(); drawSimOverlay(); };

  // while a scenario is shown, the building layer below stays as density; damage colours are drawn by the overlay
  const _drawKzLayer = drawKzLayer;
  drawKzLayer = function () {
    if (!(sim.active && selectedIdx < 0)) return _drawKzLayer();
    if (!state.kzLayer || !initKz()) return;
    const pal = kzDensityPalette();
    const w = canvas2d.width, h = canvas2d.height;
    const cw = Math.max(1.2, kz.dlon / 360 * map2d.W0 * map2d.scale), ch = Math.max(1.2, kz.dlat / 180 * map2d.H0 * map2d.scale);
    ctx2d.globalAlpha = 0.45;
    let last = null;
    for (let c = 0; c < kz.nc; c++) {
      const [x, y] = proj2D(kz.lat[c] + kz.dlat / 2, kz.lon[c] - kz.dlon / 2);
      if (x < -cw || y < -ch || x > w || y > h) continue;
      if (pal[c] !== last) { ctx2d.fillStyle = pal[c]; last = pal[c]; }
      ctx2d.fillRect(x, y, cw, ch);
    }
    ctx2d.globalAlpha = 1;
  };

  // ---------- animation: base map cached, only the scenario layer redrawn each frame ----------
  const baseCanvas = document.createElement('canvas');
  const baseCtx = baseCanvas.getContext('2d');
  let baseKey = '';
  function frameKey() { return [canvas2d.width, canvas2d.height, map2d.scale, map2d.panX, map2d.panY, selectedIdx, state.kzLayer, landReady].join('|'); }
  function renderAnimFrame() {
    const key = frameKey();
    if (key !== baseKey) {
      suppressSimOverlay = true; drawMap2D(); suppressSimOverlay = false;
      if (baseCanvas.width !== canvas2d.width || baseCanvas.height !== canvas2d.height) { baseCanvas.width = canvas2d.width; baseCanvas.height = canvas2d.height; }
      baseCtx.clearRect(0, 0, baseCanvas.width, baseCanvas.height);
      baseCtx.drawImage(canvas2d, 0, 0);
      baseKey = frameKey();
    }
    ctx2d.drawImage(baseCanvas, 0, 0);
    for (const off of worldCopies()) { wrapDX = off; drawSimOverlay(); }
    wrapDX = 0;
  }

  let shakeRaf = 0;
  function shake(mw) {
    const el = $('view-map2d');
    const amp = clamp((mw - 3.5) * 2.1, 1.5, 13), dur = clamp(500 + (mw - 4) * 260, 500, 1900);
    const t0 = performance.now();
    cancelAnimationFrame(shakeRaf);
    (function step(now) {
      const u = (now - t0) / dur;
      if (u >= 1) { el.style.transform = ''; return; }
      const a = amp * (1 - u) * (1 - u);
      el.style.transform = `translate(${(Math.random() * 2 - 1) * a}px, ${(Math.random() * 2 - 1) * a * 0.7}px)`;
      shakeRaf = requestAnimationFrame(step);
    })(t0);
  }

  function launch(opts) {
    opts = opts || {};
    if (sim.lat == null) { toast('Сначала выберите эпицентр: кликните по карте или выберите место из списка'); return; }
    switchView('map2d');
    sim.active = true;
    mapDotDim = 0.28;
    compute();
    if (opts.fit || (opts.autoFit && zoneTooSmall())) fitToScenario();
    renderPanel();
    updateHash();
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (sim.anim) cancelAnimationFrame(sim.anim.raf);
    if (reduce || opts.instant) { sim.anim = null; finish(!opts.instant); return; }
    const r = sim.res;
    const maxR = Math.max(r.rf * 1.04, 40);
    const dur = clamp(2200 + Math.sqrt(maxR) * 95, 2600, 6800);
    sim.revealed = false;
    sim.anim = { t0: performance.now(), dur, maxR, front: 0, raf: 0 };
    baseKey = '';
    shake(sim.mw);
    const clock = $('simClock');
    clock.hidden = false;
    if (isDesktop()) {                              // centre the clock in the part of the map not covered by the panel and the card
      const cr = canvas2d.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      const L = sim.open ? pr.right - cr.left : 0;
      const R = drawer.classList.contains('open') ? Math.max(0, cr.right - drawer.getBoundingClientRect().left) : 0;
      clock.style.left = ((L + cr.width - R) / 2) + 'px';
    } else clock.style.left = '';
    const step = now => {
      if (!sim.anim) return;
      const u = clamp((now - sim.anim.t0) / sim.anim.dur, 0, 1);
      sim.anim.front = sim.anim.maxR * (1 - Math.pow(1 - u, 1.6));
      if (state.view === 'map2d') renderAnimFrame();
      const tReal = sim.anim.front / V_S;
      const reachedPop = r.hits.reduce((s, hh) => s + (hh.d <= sim.anim.front ? CITY.p[hh.c] : 0), 0);
      clock.innerHTML = `<b>T + ${fmtSec(tReal)}</b><span>поперечная волна прошла ${fmtInt(sim.anim.front)} км · тряску ощутили ≈${fmtPop(reachedPop)} чел. в городах</span>`;
      if (u >= 1) { finish(true); return; }
      sim.anim.raf = requestAnimationFrame(step);
    };
    sim.anim.raf = requestAnimationFrame(step);
  }

  function finish(explicit) {                       // explicit: the user launched it (not a live slider update)
    if (sim.anim) cancelAnimationFrame(sim.anim.raf);
    sim.anim = null; sim.revealed = true;
    $('simClock').hidden = true;
    drawMap2D();
    renderPanel();
    syncOtherViews();
    if (sim.drawerOn && drawer.classList.contains('open')) renderSimDrawer();
    else if (explicit && isDesktop()) showSimDrawer();
    if (explicit && isDesktop()) keepEpicentreVisible();
    if (explicit && !isDesktop() && !sim.collapsed) { sim.collapsed = true; renderPanel(); }   // phone: free the map, keep the summary line
  }

  function zoneTooSmall() {                         // felt zone smaller than ~1/8 of the map on screen -> zoom in
    const r = sim.res, px = Math.max(r.rf, 60) / 111 / 360 * map2d.W0 * map2d.scale;
    return px < 0.12 * Math.min(canvas2d.width, canvas2d.height);
  }
  function fitToScenario() {
    const r = sim.res;
    const R = clamp(Math.max(r.rs * 2.2, Math.min(r.rf, 900), 120), 120, 3000);
    flyToBox(sim.lat - R / 111, sim.lat + R / 111, sim.lon - R / (111 * Math.max(0.2, Math.cos(sim.lat * Math.PI / 180))), sim.lon + R / (111 * Math.max(0.2, Math.cos(sim.lat * Math.PI / 180))));
  }
  function insets() {                               // screen space covered by our panel (left) and the drawer (right), in canvas px
    const dpr = window.devicePixelRatio || 1, cr = canvas2d.getBoundingClientRect();
    let left = 0, right = 0;
    if (isDesktop()) {                              // the results card opens on the right after each launch
      const p = $('simPanel');
      if (p && sim.open) left = Math.max(0, p.getBoundingClientRect().right - cr.left + 10);
      right = Math.min(cr.width * 0.45, drawer.offsetWidth || 420);
    }
    return { left: left * dpr, right: right * dpr };
  }
  function flyToBox(lat0, lat1, lon0, lon1) {
    fitMap2D();
    const ins = insets(), w = canvas2d.width, h = canvas2d.height;
    const availW = Math.max(200, w - ins.left - ins.right);
    const sx = availW * 0.9 / ((lon1 - lon0) / 360 * map2d.W0), sy = h * 0.88 / ((lat1 - lat0) / 180 * map2d.H0);
    map2d.scale = clamp(Math.min(sx, sy), 1, 10);
    map2d.panX = 0; map2d.panY = 0;
    const [x, y] = proj2D((lat0 + lat1) / 2, (lon0 + lon1) / 2);
    map2d.panX += ins.left + availW / 2 - x; map2d.panY += h / 2 - y;
    drawMap2D();
  }
  function keepEpicentreVisible() {
    const ins = insets(), w = canvas2d.width;
    let [x] = proj2D(sim.lat, sim.lon);
    const copies = worldCopies().map(o => x + o);
    x = copies.reduce((b, v) => Math.abs(v - w / 2) < Math.abs(b - w / 2) ? v : b, x);
    const lo = ins.left + 40, hi = w - ins.right - 40;
    if (x >= lo && x <= hi) return;
    const target = (ins.left + w - ins.right) / 2, dx = target - x, p0 = map2d.panX, t0 = performance.now();
    (function step(now) {
      const u = clamp((now - t0) / 450, 0, 1), e = 1 - Math.pow(1 - u, 3);
      map2d.panX = p0 + dx * e; drawMap2D();
      if (u < 1) requestAnimationFrame(step);
    })(t0);
  }

  // ===========================================================
  // Epicentre picking on the map
  // ===========================================================
  function screenToLatLon(clientX, clientY) {
    const rect = canvas2d.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const px = (clientX - rect.left) * dpr, py = (clientY - rect.top) * dpr;
    const wx = (px - map2d.baseOffX - map2d.panX) / map2d.scale, wy = (py - map2d.baseOffY - map2d.panY) / map2d.scale;
    let lon = wx / map2d.W0 * 360 - 180;
    const lat = 90 - wy / map2d.H0 * 180;
    if (lat > 89 || lat < -89) return null;
    lon = ((lon + 180) % 360 + 360) % 360 - 180;
    return { lat, lon };
  }
  function inKz(lat, lon) { return lat >= KZ_BOX.lat0 && lat <= KZ_BOX.lat1 && lon >= KZ_BOX.lon0 && lon <= KZ_BOX.lon1; }

  function setEpicentre(lat, lon, preset) {
    sim.lat = lat; sim.lon = lon;
    const d = describePlace(lat, lon);
    sim.onLand = d.onLand; sim.nc = d.nc;
    sim.place = preset ? preset.n : d.place;
    sim.placeNote = preset ? `${preset.note}. ${d.place[0].toUpperCase() + d.place.slice(1)}` : '';
    if (preset) {
      sim.mw = preset.mw; sim.dep = preset.dep; sim.sty = preset.sty; sim.strike = preset.strike; sim.auto = false; sim.autoSrc = '';
    } else {
      if (!sim.manualFault) sim.auto = true;        // presets switch auto off only for themselves
      if (sim.auto) applyAutoFault();
    }
  }
  function applyAutoFault() {
    if (sim.lat == null) return;
    const a = autoFault(sim.lat, sim.lon);
    if (a) { sim.strike = a.strike; if (sim.sty !== 'point') sim.sty = a.sty; sim.autoSrc = `как у M${EQ.mw[a.src].toFixed(1)} ${EQ.t[a.src].slice(0, 4)} г. рядом`; }
    else sim.autoSrc = 'реальных разломов с известным механизмом рядом нет';
  }

  const _handleMapClick = handleMapClick;
  handleMapClick = function (e) {
    if (!sim.open || state.view !== 'map2d') return _handleMapClick(e);
    const ll = screenToLatLon(e.clientX, e.clientY);
    if (!ll) return;
    if (sim.region === 'kz' && !inKz(ll.lat, ll.lon)) {
      toast('В режиме «Казахстан» эпицентр ставится в Казахстане или в соседних горах. Для любой точки мира переключитесь на «Весь мир».');
      return;
    }
    hideTooltip();
    setEpicentre(ll.lat, ll.lon, null);
    launch({ autoFit: true });
  };
  const _handleMapHover = handleMapHover;
  handleMapHover = function (e) {
    if (!sim.open) return _handleMapHover(e);
    if (e.target !== canvas2d) { hideTooltip(); return; }
    const ll = screenToLatLon(e.clientX, e.clientY);
    if (!ll || sim.anim) { hideTooltip(); return; }
    const bad = sim.region === 'kz' && !inKz(ll.lat, ll.lon);
    tooltip.innerHTML = bad
      ? `<div class="tt-head"><b>Вне Казахстана</b></div><div class="tt-sub">В режиме «Казахстан» эпицентр ставится в Казахстане или в соседних горах</div>`
      : `<div class="tt-head"><span class="tt-dot" style="background:${CAT_COLORS[catOf(sim.mw)]}"></span><b>Тряхнуть здесь: M${sim.mw.toFixed(1)}</b></div>`
        + `<div class="tt-sub">${fmtLatLon(ll.lat, ll.lon)} · глубина ${sim.dep} км</div><div class="tt-cta">клик — землетрясение</div>`;
    tooltip.style.display = 'block';
    const tw = tooltip.offsetWidth, th = tooltip.offsetHeight;
    let x = e.clientX + 14, y = e.clientY + 14;
    if (x + tw > window.innerWidth - 8) x = e.clientX - tw - 14;
    if (y + th > window.innerHeight - 8) y = e.clientY - th - 14;
    tooltip.style.left = x + 'px'; tooltip.style.top = y + 'px';
  };

  function randomEpicentre() {
    if (sim.region === 'kz') {
      const pool = [];
      for (let i = 0; i < N; i++) if (EQ.dep[i] < 70 && inKz(EQ.lat[i], EQ.lon[i]) && EQ.lat[i] < 51 && EQ.lon[i] > 66) pool.push(i);
      const pick = Math.random() < 0.4 || !pool.length ? null : pool[Math.floor(Math.random() * pool.length)];
      if (pick === null) { const p = KZ_PRESETS[Math.floor(Math.random() * (KZ_PRESETS.length - 1))]; setEpicentre(p.lat, p.lon, p); return; }
      setEpicentre(EQ.lat[pick] + (Math.random() - 0.5) * 0.3, EQ.lon[pick] + (Math.random() - 0.5) * 0.3, null);
      sim.mw = Math.round(clamp(EQ.mw[pick] + 0.8 + Math.random() * 1.2, 5.5, 8.2) * 10) / 10;
    } else {
      const pool = [];
      for (let i = 0; i < N; i++) if (EQ.mw[i] >= 6.3 && EQ.dep[i] < 60) pool.push(i);
      const i = pool[Math.floor(Math.random() * pool.length)];
      setEpicentre(EQ.lat[i] + (Math.random() - 0.5) * 0.4, EQ.lon[i] + (Math.random() - 0.5) * 0.4, null);
      sim.mw = Math.round(clamp(6.3 + Math.random() * 2.6, 5, 9.5) * 10) / 10;
      sim.dep = Math.round(clamp(EQ.dep[i], 5, 60));
    }
  }

  // ===========================================================
  // Control panel
  // ===========================================================
  const pane = $('view-map2d');
  const panel = document.createElement('section');
  panel.id = 'simPanel'; panel.className = 'sim-panel'; panel.hidden = true;
  panel.setAttribute('aria-label', 'Сценарий землетрясения');
  panel.innerHTML = `
    <div class="sim-head">
      <span class="sim-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg></span>
      <h2 class="sim-title">Устроить землетрясение</h2>
      <button type="button" class="sim-iconbtn" id="simCollapse" title="Свернуть панель" aria-label="Свернуть панель">–</button>
      <button type="button" class="sim-iconbtn" id="simExit" title="Выйти из режима сценария (Esc)" aria-label="Закрыть">×</button>
    </div>
    <div class="sim-body">
      <div class="sim-seg" id="simRegion" role="group" aria-label="Где">
        <button type="button" data-region="world" class="active">Весь мир</button>
        <button type="button" data-region="kz">Казахстан</button>
      </div>
      <p class="sim-lead" id="simLead"></p>
      <div class="sim-epi" id="simEpi"></div>
      <div class="sim-presets" id="simPresets"></div>
      <button type="button" class="sim-link" id="simRandom">🎲 Случайное место</button>

      <div class="sim-field">
        <div class="sim-label"><span>Сила, Mw</span><b id="simMwV"></b></div>
        <input type="range" id="simMw" min="4" max="9.5" step="0.1" aria-label="Магнитуда">
        <div class="sim-sub" id="simMwSub"></div>
      </div>
      <div class="sim-field">
        <div class="sim-label"><span>Глубина очага</span><b id="simDepV"></b></div>
        <input type="range" id="simDep" min="0" max="300" step="1" aria-label="Глубина очага, км">
        <div class="sim-sub" id="simDepSub"></div>
      </div>
      <div class="sim-field">
        <div class="sim-label"><span>Разлом</span><span class="sim-sub" id="simLenV"></span></div>
        <div class="sim-seg sim-seg-sm" id="simSty" role="group" aria-label="Тип разлома">
          <button type="button" data-sty="strike-slip" title="Блоки скользят вбок">Сдвиг</button>
          <button type="button" data-sty="reverse" title="Один блок надвигается на другой (сжатие)">Взброс</button>
          <button type="button" data-sty="normal" title="Один блок опускается (растяжение)">Сброс</button>
          <button type="button" data-sty="point" title="Без длины разрыва — круг вокруг эпицентра">Точка</button>
        </div>
        <div class="sim-strike" id="simStrikeRow">
          <div class="sim-label"><span>Направление разрыва</span><b id="simStrikeV"></b></div>
          <input type="range" id="simStrike" min="0" max="179" step="1" aria-label="Направление разрыва, градусы от севера">
          <label class="switchline sim-auto"><input type="checkbox" id="simAuto"><span class="sw" aria-hidden="true"></span><span>как у реальных разломов рядом <span class="muted" id="simAutoSrc"></span></span></label>
        </div>
      </div>
      <div class="sim-field">
        <div class="sim-label"><span>Запас на неточность модели</span></div>
        <div class="sim-seg sim-seg-sm" id="simShift" role="group">
          <button type="button" data-simshift="0">Расчётная</button>
          <button type="button" data-simshift="1">+1σ</button>
          <button type="button" data-simshift="2">+2σ</button>
        </div>
      </div>
      <div class="sim-go-row">
        <button type="button" class="sim-go" id="simGo">⚡ Тряхнуть</button>
        <button type="button" class="sim-clear" id="simClear" title="Убрать сценарий с карты">Очистить</button>
      </div>
    </div>
    <div class="sim-summary" id="simSummary" hidden></div>`;
  pane.appendChild(panel);

  const clock = document.createElement('div');
  clock.id = 'simClock'; clock.className = 'sim-clock'; clock.hidden = true; clock.setAttribute('aria-live', 'off');
  pane.appendChild(clock);

  const legend = document.createElement('div');
  legend.id = 'legendSim'; legend.className = 'legend-float sim-legend'; legend.style.display = 'none';
  legend.innerHTML = `<div class="legend-title">Интенсивность толчков (MMI)</div>
    <div class="sim-legend-scale">${LEVELS.map(l => `<span title="${LEVEL_TEXT[l]}"><i style="background:${LEVEL_COLOR[l]}"></i>${ROMAN[l]}</span>`).join('')}</div>
    <div class="legend-note">★ эпицентр · белая линия — разрыв · точки — города в зоне<span id="legendSimKz"><br>Клетки Казахстана — условная средняя степень повреждения зданий</span></div>`;
  pane.appendChild(legend);

  const mwIn = $('simMw'), depIn = $('simDep'), strikeIn = $('simStrike'), autoIn = $('simAuto');

  function renderPanel() {
    panel.hidden = !sim.open;
    panel.classList.toggle('collapsed', sim.collapsed);
    document.body.classList.toggle('sim-picking', sim.open);
    $('simCollapse').textContent = sim.collapsed ? '+' : '–';
    $('simCollapse').title = sim.collapsed ? 'Развернуть панель' : 'Свернуть панель';
    document.querySelectorAll('#simRegion button').forEach(b => b.classList.toggle('active', b.dataset.region === sim.region));
    $('simLead').innerHTML = sim.region === 'kz'
      ? 'Выберите место ниже или <b>кликните по карте</b> в Казахстане — там и тряхнёт. Слой зданий Казахстана покажет условные повреждения.'
      : 'Настройте силу и <b>кликните в любом месте карты</b> — там и тряхнёт. Или выберите известное место.';
    $('simEpi').innerHTML = sim.lat == null
      ? '<span class="muted">Эпицентр не выбран</span>'
      : `<span class="sim-epi-star">★</span><span><b>${esc(sim.place)}</b><br><span class="muted">${fmtLatLon(sim.lat, sim.lon)}${sim.onLand ? '' : ' · под водой'}</span>${sim.placeNote ? `<br><span class="muted">${esc(sim.placeNote)}</span>` : ''}</span>`;
    const presets = sim.region === 'kz' ? KZ_PRESETS : WORLD_PRESETS;
    $('simPresets').innerHTML = presets.map((p, k) => `<button type="button" class="sim-chip" data-preset="${k}" title="${esc(p.note)} · M${p.mw.toFixed(1)}">${esc(p.n)}</button>`).join('');

    mwIn.value = sim.mw; depIn.value = sim.dep; strikeIn.value = Math.round(sim.strike);
    autoIn.checked = sim.auto;
    const cat = catOf(sim.mw);
    $('simMwV').textContent = sim.mw.toFixed(1);
    $('simMwV').style.color = CAT_COLORS[cat];
    const en = energyCompare(sim.mw);
    $('simMwSub').innerHTML = `${CAT_SHORT[cat]} · энергия ${en.tnt} в тротиловом эквиваленте, ${en.h}`;
    $('simDepV').textContent = sim.dep + ' км';
    $('simDepSub').textContent = sim.dep < 70 ? 'неглубокое — самое опасное для поверхности' : sim.dep < 300 ? 'промежуточное: модель для таких не рассчитана, зона, скорее всего, занижена' : 'глубокое: модель для таких не рассчитана';
    document.querySelectorAll('#simSty button').forEach(b => b.classList.toggle('active', b.dataset.sty === sim.sty));
    $('simLenV').textContent = sim.sty === 'point' ? 'круг вокруг эпицентра' : `длина разрыва ≈ ${fmtInt(ruptureLen(sim.mw))} км`;
    $('simStrikeRow').hidden = sim.sty === 'point';
    $('simStrikeV').textContent = `${Math.round(sim.strike)}° ${compass(sim.strike)}`;
    $('simAutoSrc').textContent = sim.auto && sim.autoSrc ? `(${sim.autoSrc})` : '';
    document.querySelectorAll('[data-simshift]').forEach(b => b.classList.toggle('active', +b.dataset.simshift === ipeShift));
    $('simGo').textContent = sim.active ? '⚡ Тряхнуть ещё раз' : '⚡ Тряхнуть';
    $('simGo').disabled = sim.lat == null;
    $('simClear').hidden = !sim.active;

    // short summary (also visible when the panel is collapsed)
    const s = $('simSummary');
    if (sim.active && sim.res && !sim.anim) {
      const r = sim.res;
      const parts = [`ощутят до <b>${fmtInt(r.rf)} км</b>`];
      parts.push(r.popGE(6) ? `VI и сильнее — <b>${fmtPop(r.popGE(6))}</b> чел.` : r.popTotal ? `в зоне <b>${fmtPop(r.popTotal)}</b> чел.` : 'крупных городов в зоне нет');
      if (r.kzr && r.kzr.e5) parts.push(`здания КЗ: D3+ ≈ <b>${fmtInt(r.kzr.d3)}</b>`);
      if (r.tsu) parts.push('🌊 угроза цунами');
      s.innerHTML = `<div class="sim-sum-text">M${sim.mw.toFixed(1)}: ${parts.join(' · ')}</div><button type="button" class="sim-link" id="simDetails">Последствия подробно →</button>`;
      s.hidden = false;
    } else s.hidden = true;

    $('legendMap').style.display = sim.active ? 'none' : '';
    legend.style.display = sim.active ? '' : 'none';
    $('legendSimKz').style.display = state.kzLayer ? '' : 'none';
    if (sim.open) $('legendKz').style.display = 'none';
    else $('legendKz').style.display = state.kzLayer ? 'block' : 'none';
    $('simTopBtn').classList.toggle('active', sim.open);
  }
  function compass(deg) {
    const d = ((deg % 180) + 180) % 180;
    const names = ['С–Ю', 'ССВ–ЮЮЗ', 'СВ–ЮЗ', 'ВСВ–ЗЮЗ', 'В–З', 'ВЮВ–ЗСЗ', 'ЮВ–СЗ', 'ЮЮВ–ССЗ'];
    return names[Math.round(d / 22.5) % 8];
  }

  let liveTimer = null;
  function paramsChanged() {                        // live update after the scenario has been shown once
    renderPanel();
    if (!sim.active) return;
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => { launch({ instant: true }); }, 140);
  }

  panel.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.region) setRegion(t.dataset.region);
    else if (t.dataset.preset != null) {
      const p = (sim.region === 'kz' ? KZ_PRESETS : WORLD_PRESETS)[+t.dataset.preset];
      setEpicentre(p.lat, p.lon, p); launch({ fit: true });
    } else if (t.dataset.sty) { sim.sty = t.dataset.sty; sim.auto = false; sim.manualFault = true; paramsChanged(); }
    else if (t.dataset.simshift != null) { setIpeShift(+t.dataset.simshift); }
    else if (t.id === 'simRandom') { randomEpicentre(); launch({ fit: true }); }
    else if (t.id === 'simGo') launch({ autoFit: true });
    else if (t.id === 'simClear') clearScenario();
    else if (t.id === 'simExit') closePanel();
    else if (t.id === 'simCollapse') { sim.collapsed = !sim.collapsed; renderPanel(); }
    else if (t.id === 'simDetails') showSimDrawer(true);
  });
  mwIn.addEventListener('input', () => { sim.mw = +mwIn.value; paramsChanged(); });
  depIn.addEventListener('input', () => { sim.dep = +depIn.value; paramsChanged(); });
  strikeIn.addEventListener('input', () => { sim.strike = +strikeIn.value; sim.auto = false; sim.manualFault = true; paramsChanged(); });
  autoIn.addEventListener('change', () => { sim.auto = autoIn.checked; sim.manualFault = !sim.auto; if (sim.auto) applyAutoFault(); paramsChanged(); });

  function setKzLayer(on) {
    const cb = $('kzLayerToggle');
    if (cb.checked !== on) { cb.checked = on; }
    state.kzLayer = on;
  }
  function setRegion(reg) {
    if (sim.region === reg) return;
    sim.region = reg;
    if (reg === 'kz') {
      setKzLayer(true);
      if (sim.lat == null || !inKz(sim.lat, sim.lon)) { const p = KZ_PRESETS[0]; setEpicentre(p.lat, p.lon, p); if (sim.active) compute(); }
      flyToBox(KZ_VIEW.lat0, KZ_VIEW.lat1, KZ_VIEW.lon0, KZ_VIEW.lon1);
      if (sim.active) launch({ instant: true });
    }
    renderPanel(); drawMap2D();
  }

  function openPanel() {
    switchView('map2d');
    sim.open = true; sim.collapsed = false;
    if (sim.region === 'kz') setKzLayer(true);
    renderPanel(); drawMap2D();
    const hint = $('mapHint'); if (hint) hint.classList.add('gone');
  }
  function closePanel() {
    clearScenario();
    sim.open = false;
    renderPanel(); drawMap2D();
  }
  function clearScenario() {
    if (sim.anim) cancelAnimationFrame(sim.anim.raf);
    sim.anim = null; sim.active = false; sim.res = null; sim.revealed = true;
    mapDotDim = 1;
    $('simClock').hidden = true;
    $('view-map2d').style.transform = '';
    if (sim.drawerOn) { drawer.classList.remove('open'); drawerBackdrop.classList.remove('open'); sim.drawerOn = false; }
    if (kz3Selected === SIM) { kz3Selected = -1; $('kz3Caption').style.display = 'none'; kz3Recolor(); }
    if (citySelectedEvent === SIM) resetCityView();
    kzEvent = null;
    updateHash();
    renderPanel(); drawMap2D();
  }

  // topbar button
  const topBtn = document.createElement('button');
  topBtn.className = 'topbtn sim-topbtn'; topBtn.id = 'simTopBtn'; topBtn.type = 'button';
  topBtn.title = 'Устроить своё землетрясение и посмотреть последствия (клавиша E)';
  topBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg><span class="topbtn-label">Устроить землетрясение</span>';
  const actions = document.querySelector('.topbar-actions');
  actions.insertBefore(topBtn, $('searchOpenBtn'));
  topBtn.addEventListener('click', () => { if (sim.open && state.view === 'map2d') closePanel(); else openPanel(); });

  document.addEventListener('keydown', e => {
    const el = document.activeElement;
    const typing = el && (el.tagName === 'INPUT' && el.type !== 'range' && el.type !== 'checkbox' || el.tagName === 'TEXTAREA' || el.isContentEditable);
    if (e.key === 'Escape' && sim.open && !drawer.classList.contains('open') && !document.querySelector('.modal-backdrop.open')) { closePanel(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyE') { e.preventDefault(); topBtn.click(); }
  }, true);

  // sigma buttons: the same global switch as in the 3D views
  const _setIpeShift = setIpeShift;
  setIpeShift = function (n) {
    _setIpeShift(n);
    if (sim.active) launch({ instant: true }); else renderPanel();
  };

  // ===========================================================
  // Results card (the event drawer, without the dimming backdrop so the map stays clickable)
  // ===========================================================
  const _openDetail = openDetail;
  openDetail = function (i) { sim.drawerOn = false; _openDetail(i); };
  const _closeDetail = closeDetail;
  closeDetail = function () { sim.drawerOn = false; _closeDetail(); };
  $('drawerClose').addEventListener('click', () => { sim.drawerOn = false; });
  drawerBackdrop.addEventListener('click', () => { sim.drawerOn = false; });

  function showSimDrawer(force) {
    if (!sim.active || !sim.res) return;
    if (!force && !sim.drawerOn && drawer.classList.contains('open') && selectedIdx >= 0) return;   // a real event is open: leave it
    if (selectedIdx >= 0) { selectedIdx = -1; }
    sim.drawerOn = true;
    renderSimDrawer();
    drawer.classList.add('open');
    if (!isDesktop()) drawerBackdrop.classList.add('open'); else drawerBackdrop.classList.remove('open');
    drawMap2D();
  }

  function romanBadge(l) { return `<span class="sim-roman" style="--c:${LEVEL_COLOR[l]}">${ROMAN[l]}</span>`; }

  function renderSimDrawer() {
    const r = sim.res, cat = catOf(sim.mw);
    const en = energyCompare(sim.mw);
    const scen = r.shift ? ` (сценарий +${r.shift}σ)` : '';
    const largest = r.hits[0];
    const worst = r.hits.reduce((m, x) => !m || x.I > m.I ? x : m, null);

    const chips = [
      '<span class="eq-chip sim-chip-scen">Сценарий, не прогноз</span>',
      r.tsu ? '<span class="eq-chip eq-chip-tsu">🌊 Угроза цунами</span>' : '',
      sim.dep > 70 ? '<span class="eq-chip eq-chip-warn">⚠ Глубокое — зона занижена</span>' : '',
      `<span class="eq-chip">${r.mech ? `${STY_RU[sim.sty]} · разрыв ≈${fmtInt(r.L)} км` : 'точечный очаг'}</span>`,
    ].join('');

    let plain;
    if (!r.rf) plain = 'По модели толчки такой силы на поверхности почти не ощущаются (интенсивность меньше IV).';
    else {
      plain = `Толчки ощутят на расстоянии до <b>${fmtInt(r.rf)} км</b> ${r.mech ? 'от линии разрыва' : 'от эпицентра'}`;
      plain += r.rs > 0 ? `, сильные (VII и выше, начинаются повреждения зданий) — до <b>${fmtInt(r.rs)} км</b>.` : '; сильных толчков (VII+) нет.';
      plain += r.hits.length
        ? ` В зоне <b>${fmtInt(r.hits.length)}</b> ${plural(r.hits.length, 'город', 'города', 'городов')} с населением около <b>${fmtPop(r.popTotal)}</b> чел.`
        : ' Крупных городов в зоне нет.';
      if (worst) plain += ` Сильнее всего тряхнёт ${esc(CITY.n[worst.c])} — ${romanBadge(worst.l)} (${fmtInt(worst.d)} км), волна дойдёт туда через ≈${fmtSec(worst.tS)}.`;
      if (largest && largest !== worst) plain += ` Крупнейший город в зоне — ${esc(CITY.n[largest.c])} (${fmtPop(CITY.p[largest.c])} чел.): ${romanBadge(largest.l)}, волна через ≈${fmtSec(largest.tS)}.`;
    }

    const tsuHtml = r.tsu ? `<div class="tsu-banner">🌊 <b>${['', 'Возможна небольшая местная волна', 'Угроза цунами для побережья в сотнях километров', 'Угроза цунами через океан'][r.tsu]}</b>
      <div class="tsu-sub">Неглубокий очаг под водой, M${sim.mw.toFixed(1)}${sim.sty === 'strike-slip' ? ', сдвиг (сдвиги реже поднимают волну)' : ''}. Это грубый ориентир по порогам служб предупреждения о цунами, а не расчёт волны.</div></div>` : '';

    // people by intensity
    const maxPop = Math.max(1, ...LEVELS.map(l => r.popBy[l]));
    const levelRows = LEVELS.filter(l => r.radii[l] > 0).map(l => `
      <li class="sim-lvl">
        ${romanBadge(l)}
        <div class="sim-lvl-main">
          <div class="sim-lvl-text">${LEVEL_TEXT[l]}</div>
          <div class="sim-lvl-bar"><span style="width:${(r.popBy[l] / maxPop * 100).toFixed(1)}%;background:${LEVEL_COLOR[l]}"></span></div>
        </div>
        <div class="sim-lvl-num"><b>${r.popBy[l] ? fmtPop(r.popBy[l]) : '—'}</b><span>${r.cntBy[l] ? fmtInt(r.cntBy[l]) + ' ' + plural(r.cntBy[l], 'город', 'города', 'городов') : 'нет городов'}</span><span>до ${fmtInt(r.radii[l])} км</span></div>
      </li>`).join('');

    // Kazakhstan buildings
    let kzHtml = '';
    if (r.kzr) {
      const k = r.kzr;
      if (!k.e5) kzHtml = `<div class="kz-box"><b>Здания Казахстана:</b> интенсивность в стране нигде не достигает V — заметных повреждений не ожидается${scen}.</div>`;
      else {
        const maxD = Math.max(1, ...k.dg.slice(1));
        kzHtml = `<div class="kz-box sim-kz">
          <b>Здания Казахстана</b> <span class="muted">(сетка OSM, ${fmtInt(k.total)} зданий)${scen}</span>
          <div class="sim-kz-exp">в зоне V+: <b>${fmtInt(k.e5)}</b> · VI+: <b>${fmtInt(k.e6)}</b> · VII+: <b>${fmtInt(k.e7)}</b> · VIII+: <b>${fmtInt(k.e8)}</b></div>
          <div class="sim-kz-head">Ожидаемое число зданий по степени повреждения (EMS-98):</div>
          <ul class="sim-dmg">${[1, 2, 3, 4, 5].map(j => `<li><span class="sim-dmg-k">D${j}</span><span class="sim-dmg-l">${DMG_LABEL[j]}</span><span class="sim-dmg-bar"><span style="width:${(k.dg[j] / maxD * 100).toFixed(1)}%;background:${riskColor(j / 5)}"></span></span><b>${fmtInt(k.dg[j])}</b></li>`).join('')}</ul>
          <div class="sim-kz-total">Значительные повреждения и хуже (D3–D5): <b>≈${fmtInt(k.d3)}</b> зданий${k.d45 >= 1 ? `, из них частично или полностью обрушены (D4–D5): <b>≈${fmtInt(k.d45)}</b>` : ''}.</div>
          <div class="kz-note">Классы уязвимости угаданы по типу и высоте здания из OSM, грунты не учтены. Это сценарий «если принять такие допущения», а не прогноз ущерба.</div>
        </div>`;
      }
    }

    // cities list
    const list = sim.citySort === 'I' ? r.hits.slice().sort((a, b) => b.I - a.I || CITY.p[b.c] - CITY.p[a.c]) : r.hits;
    const citiesHtml = r.hits.length ? `
      <div class="city-mode sim-sort"><button type="button" data-simsort="I" class="${sim.citySort === 'I' ? 'active' : ''}">Сильнее трясёт</button><button type="button" data-simsort="p" class="${sim.citySort === 'p' ? 'active' : ''}">Крупнее город</button></div>
      <ul class="city-list sim-city-list">${list.slice(0, 40).map(hh => `<li>
        ${romanBadge(hh.l)}
        <span><span class="city-name">${esc(CITY.n[hh.c])}</span><br><span class="city-country">${esc(ruCountry(CITY.c[hh.c]))} · ${fmtPop(CITY.p[hh.c])} чел.</span></span>
        <span class="city-pop">I≈${fmt1(hh.I)}</span>
        <span class="city-dist">${fmtInt(hh.d)} км<br>волна ${fmtSec(hh.tS)}</span></li>`).join('')}</ul>
      ${r.hits.length > 40 ? `<p class="eq-disclaimer" style="margin-top:8px;border:none;padding:0">Показаны 40 из ${fmtInt(r.hits.length)}.</p>` : ''}`
      : '<p class="empty-note">Городов из справочника в зоне ощутимых толчков (IV+) нет.</p>';

    // similar real events
    const simHtml = r.similar.length ? `
      <h4 class="eq-section-title">${r.similarKind === 'similar' ? 'Похожие реальные землетрясения рядом (±0,5 Mw, до 500 км)' : 'Сильнейшие реальные землетрясения рядом (до 500 км)'}</h4>
      <ul class="sim-real">${r.similar.map(x => {
        const i = x.i, extra = EQ.tsu[i] ? ` · 🌊${EQ.tsud[i] ? ' погибших: ' + (TSU_DEATHS_RU[EQ.tsud[i]] || EQ.tsud[i]) : ''}` : '';
        return `<li><button type="button" data-simreal="${i}"><span class="tt-dot" style="background:${CAT_COLORS[EQ.cat[i]]}"></span><b>M${EQ.mw[i].toFixed(1)}</b> · ${fmtDateRu(EQ.t[i])} · ${esc(countryOf(i))}<span class="muted"> · ${fmtInt(x.d)} км${extra}</span></button></li>`;
      }).join('')}</ul>` : '<p class="empty-note">Реальных землетрясений в каталоге 1975–2021 в радиусе 500 км нет — здесь такие события редки.</p>';

    const tabs = [['summary', 'Сводка'], ['cities', `Города <span class="dtab-count">${fmtInt(r.hits.length)}</span>`]];
    if (r.kzr && r.kzr.e5) tabs.push(['kz', 'Здания КЗ']);
    if (!tabs.some(t => t[0] === sim.dtab)) sim.dtab = 'summary';

    drawerContent.innerHTML = `
      <div class="eq-hero" style="--c:${CAT_COLORS[cat]}">
        <div class="eq-mag"><span class="eq-mag-v">${sim.mw.toFixed(1)}</span><span class="eq-mag-k">Mw</span></div>
        <div class="eq-hero-text">
          <span class="eq-badge">⚡ Ваш сценарий · ${CAT_SHORT[cat]}</span>
          <h3 class="eq-title">${esc(sim.place)}</h3>
          <p class="eq-date">${fmtLatLon(sim.lat, sim.lon)} · глубина ${sim.dep} км</p>
        </div>
      </div>
      <div class="eq-chips">${chips}</div>
      <div class="eq-actions sim-actions">
        <button type="button" class="eq-act" data-simact="replay">⚡ Ещё раз</button>
        <button type="button" class="eq-act" data-simact="fit">◎ Вся зона</button>
        <button type="button" class="eq-act" data-simact="link">🔗 Ссылка</button>
      </div>
      ${(r.kzr && r.kzr.e5) || r.IA >= 3 ? `<div class="eq-actions sim-actions">
        ${r.kzr && r.kzr.e5 ? '<button type="button" class="eq-act" data-simact="kz3d">Казахстан 3D</button>' : ''}
        ${r.IA >= 3 ? `<button type="button" class="eq-act" data-simact="city" title="Интенсивность в центре Алматы ≈ ${fmt1(r.IA)}">Алматы 3D · ${r.IA >= 4 ? ROMAN[levelOf(r.IA)] : 'I≈' + fmt1(r.IA)}</button>` : ''}
      </div>` : ''}
      <div class="dtabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" class="dtab-btn${sim.dtab === k ? ' active' : ''}" data-simtab="${k}" role="tab">${l}</button>`).join('')}</div>

      <div class="dpane${sim.dtab === 'summary' ? ' active' : ''}" data-simpane="summary">
        <p class="eq-plain">${plain}</p>
        <div class="eq-metrics">
          <div class="eq-metric"><div class="k">Энергия</div><div class="v">${en.tnt}</div><div class="sim-metric-sub">${fmtEnergy(sim.mw)} · ${en.h}</div></div>
          <div class="eq-metric"><div class="k">В эпицентре</div><div class="v">${r.I0 >= 4 ? ROMAN[levelOf(r.I0)] : '<IV'} <small>I≈${fmt1(r.I0)}</small></div></div>
          <div class="eq-metric"><div class="k">Ощутимые толчки</div><div class="v">${r.rf ? fmtInt(r.rf) + ' км' : '—'}</div></div>
          <div class="eq-metric"><div class="k">Сильные (VII+)</div><div class="v">${r.rs > 0 ? fmtInt(r.rs) + ' км' : '—'}</div></div>
        </div>
        ${tsuHtml}
        ${r.rf ? `<h4 class="eq-section-title">Люди в городах по силе тряски${scen}</h4><ul class="sim-levels">${levelRows}</ul>
        <p class="eq-disclaimer" style="margin-top:6px;border:none;padding:0">Учтено только население городов из справочника (без сёл), современное.</p>` : ''}
        ${r.kzr && r.kzr.e5 ? `<div class="sim-kz-teaser">🏢 Здания Казахстана: в зоне V+ <b>${fmtInt(r.kzr.e5)}</b>, значительные повреждения и хуже — <b>≈${fmtInt(r.kzr.d3)}</b>. <button type="button" class="linkbtn" data-simtab="kz">Подробнее</button></div>` : kzHtml}
        ${simHtml}
      </div>
      <div class="dpane${sim.dtab === 'cities' ? ' active' : ''}" data-simpane="cities">${citiesHtml}</div>
      ${r.kzr && r.kzr.e5 ? `<div class="dpane${sim.dtab === 'kz' ? ' active' : ''}" data-simpane="kz">${kzHtml}
        <p class="panel-hint">На карте клетки зданий окрашены по условной средней степени повреждения. Объёмно — кнопка «Казахстан 3D»${r.IA >= 3 ? ', по каждому зданию Алматы — «Алматы 3D»' : ''}.</p></div>` : ''}
      <p class="eq-disclaimer">Расчёт по тем же формулам, что и для реальных событий: длина разрыва — Уэллс и Копперсмит (1994), интенсивность — Allen, Wald &amp; Worden (2012), разброс ≈±0,7–0,9 балла${r.shift ? `; показан пессимистичный сценарий +${r.shift}σ` : ''}. Грунты, направленность разрыва и афтершоки не учитываются. «Волна дойдёт через» — время прихода поперечной волны S (≈${fmt1(V_S)} км/с) от очага. См. «О методике».</p>`;
    drawerContent.scrollTop = 0;
  }

  drawerContent.addEventListener('click', e => {
    if (!sim.drawerOn) return;
    const tab = e.target.closest('[data-simtab]');
    if (tab) { sim.dtab = tab.dataset.simtab; renderSimDrawer(); return; }
    const so = e.target.closest('[data-simsort]');
    if (so) { sim.citySort = so.dataset.simsort; renderSimDrawer(); return; }
    const real = e.target.closest('[data-simreal]');
    if (real) { const i = +real.dataset.simreal; if (window.flyToEvent) window.flyToEvent(i, Math.max(map2d.scale, 4)); openDetail(i); return; }
    const a = e.target.closest('[data-simact]');
    if (!a) return;
    const act = a.dataset.simact;
    if (act === 'replay') { if (!isDesktop()) { drawer.classList.remove('open'); drawerBackdrop.classList.remove('open'); } launch(); }
    else if (act === 'fit') { if (!isDesktop()) { drawer.classList.remove('open'); drawerBackdrop.classList.remove('open'); } fitToScenario(); }
    else if (act === 'link') {
      updateHash();
      const url = location.href;
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(() => toast('Ссылка на сценарий скопирована'), () => prompt('Скопируйте ссылку:', url));
      else prompt('Скопируйте ссылку:', url);
    } else if (act === 'kz3d') openInKz3d();
    else if (act === 'city') openInCity();
  });

  // ===========================================================
  // Other views: Kazakhstan 3D and Almaty 3D reuse the virtual event
  // ===========================================================
  function syncOtherViews() {
    if (kz3Selected === SIM && kz3) selectKz3Event(SIM);
    if (citySelectedEvent === SIM && cityThree && cityThree.ready) selectCityEvent(SIM);
  }
  function openInKz3d() {
    drawer.classList.remove('open'); drawerBackdrop.classList.remove('open'); sim.drawerOn = false;
    switchView('kz3d');
    if (!kz3) return;
    selectKz3Event(SIM);
    const [x, z] = kz3XY(sim.lat, sim.lon);
    const rig = kz3.rig;
    rig.tx = x; rig.tz = z; rig.dist = clamp(Math.max(sim.res.rs, 60) * 3, 180, 2600); rig.el = 0.75;
    kz3.updateCamera();
  }
  function openInCity() {
    drawer.classList.remove('open'); drawerBackdrop.classList.remove('open'); sim.drawerOn = false;
    switchView('city');
    citySelectedEvent = SIM;
    const t0 = Date.now();
    (function wait() {
      if (cityThree && cityThree.ready) { selectCityEvent(SIM); return; }
      if (Date.now() - t0 < 90000) setTimeout(wait, 400);
    })();
  }
  const _selectCityEvent = selectCityEvent;
  selectCityEvent = function (idx) {
    if (idx !== SIM) return _selectCityEvent(idx);
    if (!sim.res) { resetCityView(); return; }
    citySelectedEvent = SIM;
    const res = applyCityIntensity(SIM);
    renderCityStats(res);
    const d = sim.res.dA, R = Math.sqrt(d * d + sim.dep * sim.dep);
    const Ic = intensityAt(d, sim.mw, sim.dep, 0), s = ipeSigma(R);
    let tail = '';
    if (res) tail = cityMode === 'damage'
      ? ` · условно: степень ≥2 у ${(res.ge2 / res.total * 100).toFixed(1)}% зданий, ≥3 у ${(res.ge3 / res.total * 100).toFixed(1)}%`
      : ` · по городу от ${res.imin.toFixed(1)} до ${res.imax.toFixed(1)}`;
    const cap = $('cityEventCaption');
    cap.innerHTML = `<b>⚡ Ваш сценарий M${sim.mw.toFixed(1)}</b> · ${esc(sim.place)} — расчётная интенсивность в центре Алматы ≈ <b>${Ic.toFixed(1)}</b> ± ${s.toFixed(1)} (${fmtInt(d)} км)${tail}${ipeShift ? ` · цвета: сценарий +${ipeShift}σ` : ''}`;
    cap.style.display = 'block';
    renderCityEventList();
  };

  // ===========================================================
  // Shareable link: #sim=lat,lon,mw,depth,type,strike,region
  // ===========================================================
  function updateHash() {
    let h = '';
    if (sim.active && sim.lat != null) h = `sim=${sim.lat.toFixed(3)},${sim.lon.toFixed(3)},${sim.mw.toFixed(1)},${sim.dep},${sim.sty},${Math.round(sim.strike)},${sim.region}`;
    const url = location.pathname + location.search + (h ? '#' + h : '');
    try { history.replaceState(null, '', url); } catch (e) { /* file:// in some browsers */ }
  }
  function applySimHash() {
    const m = location.hash.match(/sim=([^&]+)/);
    if (!m) return false;
    const p = decodeURIComponent(m[1]).split(',');
    const lat = +p[0], lon = +p[1];
    if (!isFinite(lat) || !isFinite(lon)) return false;
    const modal = $('guideModal'); if (modal) modal.classList.remove('open');
    sim.region = p[6] === 'kz' ? 'kz' : 'world';
    openPanel();
    setEpicentre(lat, lon, null);
    sim.mw = clamp(+p[2] || 7, 4, 9.5); sim.dep = clamp(Math.round(+p[3] || 15), 0, 300);
    sim.sty = ['strike-slip', 'reverse', 'normal', 'point'].includes(p[4]) ? p[4] : 'reverse';
    sim.strike = clamp(+p[5] || 0, 0, 179); sim.auto = false; sim.manualFault = true;
    if (sim.region === 'kz') setKzLayer(true);
    sim.active = true; compute();
    fitToScenario();
    launch();
    return true;
  }

  // ---------- redraw hooks ----------
  document.getElementById('kzLayerToggle').addEventListener('change', () => renderPanel());
  window.addEventListener('resize', () => { baseKey = ''; });
  landReadyCallbacks.push(() => {                  // contours arrived: land/sea check becomes exact
    if (sim.lat != null) { const d = describePlace(sim.lat, sim.lon); sim.onLand = d.onLand; if (!sim.placeNote) sim.place = d.place; if (sim.active) { compute(); renderPanel(); if (sim.drawerOn) renderSimDrawer(); } }
  });

  renderPanel();
  applySimHash();
})();
