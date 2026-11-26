'use strict';
/* ===========================================================
   Атлас землетрясений — приложение
   Данные: EQ, CITY, GRID, COUNTRY_STATS, META (см. data.js)
   =========================================================== */

const CAT_COLORS = ['#4FD1C5', '#6FA8DC', '#E8C547', '#E8822F', '#D6293D'];
const CAT_LABELS = ['Лёгкие · M<5', 'Умеренные · M5–6', 'Сильные · M6–7', 'Крупные · M7–8', 'Катастрофические · M8+'];
const CAT_RADIUS = [1.6, 2.1, 2.8, 3.8, 5.2];     // base pixel radius per category (2D)
const CAT_PSIZE  = [2.2, 3.0, 4.2, 6.0, 8.5];     // point size per category (3D, before dpr scale)
const DEPTH_LABEL = { shallow: 'неглубокое', mid: 'промежуточное', deep: 'глубокое' };
const STYLE_LABELS = { 'strike-slip': 'сдвиг', 'reverse': 'взброс', 'normal': 'сброс' };
const TSU_DEATHS_RU = {
  'Few (~1 to 50 people)': 'единицы (примерно 1–50 человек)',
  'Some (~51 to 100 people)': 'десятки (примерно 51–100 человек)',
  'Many (~101 to 1000 people)': 'сотни (примерно 101–1000 человек)',
  'Very Many (~1001 or more people)': 'более 1000 человек',
};
const TSU_HOUSES_RU = {
  'Few (~1 to 50 houses)': 'единицы (примерно 1–50 домов)',
  'Some (~51 to 100 houses)': 'десятки (примерно 51–100 домов)',
  'Many (~101 to 1000 houses)': 'сотни (примерно 101–1000 домов)',
  'Very Many (~1001 or more houses)': 'более 1000 домов',
};
const TSU_DAMAGE_RU = {
  'Limited (<$1 million)': 'ограниченный (менее $1 млн)',
  'Moderate (~$1 to $5 million)': 'умеренный ($1–5 млн)',
  'Severe (~>$5 to $24 million)': 'серьёзный ($5–24 млн)',
  'Extreme (~$25 million or more)': 'катастрофический (от $25 млн)',
};
const GRADE_LABEL = { A: 'высокое', B: 'среднее', C: 'низкое', '': 'н/д' };


// ---------- Russian country names (Intl.DisplayNames; falls back to the English name) ----------
const COUNTRY_ISO = {"Afghanistan":"AF","Albania":"AL","Algeria":"DZ","American Samoa":"AS","Andorra":"AD","Angola":"AO","Anguilla":"AI","Antigua and Barbuda":"AG","Argentina":"AR","Armenia":"AM","Aruba":"AW","Australia":"AU","Austria":"AT","Azerbaijan":"AZ","Bahamas, The":"BS","Bahrain":"BH","Bangladesh":"BD","Barbados":"BB","Belarus":"BY","Belgium":"BE","Belize":"BZ","Benin":"BJ","Bermuda":"BM","Bhutan":"BT","Bolivia":"BO","Bonaire, Sint Eustatius, and Saba":"BQ","Bosnia and Herzegovina":"BA","Botswana":"BW","Brazil":"BR","Brunei":"BN","Bulgaria":"BG","Burkina Faso":"BF","Burma":"MM","Burundi":"BI","Cabo Verde":"CV","Cambodia":"KH","Cameroon":"CM","Canada":"CA","Cayman Islands":"KY","Central African Republic":"CF","Chad":"TD","Chile":"CL","China":"CN","Christmas Island":"CX","Colombia":"CO","Comoros":"KM","Congo (Brazzaville)":"CG","Congo (Kinshasa)":"CD","Cook Islands":"CK","Costa Rica":"CR","Croatia":"HR","Cuba":"CU","Curaçao":"CW","Cyprus":"CY","Czechia":"CZ","Côte d’Ivoire":"CI","Denmark":"DK","Djibouti":"DJ","Dominica":"DM","Dominican Republic":"DO","Ecuador":"EC","Egypt":"EG","El Salvador":"SV","Equatorial Guinea":"GQ","Eritrea":"ER","Estonia":"EE","Eswatini":"SZ","Ethiopia":"ET","Falkland Islands (Islas Malvinas)":"FK","Faroe Islands":"FO","Fiji":"FJ","Finland":"FI","France":"FR","French Guiana":"GF","French Polynesia":"PF","Gabon":"GA","Gambia, The":"GM","Gaza Strip":"XG","Georgia":"GE","Germany":"DE","Ghana":"GH","Gibraltar":"GI","Greece":"GR","Greenland":"GL","Grenada":"GD","Guadeloupe":"GP","Guam":"GU","Guatemala":"GT","Guernsey":"GG","Guinea":"GN","Guinea-Bissau":"GW","Guyana":"GY","Haiti":"HT","Honduras":"HN","Hong Kong":"HK","Hungary":"HU","Iceland":"IS","India":"IN","Indonesia":"ID","Iran":"IR","Iraq":"IQ","Ireland":"IE","Isle of Man":"IM","Israel":"IL","Italy":"IT","Jamaica":"JM","Japan":"JP","Jersey":"JE","Jordan":"JO","Kazakhstan":"KZ","Kenya":"KE","Kiribati":"KI","Korea, North":"KP","Korea, South":"KR","Kosovo":"XK","Kuwait":"KW","Kyrgyzstan":"KG","Laos":"LA","Latvia":"LV","Lebanon":"LB","Lesotho":"LS","Liberia":"LR","Libya":"LY","Liechtenstein":"LI","Lithuania":"LT","Luxembourg":"LU","Macau":"MO","Madagascar":"MG","Malawi":"MW","Malaysia":"MY","Maldives":"MV","Mali":"ML","Malta":"MT","Marshall Islands":"MH","Martinique":"MQ","Mauritania":"MR","Mauritius":"MU","Mayotte":"YT","Mexico":"MX","Micronesia, Federated States of":"FM","Moldova":"MD","Monaco":"MC","Mongolia":"MN","Montenegro":"ME","Montserrat":"MS","Morocco":"MA","Mozambique":"MZ","Nauru":"NR","Nepal":"NP","Netherlands":"NL","New Caledonia":"NC","New Zealand":"NZ","Nicaragua":"NI","Niger":"NE","Nigeria":"NG","Niue":"NU","Norfolk Island":"NF","North Macedonia":"MK","Northern Mariana Islands":"MP","Norway":"NO","Oman":"OM","Pakistan":"PK","Palau":"PW","Panama":"PA","Papua New Guinea":"PG","Paraguay":"PY","Peru":"PE","Philippines":"PH","Pitcairn Islands":"PN","Poland":"PL","Portugal":"PT","Puerto Rico":"PR","Qatar":"QA","Reunion":"RE","Romania":"RO","Russia":"RU","Rwanda":"RW","Saint Barthelemy":"BL","Saint Helena, Ascension, and Tristan da Cunha":"SH","Saint Kitts and Nevis":"KN","Saint Lucia":"LC","Saint Martin":"MF","Saint Pierre and Miquelon":"PM","Saint Vincent and the Grenadines":"VC","Samoa":"WS","San Marino":"SM","Sao Tome and Principe":"ST","Saudi Arabia":"SA","Senegal":"SN","Serbia":"RS","Seychelles":"SC","Sierra Leone":"SL","Singapore":"SG","Sint Maarten":"SX","Slovakia":"SK","Slovenia":"SI","Solomon Islands":"SB","Somalia":"SO","South Africa":"ZA","South Georgia And South Sandwich Islands":"GS","South Georgia and South Sandwich Islands":"GS","South Sudan":"SS","Spain":"ES","Sri Lanka":"LK","Sudan":"SD","Suriname":"SR","Svalbard":"XR","Sweden":"SE","Switzerland":"CH","Syria":"SY","Taiwan":"TW","Tajikistan":"TJ","Tanzania":"TZ","Thailand":"TH","Timor-Leste":"TL","Togo":"TG","Tonga":"TO","Trinidad and Tobago":"TT","Tunisia":"TN","Turkey":"TR","Turkmenistan":"TM","Turks and Caicos Islands":"TC","Tuvalu":"TV","U.S. Virgin Islands":"VI","Uganda":"UG","Ukraine":"UA","United Arab Emirates":"AE","United Kingdom":"GB","United States":"US","Uruguay":"UY","Uzbekistan":"UZ","Vanuatu":"VU","Vatican City":"VA","Venezuela":"VE","Vietnam":"VN","Virgin Islands, British":"VG","Wallis and Futuna":"WF","West Bank":"XW","Yemen":"YE","Zambia":"ZM","Zimbabwe":"ZW","Antarctica":"AQ","Fr. S. Antarctic Lands":"TF","Namibia":"NA"};
const _dnRu = (typeof Intl !== 'undefined' && Intl.DisplayNames) ? new Intl.DisplayNames(['ru'], { type: 'region' }) : null;
const _ruCache = {};
function ruCountry(name) {
  if (!name || name === '—') return name;
  if (_ruCache[name] !== undefined) return _ruCache[name];
  let r = name;
  const iso = COUNTRY_ISO[name];
  if (_dnRu && iso) { try { r = _dnRu.of(iso) || name; } catch (e) { r = name; } }
  _ruCache[name] = r;
  return r;
}
function countryOf(i) { return EQ.nc[i] >= 0 ? ruCountry(META.countries[EQ.nc[i]]) : '—'; }

// ---------- derived arrays (computed once) ----------
const N = EQ.id.length;
const YEAR = new Int16Array(N);
const DEPTHB = new Uint8Array(N); // 0 shallow, 1 mid, 2 deep
for (let i = 0; i < N; i++) {
  YEAR[i] = parseInt(EQ.t[i].slice(0, 4), 10);
  const d = EQ.dep[i];
  DEPTHB[i] = d < 70 ? 0 : (d < 300 ? 1 : 2);
}
const YEAR_MIN = YEAR[0], YEAR_MAX = YEAR[N - 1];
const MW_MIN = META.mw_min, MW_MAX = META.mw_max;

const MONTHS_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
function fmtDateRu(t) { const [y, m, d] = t.split('-'); return `${parseInt(d, 10)} ${MONTHS_RU[parseInt(m, 10) - 1]} ${y}`; }
function plural(n, one, few, many) { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; }
function fmtInt(n) { return Math.round(n).toLocaleString('ru-RU'); }
function fmtPop(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' млн';
  if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + ' тыс';
  return fmtInt(n);
}
function fmtEnergy(mw) {
  const j = Math.pow(10, 1.5 * mw + 4.8);
  const exp = Math.floor(Math.log10(j));
  const mant = j / Math.pow(10, exp);
  return mant.toFixed(1) + '×10' + toSuperscript(exp) + ' Дж';
}
function toSuperscript(n) {
  const map = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  return String(n).split('').map(c => map[c] || c).join('');
}
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371, toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad, dLon = (lon2 - lon1) * toRad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
// destination point given start lat/lon, bearing (deg) and distance (km) — spherical direct geodesic
function destPoint(lat, lon, bearingDeg, distKm) {
  const R = 6371, d = distKm / R, brng = bearingDeg * Math.PI / 180;
  const lat1 = lat * Math.PI / 180, lon1 = lon * Math.PI / 180;
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(brng));
  const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
  return [lat2 * 180 / Math.PI, lon2 * 180 / Math.PI];
}
// distance (km) from a point to the rupture line segment, on the sphere (cross-track / along-track).
// Earlier versions used a flat local approximation: it ignored the ±180° meridian (Fiji, Tonga, Aleutians
// lost every city on the other side) and drifted by a few % at 1000+ km. The segment is the rupture trace:
// halfLenKm each way from the epicentre along strike.
function bearingRad(lat1, lon1, lat2, lon2) {
  const r = Math.PI / 180, p1 = lat1 * r, p2 = lat2 * r, dl = (lon2 - lon1) * r;
  return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl));
}
function pointToSegmentKm(cityLat, cityLon, eqLat, eqLon, strikeDeg, halfLenKm) {
  if (!(halfLenKm > 0)) return haversineKm(eqLat, eqLon, cityLat, cityLon);
  const R = 6371;
  const A = destPoint(eqLat, eqLon, strikeDeg, halfLenKm);
  const B = destPoint(eqLat, eqLon, strikeDeg + 180, halfLenKm);
  const dAP = haversineKm(A[0], A[1], cityLat, cityLon) / R;
  const dTheta = bearingRad(A[0], A[1], cityLat, cityLon) - bearingRad(A[0], A[1], B[0], B[1]);
  if (Math.cos(dTheta) <= 0) return dAP * R;                       // behind end A
  const xt = Math.asin(Math.max(-1, Math.min(1, Math.sin(dAP) * Math.sin(dTheta))));
  const at = Math.acos(Math.max(-1, Math.min(1, Math.cos(dAP) / Math.cos(xt))));
  if (at * R > 2 * halfLenKm) return haversineKm(B[0], B[1], cityLat, cityLon);   // beyond end B
  return Math.abs(xt) * R;
}
function lerpColor(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
  const ar = a >> 16 & 255, ag = a >> 8 & 255, ab = a & 255;
  const br = b >> 16 & 255, bg = b >> 8 & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * t), g = Math.round(ag + (bg - ag) * t), bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r},${g},${bl})`;
}
function riskColor(t) {
  t = Math.max(0, Math.min(1, t));
  const stops = CAT_COLORS;
  const seg = t * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(seg));
  return lerpColor(stops[i], stops[i + 1], seg - i);
}

// ===========================================================
// FILTER STATE
// ===========================================================
const state = {
  activeCats: new Set([0, 1, 2, 3, 4]),
  activeDepths: new Set(['shallow', 'mid', 'deep']),
  countryQuery: '',
  yearFrom: YEAR_MIN,
  yearTo: YEAR_MAX,
  playing: false,
  playCursor: YEAR_MIN,
  view: 'map2d',
  mechOnly: false,
  kzLayer: false,
  tsunamiOnly: false,
};

let filteredIdx = [];       // flat, sorted by mw ascending
let filteredByCat = [[], [], [], [], []];
let selectedIdx = -1;        // index of the event currently open in the detail drawer (-1 = none)
let mapDotDim = 1;           // multiplier for the opacity of catalogue dots (the earthquake scenario dims them)

function recomputeFilter() {
  const q = state.countryQuery.trim().toLowerCase();
  filteredByCat = [[], [], [], [], []];
  const yf = state.playing ? state.playCursor : state.yearFrom;
  const yt = state.playing ? state.playCursor + PLAY_WINDOW : state.yearTo;
  for (let i = 0; i < N; i++) {
    const cat = EQ.cat[i];
    if (!state.activeCats.has(cat)) continue;
    const db = DEPTHB[i] === 0 ? 'shallow' : DEPTHB[i] === 1 ? 'mid' : 'deep';
    if (!state.activeDepths.has(db)) continue;
    const y = YEAR[i];
    if (y < yf || y > yt) continue;
    if (state.mechOnly && !EQ.mech[i]) continue;
    if (state.tsunamiOnly && !EQ.tsu[i]) continue;
    if (q) {
      const nc = EQ.nc[i];
      const cname = nc >= 0 ? (META.countries[nc] + ' ' + ruCountry(META.countries[nc])).toLowerCase() : '';
      if (!cname.includes(q)) continue;
    }
    filteredByCat[cat].push(i);
  }
  filteredIdx = filteredByCat[0].concat(filteredByCat[1], filteredByCat[2], filteredByCat[3], filteredByCat[4]);
}

// ===========================================================
// LAND GEOMETRY (loaded async from world-atlas topojson)
// ===========================================================
let landRings = [];     // raw rings [[lon,lat],...] as in world-atlas (they are NOT cut at the ±180° meridian) — used by the 3D globe
let landRings2D = [];   // the same rings with continuous longitudes for flat maps (no lines jumping across the world)
// world-atlas keeps polygons whole across the antimeridian (Chukotka, Fiji, Antarctica): a step from +179.9° to −179.9°
// becomes a horizontal line across a flat map. Unwrap longitudes so each ring is continuous (it may run past 180°,
// which the repeating 2D map draws correctly); a ring that goes all the way round (Antarctica) is closed via the pole.
function unwrapRing(ring) {
  const out = [[ring[0][0], ring[0][1]]];
  let off = 0;
  for (let k = 1; k < ring.length; k++) {
    const d = ring[k][0] - ring[k - 1][0];
    if (d > 180) off -= 360; else if (d < -180) off += 360;
    out.push([ring[k][0] + off, ring[k][1]]);
  }
  const drift = out[out.length - 1][0] - out[0][0];
  if (Math.abs(drift) > 180) {                       // encircles a pole
    const poleLat = out.reduce((a, p) => a + p[1], 0) / out.length < 0 ? -90 : 90;
    out.push([out[out.length - 1][0], poleLat], [out[0][0], poleLat]);
  }
  return out;
}
function runLandCallbacks() {
  for (const cb of landReadyCallbacks) {
    try { cb(); } catch (e) { console.error('land callback failed:', e); }   // one broken view must not hide the land everywhere
  }
}
let landReady = false;
const landReadyCallbacks = [];

function showDataWarning(msg) {
  let el = document.getElementById('dataWarning');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dataWarning';
    el.className = 'data-warning';
    document.body.appendChild(el);
  }
  el.innerHTML = '<span class="dw-ico">!</span><span class="dw-msg"></span><button type="button" class="dw-close" aria-label="Закрыть">×</button>';
  el.querySelector('.dw-msg').textContent = msg;
  el.querySelector('.dw-close').onclick = () => { el.style.opacity = '0'; setTimeout(() => { el.style.display = 'none'; }, 300); };
  el.style.opacity = '1';
  el.style.display = 'block';
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => { el.style.display = 'none'; }, 400);
  }, 9000);
}

if (typeof topojson === 'undefined') {
  showDataWarning('Не удалось загрузить библиотеку контуров материков (topojson-client) — проверьте соединение. Точки землетрясений на карте отображаются как обычно.');
} else {
  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(topo => {
      const obj = topo.objects.countries;
      const geo = topojson.feature(topo, obj);
      for (const feature of geo.features) {
        const geom = feature.geometry;
        if (!geom) continue;
        const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
        for (const poly of polys) {
          for (const ring of poly) {
            landRings.push(ring);
          }
        }
      }
      landRings2D = landRings.map(unwrapRing);
      landReady = true;
      runLandCallbacks();
    }, () => {
      showDataWarning('Не удалось загрузить контуры материков (нет соединения с CDN) — точки землетрясений всё равно отображаются, просто без карты суши.');
    });
}

// ===========================================================
// 2D MAP
// ===========================================================
const canvas2d = document.getElementById('canvas2d');
const ctx2d = canvas2d.getContext('2d');
const map2d = { scale: 1, panX: 0, panY: 0, W0: 0, H0: 0, baseOffX: 0, baseOffY: 0, dragging: false, moved: false };
let screenCacheX = new Float32Array(0), screenCacheY = new Float32Array(0);

function resizeCanvasToDisplaySize(canvas) {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h;
  }
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  return { w, h, dpr };
}

function fitMap2D() {
  const { w, h } = resizeCanvasToDisplaySize(canvas2d);
  const W0 = Math.min(w, h * 2);
  const H0 = W0 / 2;
  map2d.W0 = W0; map2d.H0 = H0;
  map2d.baseOffX = (w - W0) / 2;
  map2d.baseOffY = (h - H0) / 2;
}

let wrapDX = 0;                // horizontal offset of the world copy being drawn (the map repeats east–west)
function proj2D(lat, lon) {
  const wx = (lon + 180) / 360 * map2d.W0;
  const wy = (90 - lat) / 180 * map2d.H0;
  return [map2d.baseOffX + wx * map2d.scale + map2d.panX + wrapDX, map2d.baseOffY + wy * map2d.scale + map2d.panY];
}
function worldCopies() {       // offsets of world copies that overlap the canvas
  const worldW = map2d.W0 * map2d.scale, left = map2d.baseOffX + map2d.panX, w = canvas2d.width;
  const out = [];
  for (let k = Math.floor(-left / worldW) - 1; k <= Math.ceil((w - left) / worldW); k++) {
    const l = left + k * worldW;
    if (l + worldW > 0 && l < w) out.push(k * worldW);
  }
  return out.length ? out : [0];
}

function drawLand2D() {
  ctx2d.fillStyle = '#172338';
  ctx2d.strokeStyle = '#2B3C5A';
  ctx2d.lineWidth = Math.max(1, window.devicePixelRatio * 0.6);
  ctx2d.beginPath();
  for (const ring of landRings2D) {
    for (let i = 0; i < ring.length; i++) {
      const [lon, lat] = ring[i];
      const [x, y] = proj2D(lat, lon);
      if (i === 0) ctx2d.moveTo(x, y); else ctx2d.lineTo(x, y);
    }
    ctx2d.closePath();
  }
  ctx2d.fill('evenodd');
  ctx2d.stroke();
}

function drawGraticule2D() {
  ctx2d.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx2d.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 30) {
    ctx2d.beginPath();
    const [x1, y1] = proj2D(90, lon), [x2, y2] = proj2D(-90, lon);
    ctx2d.moveTo(x1, y1); ctx2d.lineTo(x2, y2); ctx2d.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx2d.beginPath();
    const [x1, y1] = proj2D(lat, -180), [x2, y2] = proj2D(lat, 180);
    ctx2d.moveTo(x1, y1); ctx2d.lineTo(x2, y2); ctx2d.stroke();
  }
}

function drawMap2D() {
  const { w, h } = { w: canvas2d.width, h: canvas2d.height };
  ctx2d.clearRect(0, 0, w, h);
  ctx2d.fillStyle = '#0A1220';
  ctx2d.fillRect(0, 0, w, h);
  // keep the world vertically on screen (horizontally it repeats, so no limit there)
  const worldH = map2d.H0 * map2d.scale;
  if (worldH <= h) map2d.panY = (h - worldH) / 2 - map2d.baseOffY;
  else map2d.panY = Math.min(-map2d.baseOffY, Math.max(h - worldH - map2d.baseOffY, map2d.panY));
  const copies = worldCopies();

  const n = filteredIdx.length;
  if (screenCacheX.length < n) { screenCacheX = new Float32Array(n); screenCacheY = new Float32Array(n); }
  wrapDX = 0;
  for (let k = 0; k < n; k++) {
    const i = filteredIdx[k];
    const [x, y] = proj2D(EQ.lat[i], EQ.lon[i]);
    screenCacheX[k] = x; screenCacheY[k] = y;
  }
  const dpr = window.devicePixelRatio || 1;
  for (const off of copies) {
    wrapDX = off;
    if (landReady) { drawGraticule2D(); drawLand2D(); }
    drawKzLayer();
    for (let k = 0; k < n; k++) {
      const i = filteredIdx[k];
      const x = screenCacheX[k] + off, y = screenCacheY[k];
      if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;
      const cat = EQ.cat[i];
      const r = (CAT_RADIUS[cat] + (EQ.mw[i] - MW_MIN) * 0.35) * dpr;
      ctx2d.globalAlpha = (cat >= 3 ? 0.92 : 0.72) * mapDotDim;
      ctx2d.fillStyle = CAT_COLORS[cat];
      ctx2d.beginPath();
      ctx2d.arc(x, y, r, 0, Math.PI * 2);
      ctx2d.fill();
      if (cat === 4) {
        ctx2d.globalAlpha = 0.18 * mapDotDim;
        ctx2d.beginPath();
        ctx2d.arc(x, y, r * 2.6, 0, Math.PI * 2);
        ctx2d.fill();
      }
    }
    ctx2d.globalAlpha = 1;
    drawSelectedOverlay();
  }
  wrapDX = 0;
}

function drawSelectedOverlay() {
  if (selectedIdx < 0) return;
  const i = selectedIdx;
  const lat0 = EQ.lat[i], lon0 = EQ.lon[i];
  const rf = EQ.rf[i], rs = EQ.rs[i];
  const hasMech = EQ.mech[i] === 1;

  // Zone = all points within radiusKm of the rupture trace (or of the epicentre). Built as a geodesic
  // polygon so it matches the distances used for the city lists (pixel circles were not round on the
  // equirectangular map, so caps and band did not line up). Longitudes are unwrapped around the epicentre.
  const halfLen = hasMech ? EQ.rlen[i] / 2 : 0, strike = EQ.strk[i];
  const A = halfLen > 0 ? destPoint(lat0, lon0, strike, halfLen) : [lat0, lon0];
  const B = halfLen > 0 ? destPoint(lat0, lon0, strike + 180, halfLen) : [lat0, lon0];
  function unwrap(lon) { while (lon - lon0 > 180) lon -= 360; while (lon - lon0 < -180) lon += 360; return lon; }
  function zonePath(radiusKm) {
    const pts = [];
    if (halfLen > 0) {
      const outA = bearingRad(A[0], A[1], lat0, lon0) * 180 / Math.PI + 180;   // direction pointing away from the trace
      const outB = bearingRad(B[0], B[1], lat0, lon0) * 180 / Math.PI + 180;
      for (let b = -90; b <= 90; b += 4) pts.push(destPoint(A[0], A[1], outA + b, radiusKm));
      for (let b = -90; b <= 90; b += 4) pts.push(destPoint(B[0], B[1], outB + b, radiusKm));
    } else {
      for (let b = 0; b < 360; b += 4) pts.push(destPoint(lat0, lon0, b, radiusKm));
    }
    ctx2d.beginPath();
    pts.forEach((p, k) => { const [x, y] = proj2D(Math.max(-89.9, Math.min(89.9, p[0])), unwrap(p[1])); if (k === 0) ctx2d.moveTo(x, y); else ctx2d.lineTo(x, y); });
    ctx2d.closePath();
  }
  const dpr = window.devicePixelRatio || 1;
  function zone(radiusKm, color, alpha) {
    if (!(radiusKm > 0)) return;
    zonePath(radiusKm);
    ctx2d.globalAlpha = alpha; ctx2d.fillStyle = color; ctx2d.fill();
    ctx2d.globalAlpha = 0.85; ctx2d.strokeStyle = color; ctx2d.lineWidth = 1.2 * dpr; ctx2d.setLineDash([5 * dpr, 4 * dpr]); ctx2d.stroke(); ctx2d.setLineDash([]);
  }
  zone(rf, '#4FD1C5', 0.12);
  zone(rs, '#D6293D', 0.25);
  ctx2d.globalAlpha = 1;
  if (halfLen > 0) {                                     // rupture trace
    ctx2d.strokeStyle = '#FFFFFF'; ctx2d.lineWidth = 2.5 * dpr; ctx2d.lineCap = 'round';
    ctx2d.beginPath();
    for (let k = 0; k <= 20; k++) {
      const p = destPoint(A[0], A[1], bearingRad(A[0], A[1], B[0], B[1]) * 180 / Math.PI, 2 * halfLen * k / 20);
      const [x, y] = proj2D(p[0], unwrap(p[1]));
      if (k === 0) ctx2d.moveTo(x, y); else ctx2d.lineTo(x, y);
    }
    ctx2d.stroke();
  }

  // outline the epicentre itself
  const [ex, ey] = proj2D(lat0, lon0);
  ctx2d.fillStyle = '#FFFFFF'; ctx2d.strokeStyle = '#0A1220'; ctx2d.lineWidth = 2 * dpr;
  ctx2d.beginPath(); ctx2d.arc(ex, ey, 5 * dpr, 0, Math.PI * 2); ctx2d.fill(); ctx2d.stroke();
}

function requestMapRedraw() {
  if (state.view === 'map2d') requestAnimationFrame(drawMap2D);
}

// pan / zoom interactions (mouse + touch)
(function setupMapInteraction() {
  let lastX = 0, lastY = 0;
  canvas2d.addEventListener('mousedown', e => {
    map2d.dragging = true; map2d.moved = false;
    lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener('mouseup', e => {
    if (map2d.dragging && !map2d.moved) handleMapClick(e);
    map2d.dragging = false;
  });
  window.addEventListener('mousemove', e => {
    if (map2d.dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 2) map2d.moved = true;
      const dpr = window.devicePixelRatio || 1;
      map2d.panX += dx * dpr; map2d.panY += dy * dpr;
      lastX = e.clientX; lastY = e.clientY;
      requestMapRedraw();
      hideTooltip();
    } else if (state.view === 'map2d') {
      handleMapHover(e);
    }
  });
  canvas2d.addEventListener('wheel', e => {
    e.preventDefault();
    zoomMapAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015));
  }, { passive: false });

  // touch: one finger pans/taps, two fingers pinch-zoom
  let pinchDist0 = 0, pinchScale0 = 1, pinchMidClient = null;
  function dist(t0, t1) { return Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY); }
  canvas2d.addEventListener('touchstart', e => {
    if (e.touches.length === 1) {
      map2d.dragging = true; map2d.moved = false;
      lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      map2d.dragging = false;
      pinchDist0 = dist(e.touches[0], e.touches[1]);
      pinchScale0 = map2d.scale;
      pinchMidClient = { x: (e.touches[0].clientX + e.touches[1].clientX) / 2, y: (e.touches[0].clientY + e.touches[1].clientY) / 2 };
    }
  }, { passive: true });
  canvas2d.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 1 && map2d.dragging) {
      const t = e.touches[0];
      const dx = t.clientX - lastX, dy = t.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 2) map2d.moved = true;
      const dpr = window.devicePixelRatio || 1;
      map2d.panX += dx * dpr; map2d.panY += dy * dpr;
      lastX = t.clientX; lastY = t.clientY;
      requestMapRedraw();
    } else if (e.touches.length === 2) {
      const d = dist(e.touches[0], e.touches[1]);
      const factor = (d / pinchDist0) * pinchScale0 / map2d.scale;
      zoomMapAt(pinchMidClient.x, pinchMidClient.y, factor);
    }
  }, { passive: false });
  canvas2d.addEventListener('touchend', e => {
    if (e.touches.length === 0) {
      if (map2d.dragging && !map2d.moved) handleMapClick({ clientX: lastX, clientY: lastY });
      map2d.dragging = false;
    }
  });
})();

function zoomMapAt(clientX, clientY, factor) {
  const rect = canvas2d.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const mx = (clientX - rect.left) * dpr, my = (clientY - rect.top) * dpr;
  const worldX = (mx - map2d.baseOffX - map2d.panX) / map2d.scale;
  const worldY = (my - map2d.baseOffY - map2d.panY) / map2d.scale;
  const newScale = Math.min(10, Math.max(1, map2d.scale * factor));
  map2d.panX = mx - map2d.baseOffX - worldX * newScale;
  map2d.panY = my - map2d.baseOffY - worldY * newScale;
  map2d.scale = newScale;
  requestMapRedraw();
}

function nearestPointScreen(px, py, maxPx) {
  let best = -1, bestD = maxPx * maxPx;
  const n = filteredIdx.length;
  for (const off of worldCopies()) {
    for (let k = 0; k < n; k++) {
      const dx = screenCacheX[k] + off - px, dy = screenCacheY[k] - py;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = k; }
    }
  }
  return best === -1 ? -1 : filteredIdx[best];
}

const tooltip = document.createElement('div');
tooltip.className = 'pt-tooltip';
document.body.appendChild(tooltip);
function hideTooltip() { tooltip.style.display = 'none'; }
function handleMapHover(e) {
  const rect = canvas2d.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const px = (e.clientX - rect.left) * dpr, py = (e.clientY - rect.top) * dpr;
  const i = nearestPointScreen(px, py, 9 * dpr);
  if (i === -1) { hideTooltip(); return; }
  showTooltip(e.clientX, e.clientY, i);
}
function showTooltip(clientX, clientY, i) {
  const nc = countryOf(i);
  tooltip.innerHTML = `<b>M${EQ.mw[i].toFixed(2)}</b> · ${EQ.t[i]}<br>${nc} · глубина ${EQ.dep[i]} км`;
  tooltip.style.left = (clientX + 14) + 'px';
  tooltip.style.top = (clientY + 14) + 'px';
  tooltip.style.display = 'block';
}
function handleMapClick(e) {
  const rect = canvas2d.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const px = (e.clientX - rect.left) * dpr, py = (e.clientY - rect.top) * dpr;
  const i = nearestPointScreen(px, py, 10 * dpr);
  if (i !== -1) openDetail(i);
}

// ===========================================================
// 3D GLOBE
// ===========================================================
let three = null; // { renderer, scene, camera, group, pointObjs, raycaster }
const PLAY_WINDOW = 3;

function latLonToVec3(lat, lon, r) {
  const la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
  return new THREE.Vector3(
    r * Math.cos(la) * Math.cos(lo),
    r * Math.sin(la),
    -r * Math.cos(la) * Math.sin(lo)
  );
}

function makeDiscTexture() {
  const size = 64;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const cx = c.getContext('2d');
  const g = cx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = g; cx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

function initGlobe() {
  const canvas3d = document.getElementById('canvas3d');
  const { w, h } = resizeCanvasToDisplaySize(canvas3d);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1626);
  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
  camera.position.set(0, 0, 3.1);
  const renderer = makeRenderer({ canvas: canvas3d, antialias: true, alpha: false });
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setSize(w / (window.devicePixelRatio || 1), h / (window.devicePixelRatio || 1), false);

  const group = new THREE.Group();
  scene.add(group);

  const sphereGeo = new THREE.SphereGeometry(1, 56, 56);
  const sphereMat = new THREE.MeshPhongMaterial({ color: 0x0d1b30, shininess: 12, specular: 0x1a3a5c });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  group.add(sphere);

  const light1 = new THREE.DirectionalLight(0xffffff, 1.0);
  light1.position.set(3, 2, 4);
  scene.add(light1);
  scene.add(new THREE.AmbientLight(0x4060a0, 1.1));

  // graticule
  const gratMat = new THREE.LineBasicMaterial({ color: 0x2c4a70, transparent: true, opacity: 0.5 });
  for (let lon = -150; lon <= 180; lon += 30) {
    const pts = [];
    for (let lat = -90; lat <= 90; lat += 5) pts.push(latLonToVec3(lat, lon, 1.001));
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gratMat));
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const pts = [];
    for (let lon = -180; lon <= 180; lon += 5) pts.push(latLonToVec3(lat, lon, 1.001));
    group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), gratMat));
  }

  const landGroup = new THREE.Group();
  group.add(landGroup);
  function buildLand() {
    const lineMat = new THREE.LineBasicMaterial({ color: 0x6fa8dc, transparent: true, opacity: 0.85 });
    for (const ring of landRings) {
      const pts = ring.map(([lon, lat]) => latLonToVec3(lat, lon, 1.003));
      landGroup.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    }
  }
  if (landReady) buildLand(); else landReadyCallbacks.push(buildLand);

  // points: one THREE.Points per category
  const discTex = makeDiscTexture();
  const pointObjs = [];
  for (let c = 0; c < 5; c++) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(CAT_COLORS[c]),
      map: discTex,
      size: CAT_PSIZE[c] * 0.012,
      sizeAttenuation: true,
      transparent: true,
      alphaTest: 0.05,
      opacity: c >= 3 ? 0.95 : 0.8,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.userData.cat = c;
    group.add(pts);
    pointObjs.push(pts);
  }

  const raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = 0.028;

  const selectionGroup = new THREE.Group();
  group.add(selectionGroup);

  three = { renderer, scene, camera, group, pointObjs, raycaster, canvas: canvas3d, autoRotate: true, selectionGroup };

  // interaction: drag to rotate, wheel to zoom, click to select
  let dragging = false, lastX = 0, lastY = 0, moved = false;
  canvas3d.addEventListener('mousedown', e => { dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY; three.autoRotate = false; });
  window.addEventListener('mouseup', e => {
    if (dragging && !moved) handleGlobeClick(e);
    dragging = false;
  });
  window.addEventListener('mousemove', e => {
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      group.rotation.y += dx * 0.005;
      group.rotation.x += dy * 0.005;
      group.rotation.x = Math.max(-1.3, Math.min(1.3, group.rotation.x));
      lastX = e.clientX; lastY = e.clientY;
    }
  });
  canvas3d.addEventListener('wheel', e => {
    e.preventDefault();
    camera.position.z = Math.min(6, Math.max(1.6, camera.position.z * Math.exp(e.deltaY * 0.0015)));
  }, { passive: false });
  canvas3d.addEventListener('mouseleave', () => { setTimeout(() => { if (!dragging) three.autoRotate = true; }, 1500); });
  canvas3d.addEventListener('mouseenter', () => { three.autoRotate = false; });

  // touch: one finger rotates/taps, two fingers pinch-zoom
  let pinchDist0 = 0, pinchZ0 = 1;
  function tdist(t0, t1) { return Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY); }
  canvas3d.addEventListener('touchstart', e => {
    three.autoRotate = false;
    if (e.touches.length === 1) {
      dragging = true; moved = false;
      lastX = e.touches[0].clientX; lastY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      dragging = false;
      pinchDist0 = tdist(e.touches[0], e.touches[1]);
      pinchZ0 = camera.position.z;
    }
  }, { passive: true });
  canvas3d.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 1 && dragging) {
      const t = e.touches[0];
      const dx = t.clientX - lastX, dy = t.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      group.rotation.y += dx * 0.005;
      group.rotation.x += dy * 0.005;
      group.rotation.x = Math.max(-1.3, Math.min(1.3, group.rotation.x));
      lastX = t.clientX; lastY = t.clientY;
    } else if (e.touches.length === 2) {
      const d = tdist(e.touches[0], e.touches[1]);
      camera.position.z = Math.min(6, Math.max(1.6, pinchZ0 * (pinchDist0 / d)));
    }
  }, { passive: false });
  canvas3d.addEventListener('touchend', e => {
    if (e.touches.length === 0) {
      if (dragging && !moved) handleGlobeClick({ clientX: lastX, clientY: lastY });
      dragging = false;
      setTimeout(() => { if (!dragging) three.autoRotate = true; }, 1500);
    }
  });

  function animate() {
    requestAnimationFrame(animate);
    if (state.view !== 'globe3d' || document.hidden) return;   // hidden tab: do not load the GPU
    if (three.autoRotate) group.rotation.y += 0.0009;
    renderer.render(scene, camera);
  }
  animate();
}

function handleGlobeClick(e) {
  const rect = three.canvas.getBoundingClientRect();
  const mouse = new THREE.Vector2(
    ((e.clientX - rect.left) / rect.width) * 2 - 1,
    -((e.clientY - rect.top) / rect.height) * 2 + 1
  );
  three.raycaster.setFromCamera(mouse, three.camera);
  const visible = three.pointObjs.filter(p => p.visible);
  const hits = three.raycaster.intersectObjects(visible);
  if (hits.length) {
    const obj = hits[0].object;
    const cat = obj.userData.cat;
    const idx = obj.userData.idxMap[hits[0].index];
    openDetail(idx);
  }
}

function updateGlobePoints() {
  if (!three) return;
  for (let c = 0; c < 5; c++) {
    const idxs = filteredByCat[c];
    const positions = new Float32Array(idxs.length * 3);
    for (let k = 0; k < idxs.length; k++) {
      const i = idxs[k];
      const v = latLonToVec3(EQ.lat[i], EQ.lon[i], 1.012);
      positions[k * 3] = v.x; positions[k * 3 + 1] = v.y; positions[k * 3 + 2] = v.z;
    }
    const obj = three.pointObjs[c];
    obj.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    obj.geometry.computeBoundingSphere();
    obj.userData.idxMap = idxs;
    obj.visible = idxs.length > 0;
  }
  updateGlobeSelection();
}

function updateGlobeSelection() {
  if (!three) return;
  const sg = three.selectionGroup;
  while (sg.children.length) sg.remove(sg.children[0]);
  if (selectedIdx < 0) return;
  const i = selectedIdx;
  const lat0 = EQ.lat[i], lon0 = EQ.lon[i];
  const markMat = new THREE.LineBasicMaterial({ color: 0xffffff });
  if (EQ.mech[i] === 1) {
    const halfLen = EQ.rlen[i] / 2, strike = EQ.strk[i];
    const A = destPoint(lat0, lon0, strike, halfLen);
    const B = destPoint(lat0, lon0, strike + 180, halfLen);
    const pts = [latLonToVec3(A[0], A[1], 1.02), latLonToVec3(B[0], B[1], 1.02)];
    const rupMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
    sg.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), rupMat));
    [A, B].forEach(pt => {
      const v = latLonToVec3(pt[0], pt[1], 1.02);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      dot.position.copy(v);
      sg.add(dot);
    });
  } else {
    const v = latLonToVec3(lat0, lon0, 1.02);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.026, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
    ring.position.copy(v);
    ring.lookAt(0, 0, 0);
    sg.add(ring);
  }
}

// ===========================================================
// CITY VIEW (Almaty 3D, whole city)
// ===========================================================
// Intensity: Allen, Wald & Worden (2012) IPE for active shallow crust (rupture-distance version),
// coefficients as in GEM OpenQuake. MMI = c0 + c1*M + c2*ln(sqrt(R^2 + (1 + c3*exp(M-5))^2))
const IPE = { c0: 3.950, c1: 0.913, c2: -1.107, c3: 0.813, s1: 0.72, s2: 0.23, s3: 44.7 };
let ipeShift = 0;                                       // sensitivity: 0 = model estimate, 1/2 = estimate + 1/2 sigma
function ipeSigma(R) { return IPE.s1 + IPE.s2 / (1 + (R / IPE.s3) * (R / IPE.s3)); }
function intensityAt(distKm, mw, depth, shift) {
  const R = Math.sqrt(distKm * distKm + depth * depth);
  const a = 1 + IPE.c3 * Math.exp(mw - 5);
  let I = IPE.c0 + IPE.c1 * mw + IPE.c2 * Math.log(Math.sqrt(R * R + a * a));
  if (shift) I += shift * ipeSigma(R);
  return Math.max(0, Math.min(12, I));
}

// ---- WebGL guard: if the browser cannot create a 3D context, explain how to fix it instead of showing a blank box
function webglAvailable() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch (e) { return false; }
}
function showSceneError(canvas, lost) {
  const host = canvas.parentElement;
  if (!host || host.querySelector('.scene-error')) return;
  const box = document.createElement('div');
  box.className = 'scene-error';
  box.innerHTML = lost
    ? '<b>3D-сцена остановилась</b><p>Браузер отключил видеоускорение для этой вкладки (так бывает при нехватке видеопамяти). Обновите страницу (F5). Если повторяется — закройте другие вкладки с 3D/видео.</p><button type="button" class="guide-start" onclick="location.reload()">Обновить страницу</button>'
    : '<b>Браузер не смог включить 3D-графику (WebGL)</b><p>Обычно помогает:</p><ol><li>Откройте сайт в Chrome, Edge или Firefox (не во встроенном просмотре IDE).</li><li>Включите аппаратное ускорение: в Chrome/Edge — «Настройки → Система → Использовать аппаратное ускорение», затем перезапустите браузер.</li><li>Проверьте поддержку на странице <a href="https://get.webgl.org" target="_blank" rel="noopener">get.webgl.org</a>.</li></ol><p class="muted">Карта, риск регионов и поиск работают и без WebGL.</p>';
  host.appendChild(box);
  const st = document.getElementById('cityStatus'); if (st && host.contains(st)) st.style.display = 'none';
}
function makeRenderer(opts) {
  if (!webglAvailable()) { showSceneError(opts.canvas, false); throw new Error('WebGL unavailable'); }
  let r;
  try { r = new THREE.WebGLRenderer(opts); }
  catch (e) { showSceneError(opts.canvas, false); throw e; }
  opts.canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); showSceneError(opts.canvas, true); });
  return r;
}

const CITY_ANCHOR = { lat: 43.2585, lon: 76.9532 };     // Panfilov Park / Ascension Cathedral = scene origin
let cityThree = null;
let cityEventsCache = null;
let citySelectedEvent = -1;
let cityDataLoading = false;

function setCityStatus(msg) {
  const el = document.getElementById('cityStatus');
  if (!el) return;
  el.textContent = msg || '';
  el.style.display = msg ? 'block' : 'none';
}

function loadCityData(cb) {
  if (typeof ALMATY_CITY_META !== 'undefined') { cb(); return; }
  if (cityDataLoading) return;
  cityDataLoading = true;
  setCityStatus('Загружаю данные зданий (≈11 МБ)…');
  const s = document.createElement('script');
  s.src = 'almaty_city.js';
  s.onload = () => { cityDataLoading = false; if (state.view === 'city') cb(); };
  s.onerror = () => {
    cityDataLoading = false;
    setCityStatus('');
    showDataWarning('Не удалось загрузить almaty_city.js — положите файл рядом с index.html.');
  };
  document.head.appendChild(s);
}

function getCityEvents() {
  if (cityEventsCache) return cityEventsCache;
  const list = [];
  for (let i = 0; i < N; i++) {
    const hasMech = EQ.mech[i] === 1;
    const d = hasMech
      ? pointToSegmentKm(CITY_ANCHOR.lat, CITY_ANCHOR.lon, EQ.lat[i], EQ.lon[i], EQ.strk[i], EQ.rlen[i] / 2)
      : haversineKm(CITY_ANCHOR.lat, CITY_ANCHOR.lon, EQ.lat[i], EQ.lon[i]);
    const I = intensityAt(d, EQ.mw[i], EQ.dep[i], 0);
    if (I >= 3.0) list.push({ i, d, I, s: ipeSigma(Math.sqrt(d * d + EQ.dep[i] * EQ.dep[i])) });
  }
  list.sort((a, b) => b.I - a.I);
  cityEventsCache = list.slice(0, 40);
  return cityEventsCache;
}

function renderCityEventList() {
  const list = getCityEvents();
  const ol = document.getElementById('cityEventList');
  ol.innerHTML = list.map((e, k) => {
    const i = e.i;
    const cat = EQ.cat[i];
    const nc = countryOf(i);
    return `<li class="city-event-row${citySelectedEvent === i ? ' selected' : ''}" data-idx="${i}">
      <span class="rank-num">${k + 1}</span>
      <span class="rank-bar-wrap">
        <span class="rank-name"><span class="city-intensity-dot" style="background:${CAT_COLORS[cat]}"></span>M${EQ.mw[i].toFixed(2)} · ${EQ.t[i]} · ${nc}${EQ.dep[i] > 70 ? ' <span title="глубокое событие: модель для таких не рассчитана">⚠</span>' : ''}</span>
        <span class="rank-bar-track"><span class="rank-bar-fill" style="width:${(e.I / 10 * 100).toFixed(0)}%"></span></span>
      </span>
      <span class="rank-meta">I≈${e.I.toFixed(1)}±${e.s.toFixed(1)} · ${fmtInt(e.d)} км</span>
    </li>`;
  }).join('');
  ol.querySelectorAll('.city-event-row').forEach(row => {
    row.addEventListener('click', () => selectCityEvent(parseInt(row.dataset.idx, 10)));
  });
}

// ---------- building meshes: decoded from the compact binary, merged into ≤65k-vertex chunks ----------
const CITY_LIGHT = (() => { const l = Math.hypot(-0.5, 0.8); return [-0.5 / l, 0.8 / l]; })();
const CITY_MAX_V = 65000;

// ---- conditional vulnerability scenario: macroseismic method (Lagomarsino & Giovinazzi 2006), EMS-98 classes A..F ----
const VULN_V = [0.90, 0.74, 0.58, 0.42, 0.26, 0.10];     // most probable vulnerability index V0 per EMS-98 class A..F (Giovinazzi & Lagomarsino 2004, table 3)
const VULN_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
function cityVulnClass(cls, hM, isCathedral) {          // returns class index 0..5; these rules are scenario ASSUMPTIONS, not data
  if (isCathedral) return 3;                            // wooden structure -> D
  switch (cls) {
    case 1: return 1;                                   // private houses -> B (masonry, no earthquake-resistant design assumed)
    case 2: return hM > 30 ? 3 : 2;                     // apartment blocks: <=30 m -> C, taller -> D
    case 3: case 4: return hM > 12 ? 3 : 2;             // commercial / public: <=12 m -> C, taller -> D
    case 5: return 2;                                   // industrial -> C
    case 6: return 1;                                   // religious (masonry) -> B
    case 7: return 1;                                   // sheds, garages -> B
    case 8: return 2;                                   // other / construction -> C
    default: return hM <= 7 ? 1 : (hM <= 18 ? 2 : 3);   // untyped "yes": low-rise -> B, mid -> C, tall -> D
  }
}
function damageGrade(I, clsIdx) {                       // mean damage grade 0..5
  const Q = clsIdx >= 3 ? 2.6 : 2.3;                    // ductility: 2.3 default, 2.6 for code-designed RC
  return 2.5 * (1 + Math.tanh((I + 6.25 * VULN_V[clsIdx] - 13.1) / Q));
}
let cityMode = 'damage';                                // 'damage' | 'shaking'

function cityDefaultColor(hMeters) {
  const t = Math.min(hMeters / 45, 1);
  return [Math.round(70 + t * 100), Math.round(97 + t * 95), Math.round(138 + t * 86)];
}

function newCityChunk(ox, oy) {
  return {
    ox, oy, nV: 0, nI: 0, nB: 0,
    pos: new Int16Array(CITY_MAX_V * 3), col: new Uint8Array(CITY_MAX_V * 3), shade: new Uint8Array(CITY_MAX_V),
    idx: new Uint16Array(CITY_MAX_V * 3),
    bStart: new Uint32Array(6000), bCount: new Uint16Array(6000), bBase: new Uint8Array(6000 * 3),
    bCx: new Float32Array(6000), bCy: new Float32Array(6000), bCls: new Uint8Array(6000),
  };
}

function flushCityChunk(ch) {
  if (!ch || ch.nB === 0) return;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(ch.pos.slice(0, ch.nV * 3), 3));
  const colArr = ch.col.slice(0, ch.nV * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3, true));
  geo.setIndex(new THREE.BufferAttribute(ch.idx.slice(0, ch.nI), 1));
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, cityThree.material);
  mesh.scale.set(0.1, 0.1, 0.1);
  mesh.position.set(ch.ox, 0, -ch.oy);
  mesh.frustumCulled = true;
  cityThree.scene.add(mesh);
  cityThree.chunks.push({
    geo, colAttr: geo.attributes.color, ox: ch.ox, oy: ch.oy, nB: ch.nB,
    shade: ch.shade.slice(0, ch.nV), bStart: ch.bStart.slice(0, ch.nB), bCount: ch.bCount.slice(0, ch.nB),
    bBase: ch.bBase.slice(0, ch.nB * 3), bCx: ch.bCx.slice(0, ch.nB), bCy: ch.bCy.slice(0, ch.nB), bCls: ch.bCls.slice(0, ch.nB),
  });
  cityThree.buildingCount += ch.nB;
}

function decodeCityTile(dv, tileMeta, state_) {
  const [ox, oy, off, len, count] = tileMeta;
  let p = off;
  let ch = newCityChunk(ox, oy);
  for (let b = 0; b < count; b++) {
    const n = dv.getUint8(p); const flags = dv.getUint8(p + 1); const hdm = dv.getUint16(p + 2, true); p += 4;
    let rgb;
    if (flags & 1) { rgb = [dv.getUint8(p), dv.getUint8(p + 1), dv.getUint8(p + 2)]; p += 3; }
    const px = new Int16Array(n), py = new Int16Array(n);
    let area2 = 0, cx = 0, cy = 0;
    for (let k = 0; k < n; k++) { px[k] = dv.getInt16(p, true); py[k] = dv.getInt16(p + 2, true); p += 4; cx += px[k]; cy += py[k]; }
    for (let k = 0; k < n; k++) { const k2 = (k + 1) % n; area2 += px[k] * py[k2] - px[k2] * py[k]; }
    const nTri = n - 2;
    const triOff = p; p += nTri * 3;
    const hM = hdm / 10;
    const needV = n * 4 + n;
    if (ch.nV + needV > CITY_MAX_V || ch.nB >= 6000) { flushCityChunk(ch); ch = newCityChunk(ox, oy); }
    const base = rgb || cityDefaultColor(hM);
    const bi = ch.nB;
    ch.bStart[bi] = ch.nV; ch.bCount[bi] = needV;
    ch.bBase[bi * 3] = base[0]; ch.bBase[bi * 3 + 1] = base[1]; ch.bBase[bi * 3 + 2] = base[2];
    ch.bCx[bi] = ox + cx / n / 10; ch.bCy[bi] = oy + cy / n / 10;
    ch.bCls[bi] = cityVulnClass((flags >> 4) & 15, hM, (flags & 2) !== 0);
    const sgn = area2 >= 0 ? 1 : -1;
    // walls: 4 unshared vertices per edge, shaded by facing direction (baked light)
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n;
      const ex = px[k2] - px[k], ey = py[k2] - py[k];
      const el = Math.hypot(ex, ey) || 1;
      const nx = sgn * ey / el, ny = -sgn * ex / el;                 // outward normal in (east, north)
      const sh = Math.round(255 * (0.58 + 0.42 * Math.max(0, nx * CITY_LIGHT[0] + ny * CITY_LIGHT[1])));
      const v0 = ch.nV;
      const xs = [px[k], px[k2], px[k2], px[k]], ys = [0, 0, hdm, hdm], zs = [-py[k], -py[k2], -py[k2], -py[k]];
      for (let q = 0; q < 4; q++) {
        ch.pos[ch.nV * 3] = xs[q]; ch.pos[ch.nV * 3 + 1] = ys[q]; ch.pos[ch.nV * 3 + 2] = zs[q];
        ch.shade[ch.nV] = sh; ch.nV++;
      }
      ch.idx[ch.nI++] = v0; ch.idx[ch.nI++] = v0 + 1; ch.idx[ch.nI++] = v0 + 2;
      ch.idx[ch.nI++] = v0; ch.idx[ch.nI++] = v0 + 2; ch.idx[ch.nI++] = v0 + 3;
    }
    // roof
    const r0 = ch.nV;
    for (let k = 0; k < n; k++) {
      ch.pos[ch.nV * 3] = px[k]; ch.pos[ch.nV * 3 + 1] = hdm; ch.pos[ch.nV * 3 + 2] = -py[k];
      ch.shade[ch.nV] = 255; ch.nV++;
    }
    for (let t = 0; t < nTri * 3; t++) ch.idx[ch.nI++] = r0 + dv.getUint8(triOff + t);
    // colours
    for (let v = ch.bStart[bi]; v < ch.nV; v++) {
      const s = ch.shade[v] / 255;
      ch.col[v * 3] = base[0] * s; ch.col[v * 3 + 1] = base[1] * s; ch.col[v * 3 + 2] = base[2] * s;
    }
    ch.nB++;
    if (flags & 2) {            // Ascension Cathedral: white outline + a vertical beacon so it can be found from afar
      const pts = [];
      for (let k = 0; k < n; k++) pts.push(new THREE.Vector3(ox + px[k] / 10, hM + 0.2, -(oy + py[k] / 10)));
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      cityThree.scene.add(new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: 0xffffff })));
      const cxm = ox + cx / n / 10, czm = -(oy + cy / n / 10);
      const bg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(cxm, hM, czm), new THREE.Vector3(cxm, hM + 350, czm)]);
      cityThree.scene.add(new THREE.Line(bg, new THREE.LineBasicMaterial({ color: 0xffd24a })));
    }
  }
  flushCityChunk(ch);
}

function buildCityProgressively() {
  const bin = atob(ALMATY_CITY_B64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const dv = new DataView(bytes.buffer);
  const tiles = ALMATY_CITY_META.tiles;
  let t = 0;
  function step() {
    if (!cityThree) return;
    const t0 = performance.now();
    while (t < tiles.length && performance.now() - t0 < 14) { decodeCityTile(dv, tiles[t], null); t++; }
    if (t < tiles.length) {
      setCityStatus(`Строю город: ${Math.round(t / tiles.length * 100)}% (${fmtInt(cityThree.buildingCount)} зданий)`);
      setTimeout(step, 0);
    } else {
      cityThree.ready = true;
      setCityStatus('');
      if (citySelectedEvent >= 0) selectCityEvent(citySelectedEvent);
    }
  }
  step();
}

function initCityScene() {
  const canvas = document.getElementById('canvasCity');
  const { w, h } = resizeCanvasToDisplaySize(canvas);
  const dpr = window.devicePixelRatio || 1;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1626);

  const [bx0, by0, bx1, by1] = ALMATY_CITY_META.bounds;
  const cx = (bx0 + bx1) / 2, cz = -(by0 + by1) / 2;
  const extent = Math.max(bx1 - bx0, by1 - by0);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(extent * 8, extent * 8), new THREE.MeshBasicMaterial({ color: 0x0f2038 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(cx, -0.5, cz);
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(42, w / h, 5, extent * 4);
  const renderer = makeRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(Math.min(dpr, 2));
  renderer.setSize(w / dpr, h / dpr, false);

  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const rig = { az: Math.PI * 0.25, el: 0.6, dist: extent * 0.95, tx: cx, tz: cz };
  function updateCamera() {
    const cy = Math.sin(rig.el) * rig.dist, ch = Math.cos(rig.el) * rig.dist;
    camera.position.set(rig.tx + Math.cos(rig.az) * ch, cy, rig.tz + Math.sin(rig.az) * ch);
    camera.near = Math.max(2, rig.dist * 0.01); camera.far = rig.dist * 30 + 20000;
    camera.updateProjectionMatrix();
    camera.lookAt(rig.tx, 0, rig.tz);
  }
  updateCamera();
  cityThree = { renderer, scene, camera, material, rig, updateCamera, canvas, extent, centre: { x: cx, z: cz },
                chunks: [], buildingCount: 0, ready: false };

  (function animate() { requestAnimationFrame(animate); if (state.view === 'city' && !document.hidden) renderer.render(scene, camera); })();   // render only while visible

  const clampDist = d => Math.max(120, Math.min(extent * 1.8, d));
  function pan(dx, dy) {                                    // screen-space drag -> move target over the ground
    const k = rig.dist * 0.0012;
    const fx = -Math.cos(rig.az), fz = -Math.sin(rig.az);   // forward (away from camera) on the ground
    const rx = Math.sin(rig.az), rz = -Math.cos(rig.az);    // right
    rig.tx += -rx * dx * k + fx * dy * k;
    rig.tz += -rz * dx * k + fz * dy * k;
    updateCamera();
  }
  let dragging = false, panning = false, lastX = 0, lastY = 0;
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('mousedown', e => { dragging = true; panning = e.button === 2 || e.shiftKey; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (panning) pan(dx, dy);
    else { rig.az -= dx * 0.006; rig.el = Math.max(0.12, Math.min(1.45, rig.el + dy * 0.005)); updateCamera(); }
    lastX = e.clientX; lastY = e.clientY;
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    rig.dist = clampDist(rig.dist * Math.exp(e.deltaY * 0.0015));
    updateCamera();
  }, { passive: false });

  let pinch0 = 0, pinchD0 = rig.dist, midX = 0, midY = 0;
  const td = (a, b) => Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 1) { dragging = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; }
    else if (e.touches.length === 2) {
      dragging = false; pinch0 = td(e.touches[0], e.touches[1]); pinchD0 = rig.dist;
      midX = (e.touches[0].clientX + e.touches[1].clientX) / 2; midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 1 && dragging) {
      const t0 = e.touches[0];
      rig.az -= (t0.clientX - lastX) * 0.006;
      rig.el = Math.max(0.12, Math.min(1.45, rig.el + (t0.clientY - lastY) * 0.005));
      lastX = t0.clientX; lastY = t0.clientY; updateCamera();
    } else if (e.touches.length === 2) {
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      rig.dist = clampDist(pinchD0 * (pinch0 / td(e.touches[0], e.touches[1])));
      pan(mx - midX, my - midY); midX = mx; midY = my;
    }
  }, { passive: false });
  canvas.addEventListener('touchend', e => { if (e.touches.length === 0) dragging = false; });

  buildCityProgressively();
}

function cityFlyTo(which) {
  if (!cityThree) return;
  const r = cityThree.rig;
  if (which === 'park') { r.tx = 0; r.tz = 0; r.dist = 900; r.el = 0.6; }
  else { r.tx = cityThree.centre.x; r.tz = cityThree.centre.z; r.dist = cityThree.extent * 0.95; r.el = 0.6; }
  cityThree.updateCamera();
}
document.getElementById('cityParkBtn').addEventListener('click', () => cityFlyTo('park'));
document.getElementById('cityAllBtn').addEventListener('click', () => cityFlyTo('all'));

// ---------- recolouring: intensity is computed for EVERY building from its own position ----------
const CITY_LUT = (() => {
  const lut = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const m = riskColor(i / 255).match(/\d+/g).map(Number);
    lut[i * 3] = m[0]; lut[i * 3 + 1] = m[1]; lut[i * 3 + 2] = m[2];
  }
  return lut;
})();

function applyCityIntensity(idx) {
  if (!cityThree || !cityThree.ready) return null;
  const dmg = cityMode === 'damage';
  const A = CITY_ANCHOR, cosA = Math.cos(A.lat * Math.PI / 180);
  const hasMech = EQ.mech[idx] === 1, halfLen = hasMech ? EQ.rlen[idx] / 2 : 0;
  let imin = 99, imax = -1, total = 0, ge2 = 0, ge3 = 0;
  const perN = new Array(6).fill(0), perSum = new Array(6).fill(0);
  for (const c of cityThree.chunks) {
    const col = c.colAttr.array;
    for (let b = 0; b < c.nB; b++) {
      const blat = A.lat + c.bCy[b] / 110574, blon = A.lon + c.bCx[b] / (111320 * cosA);
      const d = hasMech ? pointToSegmentKm(blat, blon, EQ.lat[idx], EQ.lon[idx], EQ.strk[idx], halfLen)
                        : haversineKm(blat, blon, EQ.lat[idx], EQ.lon[idx]);
      const I = intensityAt(d, EQ.mw[idx], EQ.dep[idx], ipeShift);
      if (I < imin) imin = I; if (I > imax) imax = I;
      const ci = c.bCls[b], mu = damageGrade(I, ci);
      total++; perN[ci]++; perSum[ci] += mu;
      if (mu >= 2) ge2++; if (mu >= 3) ge3++;
      const val = dmg ? mu / 2 : I / 10;
      const li = Math.max(0, Math.min(255, Math.round(val * 255))) * 3;
      const r = CITY_LUT[li], g = CITY_LUT[li + 1], bl = CITY_LUT[li + 2];
      const v0 = c.bStart[b], v1 = v0 + c.bCount[b];
      for (let v = v0; v < v1; v++) {
        const s = c.shade[v] / 255;
        col[v * 3] = r * s; col[v * 3 + 1] = g * s; col[v * 3 + 2] = bl * s;
      }
    }
    c.colAttr.needsUpdate = true;
  }
  return { imin, imax, total, ge2, ge3, perN, perSum };
}

function renderCityStats(res) {
  const el = document.getElementById('cityStats');
  if (!res || cityMode !== 'damage') { el.innerHTML = ''; return; }
  const rows = res.perN.map((n, k) => n ? `<tr><td>${VULN_LETTERS[k]}</td><td>${fmtInt(n)}</td><td>${(res.perSum[k] / n).toFixed(2)}</td></tr>` : '').join('');
  el.innerHTML = `
    <table class="city-stat-table"><thead><tr><th>Класс</th><th>Зданий</th><th>Ср. степень</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function setCityLegend() {
  const grad = `linear-gradient(90deg, ${CAT_COLORS.join(',')})`;
  document.getElementById('legendCity').innerHTML = cityMode === 'damage'
    ? `<div class="legend-row">Условная степень повреждения</div>
       <div style="display:flex;align-items:center;gap:6px;"><span style="font-size:10px;color:var(--text-dim)">0</span>
       <span style="width:110px;height:8px;border-radius:3px;background:${grad}"></span>
       <span style="font-size:10px;color:var(--text-dim)">2+</span></div>
       <div style="font-size:10px;color:var(--text-dim)">1 слабая · 2 и выше — умеренная и больше</div>`
    : `<div class="legend-row">Интенсивность при выборе события</div>
       <div style="display:flex;align-items:center;gap:6px;"><span style="font-size:10px;color:var(--text-dim)">слабее</span>
       <span style="width:90px;height:8px;border-radius:3px;background:${grad}"></span>
       <span style="font-size:10px;color:var(--text-dim)">сильнее</span></div>`;
}

function renderCityAssumptions() {
  const el = document.getElementById('cityAssumptions');
  el.innerHTML = `<summary>Как считается условная повреждаемость</summary>
    <p>Метод: макросейсмическая модель Лагомарсино–Джовинацци (2006), классы уязвимости A–F шкалы EMS-98:<br>
    <code>μ = 2,5·[1 + tanh((I + 6,25·V − 13,1)/Q)]</code> — средняя степень повреждения 0–5. I — наша расчётная интенсивность в точке здания.</p>
    <table class="city-stat-table"><thead><tr><th>Класс</th><th>V</th><th>Q</th><th>Кому присвоен (мои допущения)</th></tr></thead><tbody>
      <tr><td>A</td><td>${VULN_V[0]}</td><td>2,3</td><td>никому: данных о возрасте и материале нет</td></tr>
      <tr><td>B</td><td>${VULN_V[1]}</td><td>2,3</td><td>частные дома; здания без типа до 7 м; культовые; сараи и гаражи</td></tr>
      <tr><td>C</td><td>${VULN_V[2]}</td><td>2,3</td><td>многоэтажки до 30 м; коммерческие и общественные до 12 м; промышленные; здания без типа 7–18 м</td></tr>
      <tr><td>D</td><td>${VULN_V[3]}</td><td>2,6</td><td>жилые выше 30 м; коммерческие и общественные выше 12 м; здания без типа выше 18 м; деревянный собор</td></tr>
      <tr><td>E, F</td><td>${VULN_V[4]}, ${VULN_V[5]}</td><td>2,6</td><td>никому</td></tr>
    </tbody></table>
    <p><b>Это не прогноз ущерба, а сценарий «если принять такие допущения».</b> В OSM материал указан у 0,06% зданий, год постройки — у 0,03%; 94% высот угаданы по типу здания, поэтому класс во многом повторяет тип. Грунт, возраст, состояние и реальные нормы проектирования не учтены. Значения V взяты из публикации по памяти и не перепроверены по таблице; формула сверена. Интенсивность у нас — модельная, а метод рассчитан на шкалу EMS-98.</p>`;
}

function selectCityEvent(idx) {
  citySelectedEvent = idx;
  const ev = getCityEvents().find(e => e.i === idx);
  const nc = countryOf(idx);
  const caption = document.getElementById('cityEventCaption');
  const res = applyCityIntensity(idx);
  renderCityStats(res);
  let tail = '';
  if (res) {
    tail = cityMode === 'damage'
      ? ` · условно: степень ≥2 у ${(res.ge2 / res.total * 100).toFixed(1)}% зданий, ≥3 у ${(res.ge3 / res.total * 100).toFixed(1)}%`
      : ` · по городу от ${res.imin.toFixed(1)} до ${res.imax.toFixed(1)}`;
  }
  const sh = ipeShift ? ` · цвета: сценарий +${ipeShift}σ` : '';
  caption.innerHTML = `<b>M${EQ.mw[idx].toFixed(2)}</b> · ${EQ.t[idx]} · ${nc} — расчётная интенсивность в центре Алматы ≈ <b>${ev.I.toFixed(1)}</b> ± ${ev.s.toFixed(1)} (${fmtInt(ev.d)} км)${tail}${sh}${EQ.dep[idx] > 70 ? ' · ⚠ глубокое событие, модель не рассчитана' : ''}`;
  caption.style.display = 'block';
  renderCityEventList();
}

function setCityMode(m) {
  cityMode = m;
  document.getElementById('cityModeDamage').classList.toggle('active', m === 'damage');
  document.getElementById('cityModeShaking').classList.toggle('active', m === 'shaking');
  setCityLegend();
  if (citySelectedEvent >= 0) selectCityEvent(citySelectedEvent); else renderCityStats(null);
}
document.getElementById('cityModeDamage').addEventListener('click', () => setCityMode('damage'));
document.getElementById('cityModeShaking').addEventListener('click', () => setCityMode('shaking'));
renderCityAssumptions();

function resetCityView() {
  citySelectedEvent = -1;
  if (cityThree) {
    for (const c of cityThree.chunks) {
      const col = c.colAttr.array;
      for (let b = 0; b < c.nB; b++) {
        const v0 = c.bStart[b], v1 = v0 + c.bCount[b];
        const r = c.bBase[b * 3], g = c.bBase[b * 3 + 1], bl = c.bBase[b * 3 + 2];
        for (let v = v0; v < v1; v++) {
          const s = c.shade[v] / 255;
          col[v * 3] = r * s; col[v * 3 + 1] = g * s; col[v * 3 + 2] = bl * s;
        }
      }
      c.colAttr.needsUpdate = true;
    }
  }
  document.getElementById('cityEventCaption').style.display = 'none';
  document.getElementById('cityStats').innerHTML = '';
  renderCityEventList();
}
document.getElementById('cityResetBtn').addEventListener('click', resetCityView);
function setIpeShift(n) {
  ipeShift = n;
  document.querySelectorAll('[data-shift]').forEach(b => b.classList.toggle('active', parseInt(b.dataset.shift, 10) === n));
  if (citySelectedEvent >= 0) selectCityEvent(citySelectedEvent);
  if (kz3Selected >= 0) selectKz3Event(kz3Selected);
  if (state.view === 'map2d') drawMap2D();
}
document.querySelectorAll('[data-shift]').forEach(b => b.addEventListener('click', () => setIpeShift(parseInt(b.dataset.shift, 10))));


// ===========================================================
// KAZAKHSTAN BUILDING GRID (OSM, ~2.85 M buildings aggregated into ~1 km cells)
// ===========================================================
let kz = null;                 // typed arrays, built lazily from KZ_GRID
let kzEvent = null;            // cache for the selected event: { idx, I, mu, colors, e5, e6, e7, d1 }
let kzDensityColors = null;

function initKz() {
  if (kz) return true;
  if (typeof KZ_GRID === 'undefined') return false;
  const cols = KZ_GRID.cols, src = KZ_GRID.cells, nc = src.length / cols;
  kz = { nc, dlat: KZ_GRID.dlat, dlon: KZ_GRID.dlon, lat: new Float32Array(nc), lon: new Float32Array(nc),
         n: new Int32Array(nc), cls: new Int32Array(nc * 6), total: KZ_GRID.total };
  for (let c = 0; c < nc; c++) {
    const o = c * cols;
    kz.lat[c] = (src[o] + 0.5) * kz.dlat; kz.lon[c] = (src[o + 1] + 0.5) * kz.dlon;
    kz.n[c] = src[o + 2];
    for (let k = 0; k < 6; k++) kz.cls[c * 6 + k] = src[o + 4 + k];
  }
  return true;
}

function kzRamp(t, alpha) {          // riskColor() string -> rgba
  const m = riskColor(Math.max(0, Math.min(1, t))).match(/\d+/g);
  return `rgba(${m[0]},${m[1]},${m[2]},${alpha})`;
}

function kzDensityPalette() {
  if (kzDensityColors) return kzDensityColors;
  kzDensityColors = new Array(kz.nc);
  const lmax = Math.log10(3000);
  for (let c = 0; c < kz.nc; c++) {
    const t = Math.min(1, Math.log10(kz.n[c] + 1) / lmax);
    kzDensityColors[c] = `rgba(${Math.round(70 + t * 150)},${Math.round(110 + t * 120)},${Math.round(170 + t * 70)},${(0.18 + 0.65 * t).toFixed(2)})`;
  }
  return kzDensityColors;
}

function computeKzEvent(idx) {
  if (!initKz()) return null;
  if (kzEvent && kzEvent.idx === idx && kzEvent.shift === ipeShift) return kzEvent;
  const hasMech = EQ.mech[idx] === 1, halfLen = hasMech ? EQ.rlen[idx] / 2 : 0;
  const I = new Float32Array(kz.nc), colors = new Array(kz.nc), meanArr = new Float32Array(kz.nc);
  let e5 = 0, e6 = 0, e7 = 0, d1 = 0, d1s = 0;
  for (let c = 0; c < kz.nc; c++) {
    const d = hasMech ? pointToSegmentKm(kz.lat[c], kz.lon[c], EQ.lat[idx], EQ.lon[idx], EQ.strk[idx], halfLen)
                      : haversineKm(kz.lat[c], kz.lon[c], EQ.lat[idx], EQ.lon[idx]);
    const ic = intensityAt(d, EQ.mw[idx], EQ.dep[idx], 0);                 // central estimate: counts
    const is = ipeShift ? intensityAt(d, EQ.mw[idx], EQ.dep[idx], ipeShift) : ic;   // sensitivity: colours
    I[c] = ic;
    const n = kz.n[c];
    if (ic >= 5) e5 += n; if (ic >= 6) e6 += n; if (ic >= 7) e7 += n;
    let sum = 0;
    for (let k = 0; k < 6; k++) {
      const cnt = kz.cls[c * 6 + k];
      if (!cnt) continue;
      if (damageGrade(ic, k) >= 1) d1 += cnt;
      const mus = damageGrade(is, k);
      sum += cnt * mus;
      if (mus >= 1) d1s += cnt;
    }
    const mean = n ? sum / n : 0;
    meanArr[c] = mean;
    colors[c] = mean < 0.1 ? null : kzRamp(mean / 2, Math.min(0.9, 0.3 + mean * 0.8).toFixed(2));
  }
  kzEvent = { idx, shift: ipeShift, I, colors, mean: meanArr, e5, e6, e7, d1, d1s };
  return kzEvent;
}

function drawKzLayer() {
  if (!state.kzLayer || !initKz()) return;
  const ev = selectedIdx >= 0 ? computeKzEvent(selectedIdx) : null;
  const pal = ev ? ev.colors : kzDensityPalette();
  const w = canvas2d.width, h = canvas2d.height;
  const cw = Math.max(1.2, kz.dlon / 360 * map2d.W0 * map2d.scale), ch = Math.max(1.2, kz.dlat / 180 * map2d.H0 * map2d.scale);
  let last = null;
  for (let c = 0; c < kz.nc; c++) {
    const col = pal[c];
    if (!col) continue;
    const [x, y] = proj2D(kz.lat[c] + kz.dlat / 2, kz.lon[c] - kz.dlon / 2);
    if (x < -cw || y < -ch || x > w || y > h) continue;
    if (col !== last) { ctx2d.fillStyle = col; last = col; }
    ctx2d.fillRect(x, y, cw, ch);
  }
}

function kzDrawerHtml(idx) {
  const ev = computeKzEvent(idx);
  if (!ev) return '';
  if (ev.e5 === 0) return `<div class="kz-box"><b>Здания Казахстана:</b> по расчётной оценке интенсивность нигде не достигает 5 — страна не затронута заметно.</div>`;
  return `<div class="kz-box"><b>Здания Казахстана (сетка OSM, ${fmtInt(kz.total)} зданий)</b><br>
    в зоне I≥5: ${fmtInt(ev.e5)} · I≥6: ${fmtInt(ev.e6)} · I≥7: ${fmtInt(ev.e7)}<br>
    условная средняя степень повреждения ≥1: ${fmtInt(ev.d1)} зданий (по расчётной оценке)
    <div class="kz-note">Это экспозиция и сценарий уязвимости, а не число пострадавших. Слой на карте: «Слой: здания Казахстана».</div></div>`;
}

function focusKzEvent(i) {
  document.querySelector('.viewtab[data-view="map2d"]').click();
  const cb = document.getElementById('kzLayerToggle');
  if (!cb.checked) { cb.checked = true; state.kzLayer = true; }
  document.getElementById('legendKz').style.display = 'block';
  fitMap2D();
  map2d.scale = 9; map2d.panX = 0; map2d.panY = 0;
  const [x, y] = proj2D(EQ.lat[i], EQ.lon[i]);          // put the event left of centre: the detail drawer covers the right side
  map2d.panX += canvas2d.width * 0.36 - x; map2d.panY += canvas2d.height * 0.5 - y;
  openDetail(i);
}

function renderKzTopList() {
  const ol = document.getElementById('kzTopList');
  if (!ol) return;
  if (typeof KZ_TOP === 'undefined') { ol.innerHTML = '<li><span></span><span class="rank-name">Файл kz_grid.js не найден рядом с index.html</span><span></span></li>'; return; }
  const max = KZ_TOP[0].e5;
  ol.innerHTML = KZ_TOP.slice(0, 25).map((r, k) => {
    const i = r.i, nc = countryOf(i);
    return `<li class="kz-row" data-i="${i}" style="cursor:pointer">
      <span class="rank-num">${k + 1}</span>
      <span class="rank-bar-wrap"><span class="rank-name">M${EQ.mw[i].toFixed(2)} · ${EQ.t[i]} · ${nc}</span>
        <span class="rank-bar-track"><span class="rank-bar-fill" style="width:${(r.e5 / max * 100).toFixed(0)}%"></span></span></span>
      <span class="rank-meta">I≥5: ${fmtInt(r.e5)}</span></li>`;
  }).join('');
  ol.querySelectorAll('.kz-row').forEach(li => li.addEventListener('click', () => focusKzEvent(parseInt(li.dataset.i, 10))));
}


// ===========================================================
// KAZAKHSTAN 3D (one column per ~1 km cell: height ~ number of buildings, colour ~ conditional damage)
// ===========================================================
let kz3 = null;
let kz3Mode = 'damage';          // 'damage' | 'density'
let kz3Selected = -1;
const KZ3_LAT0 = 48.0, KZ3_LON0 = 67.0;
function kz3XY(lat, lon) { return [(lon - KZ3_LON0) * 111.32 * Math.cos(lat * Math.PI / 180), -(lat - KZ3_LAT0) * 110.57]; }
const KZ3_CITIES = { almaty: [43.238, 76.945, 'Алматы'], astana: [51.17, 71.43, 'Астана'], shymkent: [42.32, 69.59, 'Шымкент'], aktobe: [50.28, 57.21, 'Актобе'] };

function kz3Lut() {
  const lut = [];
  for (let i = 0; i < 256; i++) { const m = riskColor(i / 255).match(/\d+/g).map(Number); lut.push(new THREE.Color(m[0] / 255, m[1] / 255, m[2] / 255)); }
  return lut;
}

function initKz3() {
  if (kz3) return;
  const canvas = document.getElementById('canvasKz3d');
  const { w, h } = resizeCanvasToDisplaySize(canvas);
  const dpr = window.devicePixelRatio || 1;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1626);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 6000), new THREE.MeshBasicMaterial({ color: 0x0f2038 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.2; scene.add(ground);

  // country outlines (same topojson as the 2D map), projected with the same sinusoidal mapping.
  // Optional: the scene works without them and they are added whenever the contours arrive.
  function addOutlines() {
    const segs = [];
    for (const ring of landRings2D) {
      let inb = false;
      for (const [lo, la] of ring) if (la > 37 && la < 58 && lo > 42 && lo < 92) { inb = true; break; }
      if (!inb) continue;
      for (let i = 0; i < ring.length - 1; i++) {
        if (Math.abs(ring[i][1]) > 89 || Math.abs(ring[i + 1][1]) > 89) continue;
        const [x1, z1] = kz3XY(ring[i][1], ring[i][0]), [x2, z2] = kz3XY(ring[i + 1][1], ring[i + 1][0]);
        segs.push(x1, 0.05, z1, x2, 0.05, z2);
      }
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs), 3));
    scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x3d5f8c })));
    if (kz3 && kz3.renderer) kz3.renderer.render(scene, kz3.camera);
  }
  if (landReady) addOutlines(); else landReadyCallbacks.push(addOutlines);

  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), kz.nc);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const px = new Float32Array(kz.nc), pz = new Float32Array(kz.nc), hh = new Float32Array(kz.nc);
  for (let c = 0; c < kz.nc; c++) {
    const [x, z] = kz3XY(kz.lat[c], kz.lon[c]); px[c] = x; pz[c] = z;
    hh[c] = 0.25 * Math.pow(kz.n[c], 0.6);                 // km, exaggerated on purpose
  }

  const camera = new THREE.PerspectiveCamera(42, w / h, 1, 20000);
  const renderer = makeRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(Math.min(dpr, 2)); renderer.setSize(w / dpr, h / dpr, false);
  const rig = { az: Math.PI * 0.5, el: 0.6, dist: 4700, tx: 0, tz: 0 };
  kz3 = { renderer, scene, camera, mesh, rig, canvas, px, pz, hh, lut: kz3Lut(), factor: -1, base: new Array(kz.nc) };

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
  kz3.layout = function () {                               // columns grow in width/height when zoomed out, so they stay visible
    const f = Math.max(0.03, rig.dist / 2500);
    if (kz3.factor > 0 && Math.abs(f / kz3.factor - 1) < 0.08) return;
    kz3.factor = f;
    const wcol = Math.max(1.0, f * 5), hf = Math.min(4, f * 2.5);
    for (let c = 0; c < kz.nc; c++) {
      const hgt = Math.max(0.15, hh[c] * hf);
      pos.set(px[c], hgt / 2, pz[c]); sc.set(wcol, hgt, wcol);
      m4.compose(pos, q, sc); mesh.setMatrixAt(c, m4);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  function updateCamera() {
    const cy = Math.sin(rig.el) * rig.dist, ch = Math.cos(rig.el) * rig.dist;
    camera.position.set(rig.tx + Math.cos(rig.az) * ch, cy, rig.tz + Math.sin(rig.az) * ch);
    camera.near = Math.max(0.3, rig.dist * 0.01); camera.far = rig.dist * 30 + 2000;
    camera.updateProjectionMatrix(); camera.lookAt(rig.tx, 0, rig.tz);
    kz3.layout();
  }
  kz3.updateCamera = updateCamera;
  updateCamera();
  kz3Recolor();
  (function animate() { requestAnimationFrame(animate); if (state.view === 'kz3d' && !document.hidden) renderer.render(scene, camera); })();   // render only while visible

  const clampDist = d => Math.max(15, Math.min(7500, d));
  function pan(dx, dy) {
    const k = rig.dist * 0.0012, fx = -Math.cos(rig.az), fz = -Math.sin(rig.az), rx = Math.sin(rig.az), rz = -Math.cos(rig.az);
    rig.tx += -rx * dx * k + fx * dy * k; rig.tz += -rz * dx * k + fz * dy * k; updateCamera();
  }
  let dragging = false, panning = false, lastX = 0, lastY = 0;
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('mousedown', e => { dragging = true; panning = e.button === 2 || e.shiftKey; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', e => {
    if (!dragging || state.view !== 'kz3d') return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (panning) pan(dx, dy); else { rig.az -= dx * 0.006; rig.el = Math.max(0.12, Math.min(1.45, rig.el + dy * 0.005)); updateCamera(); }
    lastX = e.clientX; lastY = e.clientY;
  });
  canvas.addEventListener('wheel', e => { e.preventDefault(); rig.dist = clampDist(rig.dist * Math.exp(e.deltaY * 0.0015)); updateCamera(); }, { passive: false });
  let p0 = 0, pd0 = rig.dist, mx0 = 0, my0 = 0;
  const td = (a, b) => Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length === 1) { dragging = true; lastX = e.touches[0].clientX; lastY = e.touches[0].clientY; }
    else if (e.touches.length === 2) { dragging = false; p0 = td(e.touches[0], e.touches[1]); pd0 = rig.dist; mx0 = (e.touches[0].clientX + e.touches[1].clientX) / 2; my0 = (e.touches[0].clientY + e.touches[1].clientY) / 2; }
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 1 && dragging) {
      const t = e.touches[0]; rig.az -= (t.clientX - lastX) * 0.006; rig.el = Math.max(0.12, Math.min(1.45, rig.el + (t.clientY - lastY) * 0.005));
      lastX = t.clientX; lastY = t.clientY; updateCamera();
    } else if (e.touches.length === 2) {
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      rig.dist = clampDist(pd0 * (p0 / td(e.touches[0], e.touches[1]))); pan(mx - mx0, my - my0); mx0 = mx; my0 = my;
    }
  }, { passive: false });
  canvas.addEventListener('touchend', e => { if (e.touches.length === 0) dragging = false; });
}

function kz3Recolor() {
  if (!kz3) return;
  const ev = (kz3Mode === 'damage' && kz3Selected >= 0) ? computeKzEvent(kz3Selected) : null;
  const dim = new THREE.Color(0x2a405e), col = new THREE.Color();
  const lmax = Math.log10(3000);
  for (let c = 0; c < kz.nc; c++) {
    if (ev) {
      const m = ev.mean[c];
      if (m < 0.1) col.copy(dim); else col.copy(kz3.lut[Math.max(0, Math.min(255, Math.round(m / 2 * 255)))]);
    } else {
      const t = Math.min(1, Math.log10(kz.n[c] + 1) / lmax);
      col.setRGB(0.28 + 0.55 * t, 0.42 + 0.45 * t, 0.62 + 0.33 * t);
    }
    kz3.mesh.setColorAt(c, col);
  }
  kz3.mesh.instanceColor.needsUpdate = true;
}

function renderKz3EventList() {
  const ol = document.getElementById('kz3EventList');
  if (typeof KZ_TOP === 'undefined') { ol.innerHTML = ''; return; }
  const max = KZ_TOP[0].e5;
  ol.innerHTML = KZ_TOP.map((r, k) => {
    const i = r.i, nc = countryOf(i);
    return `<li class="city-event-row${kz3Selected === i ? ' selected' : ''}" data-idx="${i}">
      <span class="rank-num">${k + 1}</span>
      <span class="rank-bar-wrap"><span class="rank-name"><span class="city-intensity-dot" style="background:${CAT_COLORS[EQ.cat[i]]}"></span>M${EQ.mw[i].toFixed(2)} · ${EQ.t[i]} · ${nc}</span>
        <span class="rank-bar-track"><span class="rank-bar-fill" style="width:${(r.e5 / max * 100).toFixed(0)}%"></span></span></span>
      <span class="rank-meta">I≥5: ${fmtInt(r.e5)}</span></li>`;
  }).join('');
  ol.querySelectorAll('.city-event-row').forEach(li => li.addEventListener('click', () => selectKz3Event(parseInt(li.dataset.idx, 10))));
}

function setKz3Legend() {
  const grad = `linear-gradient(90deg, ${CAT_COLORS.join(',')})`;
  document.getElementById('legendKz3').innerHTML = kz3Mode === 'damage'
    ? `<div class="legend-row">Условная степень повреждения</div>
       <div style="display:flex;align-items:center;gap:6px;"><span style="font-size:10px;color:var(--text-dim)">0</span><span style="width:110px;height:8px;border-radius:3px;background:${grad}"></span><span style="font-size:10px;color:var(--text-dim)">2+</span></div>
       <div style="font-size:10px;color:var(--text-dim);max-width:230px;line-height:1.4">Высота столбика — число зданий в клетке (с сильным преувеличением). Тёмные — клетки с повреждением <0,1.</div>`
    : `<div class="legend-row">Плотность застройки</div>
       <div style="font-size:10px;color:var(--text-dim);max-width:230px;line-height:1.4">Высота и яркость столбика — число зданий в клетке ~1×1 км.</div>`;
}

function selectKz3Event(i) {
  kz3Selected = i;
  const cap = document.getElementById('kz3Caption');
  if (initKz()) {
    const ev = computeKzEvent(i), nc = countryOf(i);
    cap.innerHTML = `<b>M${EQ.mw[i].toFixed(2)}</b> · ${EQ.t[i]} · ${nc} · глубина ${EQ.dep[i]} км — зданий в зоне I≥5: <b>${fmtInt(ev.e5)}</b>, I≥6: ${fmtInt(ev.e6)}, I≥7: ${fmtInt(ev.e7)}; условная степень ≥1: ${fmtInt(ipeShift ? ev.d1s : ev.d1)}${ipeShift ? ' (сценарий +' + ipeShift + 'σ)' : ''}${EQ.dep[i] > 70 ? ' · ⚠ глубокое событие, модель не рассчитана' : ''}`;
    cap.style.display = 'block';
  }
  kz3Recolor(); renderKz3EventList();
}

function setKz3Mode(m) {
  kz3Mode = m;
  document.getElementById('kz3ModeDamage').classList.toggle('active', m === 'damage');
  document.getElementById('kz3ModeDensity').classList.toggle('active', m === 'density');
  setKz3Legend(); kz3Recolor();
}

function kz3Fly(name) {
  if (!kz3) return;
  const r = kz3.rig;
  if (name === 'all') { r.tx = 0; r.tz = 0; r.dist = 4700; r.el = 0.6; }
  else { const c = KZ3_CITIES[name]; const [x, z] = kz3XY(c[0], c[1]); r.tx = x; r.tz = z; r.dist = 90; r.el = 0.7; }
  kz3.updateCamera();
}

(function setupKz3UI() {
  document.getElementById('kz3ModeDamage').addEventListener('click', () => setKz3Mode('damage'));
  document.getElementById('kz3ModeDensity').addEventListener('click', () => setKz3Mode('density'));
  document.getElementById('kz3Reset').addEventListener('click', () => { kz3Selected = -1; document.getElementById('kz3Caption').style.display = 'none'; kz3Recolor(); renderKz3EventList(); });
  document.querySelectorAll('[data-kzfly]').forEach(b => b.addEventListener('click', () => kz3Fly(b.dataset.kzfly)));
  setKz3Legend();
})();

// ===========================================================
// RISK VIEW
// ===========================================================
const canvasRisk = document.getElementById('canvasRisk');
const ctxRisk = canvasRisk.getContext('2d');
let riskProj = { W0: 0, H0: 0, offX: 0, offY: 0 };

function fitRisk() {
  const { w, h } = resizeCanvasToDisplaySize(canvasRisk);
  const W0 = Math.min(w, h * 2), H0 = W0 / 2;
  riskProj = { W0, H0, offX: (w - W0) / 2, offY: (h - H0) / 2 };
}
function projRisk(lat, lon) {
  return [riskProj.offX + (lon + 180) / 360 * riskProj.W0, riskProj.offY + (90 - lat) / 180 * riskProj.H0];
}
let gridMin = Infinity, gridMax = -Infinity;
GRID.forEach(g => { if (g.e < gridMin) gridMin = g.e; if (g.e > gridMax) gridMax = g.e; });

function drawRisk() {
  const { w, h } = { w: canvasRisk.width, h: canvasRisk.height };
  ctxRisk.clearRect(0, 0, w, h);
  ctxRisk.fillStyle = '#0A1626';
  ctxRisk.fillRect(0, 0, w, h);
  if (landReady) {
    ctxRisk.fillStyle = '#152943';
    ctxRisk.strokeStyle = '#26405F';
    ctxRisk.beginPath();
    for (const shift of [-360, 0, 360]) {                 // parts that run past ±180° appear on the other edge
      for (const ring of landRings2D) {
        for (let i = 0; i < ring.length; i++) {
          const [lon, lat] = ring[i];
          const [x, y] = projRisk(lat, lon + shift);
          if (i === 0) ctxRisk.moveTo(x, y); else ctxRisk.lineTo(x, y);
        }
        ctxRisk.closePath();
      }
    }
    ctxRisk.fill('evenodd');
    ctxRisk.stroke();
  }
  const pxPerLon = riskProj.W0 / 360 * 5, pxPerLat = riskProj.H0 / 180 * 5;
  for (const cell of GRID) {
    const [x, y] = projRisk(cell.lat + 2.5, cell.lon - 2.5);
    const t = (cell.e - gridMin) / (gridMax - gridMin || 1);
    ctxRisk.fillStyle = riskColor(t);
    ctxRisk.globalAlpha = 0.55 + t * 0.35;
    ctxRisk.fillRect(x, y, pxPerLon, pxPerLat);
  }
  ctxRisk.globalAlpha = 1;
}

function renderRiskRankList() {
  renderKzTopList();
  const list = document.getElementById('riskRankList');
  const maxRisk = COUNTRY_STATS[0].risk;
  list.innerHTML = COUNTRY_STATS.slice(0, 25).map((c, i) => `
    <li>
      <span class="rank-num">${i + 1}</span>
      <span class="rank-bar-wrap">
        <span class="rank-name">${ruCountry(c.country)}</span>
        <span class="rank-bar-track"><span class="rank-bar-fill" style="width:${(c.risk / maxRisk * 100).toFixed(0)}%"></span></span>
      </span>
      <span class="rank-meta">${fmtInt(c.count)} событий · M${c.maxmag}</span>
    </li>`).join('');
}

// ===========================================================
// DETAIL DRAWER
// ===========================================================
const drawer = document.getElementById('detailDrawer');
const drawerBackdrop = document.getElementById('drawerBackdrop');
const drawerContent = document.getElementById('drawerContent');

function openDetail(i) {
  selectedIdx = i;
  const cat = EQ.cat[i];
  const nc = EQ.nc[i] >= 0 ? ruCountry(META.countries[EQ.nc[i]]) : 'океан / удалённый регион';
  const dbucket = DEPTHB[i] === 0 ? 'shallow' : DEPTHB[i] === 1 ? 'mid' : 'deep';
  const hasMech = EQ.mech[i] === 1;

  // compute affected cities client-side: from the rupture trace if the
  // mechanism is known (mirrors the server-side pipeline), else from the epicentre
  const rf = EQ.rf[i], rs = EQ.rs[i];
  const lat0 = EQ.lat[i], lon0 = EQ.lon[i];
  const hits = [];
  const cn = CITY.n.length;
  const halfLen = hasMech ? EQ.rlen[i] / 2 : 0;
  const boxDeg = hasMech ? (halfLen + rf) / 110 : rf / 110;
  for (let c = 0; c < cn; c++) {
    if (Math.abs(CITY.lat[c] - lat0) > boxDeg + 2) continue;
    const d = hasMech
      ? pointToSegmentKm(CITY.lat[c], CITY.lon[c], lat0, lon0, EQ.strk[i], halfLen)
      : haversineKm(lat0, lon0, CITY.lat[c], CITY.lon[c]);
    if (d <= rf) hits.push({ c, d });
  }
  hits.sort((a, b) => CITY.p[b.c] - CITY.p[a.c]);
  const top = hits.slice(0, 20);

  let citiesHtml;
  if (top.length === 0) {
    citiesHtml = `<p class="empty-note">Крупных городов из справочника в расчётной зоне ощутимых толчков не найдено.</p>`;
  } else {
    citiesHtml = '<ul class="city-list">' + top.map(h => {
      const impact = h.d <= rs ? 'strong' : 'felt';
      const color = impact === 'strong' ? '#D6293D' : '#4FD1C5';
      return `<li>
        <span class="city-impact-dot" style="background:${color}"></span>
        <span><span class="city-name">${CITY.n[h.c]}</span><br><span class="city-country">${ruCountry(CITY.c[h.c])}</span></span>
        <span class="city-pop">${fmtPop(CITY.p[h.c])}</span>
        <span class="city-dist">${fmtInt(h.d)} км</span>
      </li>`;
    }).join('') + '</ul>';
  }

  const modelHtml = hasMech
    ? `<div class="model-line">📐 Зона рассчитана как <b>эллипс вдоль разрыва</b> (${STYLE_LABELS[META.styles[EQ.sty[i]]] || 'механизм неизвестен'}, длина ≈${fmtInt(EQ.rlen[i])} км, по strike ${EQ.strk[i].toFixed(0)}°)</div>`
    : `<div class="model-line">⚪ Зона рассчитана как <b>круг вокруг эпицентра</b> (механизм очага неизвестен — только Mw и глубина)</div>`;

  const grade = g => `<span class="v grade-${g || 'C'}">${g || '?'}</span>`;
  const qualityHtml = `
    <div class="qbadges">
      <div class="qbadge"><span class="k">Локация</span>${grade(EQ.qloc[i])}</div>
      <div class="qbadge"><span class="k">Глубина</span>${grade(EQ.qdep[i])}</div>
      <div class="qbadge"><span class="k">Магнитуда</span>${grade(EQ.qmag[i])}</div>
      <div class="qbadge"><span class="k">Погрешность глубины</span><span class="v" style="width:auto;padding:0 6px;background:none;color:var(--text-hi);font-weight:600">± ${EQ.uncd[i]} км</span></div>
    </div>`;

  const tsunamiHtml = EQ.tsu[i] === 1 ? `
    <div class="tsu-banner">
      🌊 <b>Вызвало цунами</b> (по историческим данным)
      ${(EQ.tsud[i] || EQ.tsuh[i] || EQ.tsua[i]) ? '<div class="tsu-sub">Последствия события в целом (землетрясение и цунами вместе):</div>' : ''}
      ${EQ.tsud[i] ? 'Погибло: ' + (TSU_DEATHS_RU[EQ.tsud[i]] || EQ.tsud[i]) : ''}
      ${EQ.tsuh[i] ? '<br>Разрушено домов: ' + (TSU_HOUSES_RU[EQ.tsuh[i]] || EQ.tsuh[i]) : ''}
      ${EQ.tsua[i] ? '<br>Ущерб: ' + (TSU_DAMAGE_RU[EQ.tsua[i]] || EQ.tsua[i]) : ''}
      ${EQ.tsui[i] != null ? '<br>Интенсивность цунами (Соловьёв-Имамура): ' + EQ.tsui[i] : ''}
      <div class="tsu-source">Источник: NOAA/NGDC Global Historical Tsunami Database, сопоставлено автоматически по дате и координатам, записи афтершоков перенесены на главный толчок</div>
    </div>` : '';

  const tsuChip = EQ.tsu[i] === 1 ? '<span class="eq-chip eq-chip-tsu">🌊 Цунами</span>' : '';
  const deepChip = EQ.dep[i] > 70 ? '<span class="eq-chip eq-chip-warn" title="Модель интенсивности не рассчитана на глубокие события — зона, скорее всего, занижена">⚠ Глубокое — зона занижена</span>' : '';
  const mechChip = hasMech ? `<span class="eq-chip">Разрыв ≈${fmtInt(EQ.rlen[i])} км · ${STYLE_LABELS[META.styles[EQ.sty[i]]] || 'тип неизвестен'}</span>` : '<span class="eq-chip eq-chip-dim">Механизм неизвестен</span>';
  const plain = EQ.tac[i] > 0
    ? `По модели толчки ощущались до <b>${fmtInt(rf)} км</b> ${hasMech ? 'от линии разрыва' : 'от эпицентра'}${rs > 0 ? `, сильные (I ≥ 7) — до <b>${fmtInt(rs)} км</b>` : ''}. В этой зоне <b>${fmtInt(EQ.tac[i])}</b> ${plural(EQ.tac[i], 'город', 'города', 'городов')} с населением около <b>${fmtPop(EQ.tap[i])}</b> чел.`
    : `По модели толчки ощущались до <b>${fmtInt(rf)} км</b>, но крупных городов в этой зоне нет${EQ.nc[i] < 0 ? ' — очаг в океане или удалённом районе' : ''}.`;

  drawerContent.innerHTML = `
    <div class="eq-hero" style="--c:${CAT_COLORS[cat]}">
      <div class="eq-mag"><span class="eq-mag-v">${EQ.mw[i].toFixed(1)}</span><span class="eq-mag-k">Mw</span></div>
      <div class="eq-hero-text">
        <span class="eq-badge">${CAT_SHORT[cat]}</span>
        <h3 class="eq-title">${nc}</h3>
        <p class="eq-date">${fmtDateRu(EQ.t[i])} · ${DEPTH_LABEL[dbucket]}, ${EQ.dep[i]} км</p>
      </div>
    </div>
    <div class="eq-chips">${tsuChip}${deepChip}${mechChip}</div>
    <div class="eq-actions">
      <button type="button" class="eq-act" data-act="zoom">◎ Показать на карте</button>
      <button type="button" class="eq-act" data-act="link">🔗 Скопировать ссылку</button>
    </div>
    <div class="dtabs" role="tablist">
      <button type="button" class="dtab-btn active" data-dtab="summary" role="tab">Сводка</button>
      <button type="button" class="dtab-btn" data-dtab="cities" role="tab">Города <span class="dtab-count">${fmtInt(EQ.tac[i])}</span></button>
      <button type="button" class="dtab-btn" data-dtab="media" role="tab">Новости и видео</button>
    </div>
    <div class="dpane active" data-dpane="summary">
    <p class="eq-plain">${plain}</p>
    <div class="eq-metrics">
      <div class="eq-metric"><div class="k">Магнитуда</div><div class="v">${EQ.mw[i].toFixed(2)}</div></div>
      <div class="eq-metric"><div class="k">Энергия</div><div class="v">${fmtEnergy(EQ.mw[i])}</div></div>
      <div class="eq-metric"><div class="k">Ощутимые толчки</div><div class="v">${fmtInt(rf)} км</div></div>
      <div class="eq-metric"><div class="k">Сильные толчки</div><div class="v">${rs > 0 ? fmtInt(rs) + ' км' : '—'}</div></div>
    </div>
    ${tsunamiHtml}
    ${kzDrawerHtml(i)}
    <details class="eq-more">
      <summary>Модель и качество данных</summary>
      ${modelHtml}
      ${qualityHtml}
    </details>
    </div>
    <div class="dpane" data-dpane="media">
    ${mediaBoxHtml(i)}
    </div>
    <div class="dpane" data-dpane="cities">
    <h4 class="eq-section-title">Крупнейшие города в зоне — ${fmtInt(EQ.tac[i])} всего, ≈${fmtPop(EQ.tap[i])} чел.</h4>
    ${citiesHtml}
    <p class="eq-disclaimer">
      <span style="color:#D6293D">●</span> ${rs > 0 ? 'сильные толчки (≤ ' + fmtInt(rs) + ' км от ' + (hasMech ? 'линии разрыва' : 'эпицентра') + ')' : 'зоны сильных толчков (I≥7) нет'} &nbsp;
      <span style="color:#4FD1C5">●</span> ощутимые толчки (≤ ${fmtInt(rf)} км)<br><br>
      Радиусы — расчёт по опубликованному уравнению интенсивности (Allen и др., 2012), погрешность ≈±0,7–0,9 балла; это не измеренные данные.${EQ.dep[i] > 70 ? '<br><b>⚠ Глубокое событие (&gt;70 км):</b> уравнение для таких не рассчитано, зона, скорее всего, занижена.' : ''} См. «О методике».
    </p>
    </div>
  `;
  drawerContent.scrollTop = 0; drawer.scrollTop = 0;
  drawerContent.querySelectorAll('.dtab-btn').forEach(btn => btn.addEventListener('click', () => {
    drawerContent.querySelectorAll('.dtab-btn').forEach(b => b.classList.toggle('active', b === btn));
    drawerContent.querySelectorAll('.dpane').forEach(p => p.classList.toggle('active', p.dataset.dpane === btn.dataset.dtab));
  }));
  drawer.classList.add('open');
  loadEventMedia(i);
  drawerBackdrop.classList.add('open');
  if (state.view === 'map2d') drawMap2D();
  else if (state.view === 'globe3d') updateGlobeSelection();
}
function closeDetail() {
  drawer.classList.remove('open');
  drawerBackdrop.classList.remove('open');
  selectedIdx = -1;
  if (state.view === 'map2d') drawMap2D();
  else if (state.view === 'globe3d') updateGlobeSelection();
}
document.getElementById('drawerClose').addEventListener('click', closeDetail);
drawerBackdrop.addEventListener('click', closeDetail);


// ===========================================================
// NEWS / VIDEO / REFERENCES for the selected event.
// Everything is fetched live in the visitor's browser when an event is opened; nothing is stored per event.
//  - search links (instant, no network): international news outlets, Russian-language news, YouTube, TikTok
//  - Wikipedia (CORS): article found by year + country, verified by year and epicentre coordinates; its external
//    links are filtered to a whitelist of news / science domains and YouTube
//  - USGS FDSN catalogue (CORS): event page + felt reports + max ShakeMap / DYFI intensity
//  - YouTube Data API (optional): only if a key is set in window.ATLAS_CONFIG.youtubeApiKey
// ===========================================================
const MEDIA_CONFIG = { youtubeApiKey: (window.ATLAS_CONFIG && window.ATLAS_CONFIG.youtubeApiKey) || '', timeoutMs: 8000 };
const NEWS_DOMAINS = ['reuters.com', 'apnews.com', 'bbc.com', 'bbc.co.uk', 'theguardian.com', 'nytimes.com', 'washingtonpost.com',
  'aljazeera.com', 'cnn.com', 'dw.com', 'france24.com', 'npr.org', 'bloomberg.com', 'latimes.com', 'independent.co.uk',
  'abcnews.go.com', 'nbcnews.com', 'cbsnews.com', 'time.com', 'economist.com', 'japantimes.co.jp', 'nhk.or.jp'];
const SCIENCE_DOMAINS = ['usgs.gov', 'emsc-csem.org', 'iris.edu', 'gfz-potsdam.de', 'jma.go.jp', 'geonet.org.nz', 'ngdc.noaa.gov', 'tsunami.gov'];
const NEWS_SEARCH_SITES = ['reuters.com', 'apnews.com', 'bbc.com', 'theguardian.com', 'aljazeera.com', 'nytimes.com', 'dw.com'];
const mediaCache = new Map();
let mediaToken = 0;

function esc(x) { return String(x).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
function safeHttpUrl(u) { try { const x = new URL(u); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : null; } catch (e) { return null; } }
async function fetchJsonTimeout(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), MEDIA_CONFIG.timeoutMs);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
function ymd(d) { return `${d.getUTCMonth() + 1}/${d.getUTCDate()}/${d.getUTCFullYear()}`; }
function evCountryEn(i) { return EQ.nc[i] >= 0 ? META.countries[EQ.nc[i]] : ''; }

function nearestCityIdx(i, maxKm) {
  let best = -1, bestD = maxKm;
  for (let k = 0; k < CITY.n.length; k++) {
    if (Math.abs(CITY.lat[k] - EQ.lat[i]) > maxKm / 100) continue;           // cheap prefilter (1 deg ~ 111 km)
    const d = haversineKm(EQ.lat[i], EQ.lon[i], CITY.lat[k], CITY.lon[k]);
    if (d < bestD) { bestD = d; best = k; }
  }
  return best;
}
// place used in search queries: the country if known, otherwise the country of the nearest city (open-ocean events)
function evPlaceEn(i) {
  const c = evCountryEn(i); if (c) return c;
  const k = nearestCityIdx(i, 800);
  return k >= 0 ? CITY.c[k] : '';
}

function mediaSearchChips(i) {
  const day = new Date(EQ.t[i] + 'T00:00:00Z'), year = EQ.t[i].slice(0, 4), mw = EQ.mw[i].toFixed(1);
  const placeEn = evPlaceEn(i), placeRu = placeEn ? ruCountry(placeEn) : '';
  // without any place the query would match thousands of events, so then the magnitude is added
  const qEn = `earthquake ${placeEn} ${year}${placeEn ? '' : ' magnitude ' + mw}`.replace(/\s+/g, ' ').trim();
  const qRu = `землетрясение ${placeRu} ${year}${placeEn ? '' : ' магнитуда ' + mw.replace('.', ',')}`.replace(/\s+/g, ' ').trim();
  const iso = d => d.toISOString().slice(0, 10);
  // plain web search with date operators: the Google "News" tab indexes old events very poorly
  const range = ` after:${iso(new Date(day.getTime() - 86400000))} before:${iso(new Date(day.getTime() + 45 * 86400000))}`;
  const sites = NEWS_SEARCH_SITES.map(x => 'site:' + x).join(' OR ');
  const g = q => `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  return [
    ['📰 Новости: мировые СМИ', g(`${qEn} (${sites})${range}`)],
    ['📰 Новости на русском', g(qRu + range)],
    ['🔎 Любые сайты', g(qEn + range)],
    ['▶ YouTube', `https://www.youtube.com/results?search_query=${encodeURIComponent(qEn)}`],
    ['♪ TikTok', `https://www.tiktok.com/search?q=${encodeURIComponent(qEn)}`],
  ].map(([label, url]) => `<a class="media-chip" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`).join('');
}

// ---------- Wikipedia ----------
async function wikiFind(i, lang) {
  const year = EQ.t[i].slice(0, 4), mw = EQ.mw[i].toFixed(1), cEn = evCountryEn(i);
  const cName = lang === 'ru' ? ruCountry(cEn) : cEn;
  const queries = lang === 'ru'
    ? [`землетрясение ${year} ${cName}`.trim(), `землетрясение ${year} магнитуда ${mw}`]
    : [`${year} ${cName} earthquake`.trim(), `${year} earthquake magnitude ${mw}`];
  const pages = new Map(); let ok = 0;
  await Promise.all(queries.map(async q => {
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=5&prop=coordinates%7Cextracts%7Cinfo&colimit=5&exintro=1&explaintext=1&exsentences=3&exlimit=5&inprop=url`;
    try {
      const j = await fetchJsonTimeout(url); ok++;
      for (const p of Object.values((j.query || {}).pages || {})) if (!pages.has(p.pageid)) pages.set(p.pageid, p);
    } catch (e) { /* counted below */ }
  }));
  if (ok === 0) throw new Error('wiki unreachable');
  const kw = lang === 'ru' ? /землетрясен|цунами/i : /earthquake|tsunami/i;
  let best = null, bestScore = Infinity;
  for (const p of pages.values()) {
    const text = (p.title || '') + ' ' + (p.extract || '');
    if (!kw.test(text)) continue;
    const inTitle = (p.title || '').includes(year), inText = (p.extract || '').slice(0, 700).includes(year);
    const co = Array.isArray(p.coordinates) && p.coordinates[0];
    let score;
    if (co) {
      const d = haversineKm(co.lat, co.lon, EQ.lat[i], EQ.lon[i]);
      if (d > 400 || !(inTitle || inText)) continue;
      score = d;
    } else {
      if (!inTitle) continue;
      score = 500;
    }
    if (score < bestScore) { bestScore = score; best = p; }
  }
  if (!best) return null;
  return { lang, title: best.title, url: best.fullurl || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(best.title)}`, extract: (best.extract || '').slice(0, 320) };
}

function classifyLink(rawUrl) {
  let u = safeHttpUrl(rawUrl); if (!u) return null;
  let shown = new URL(u), archived = false;
  const m = shown.href.match(/^https?:\/\/web\.archive\.org\/web\/\d+[a-z_]*\/(https?:\/\/.+)$/i);
  if (m) { const inner = safeHttpUrl(m[1]); if (!inner) return null; shown = new URL(inner); archived = true; }
  const host = shown.hostname.replace(/^www\./, '').toLowerCase();
  const match = list => list.some(d => host === d || host.endsWith('.' + d));
  let slug = '';
  try { slug = decodeURIComponent(shown.pathname.split('/').filter(Boolean).pop() || ''); } catch (e) { slug = ''; }
  slug = slug.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[-_+]+/g, ' ').replace(/\b\d{5,}\b/g, '').trim();
  if (slug.length > 70) slug = slug.slice(0, 67) + '…';
  const label = slug ? `${host} — ${slug}` : host;
  const entry = { url: u, label: label + (archived ? ' (архив)' : '') };
  if (((host === 'youtube.com' || host === 'm.youtube.com') && /\/watch/.test(shown.pathname)) || host === 'youtu.be') {
    const vid = host === 'youtu.be' ? shown.pathname.slice(1) : (shown.searchParams.get('v') || '');
    return { kind: 'video', url: u, label: 'YouTube' + (vid ? ': ' + vid : '') + (archived ? ' (архив)' : '') };
  }
  if (match(SCIENCE_DOMAINS)) return { kind: 'science', ...entry };
  if (match(NEWS_DOMAINS)) return { kind: 'news', ...entry };
  return null;
}

async function wikiExternalLinks(lang, title) {
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=extlinks&ellimit=500&titles=${encodeURIComponent(title)}`;
  const j = await fetchJsonTimeout(url);
  const pages = Object.values((j.query || {}).pages || {});
  const links = (pages[0] && pages[0].extlinks) || [];
  const seen = new Set(), out = { news: [], science: [], video: [] };
  for (const l of links) {
    const c = classifyLink(l.url || l['*']); if (!c || seen.has(c.url)) continue;
    seen.add(c.url);
    if (out[c.kind].length < (c.kind === 'news' ? 5 : 3)) out[c.kind].push(c);
  }
  return out;
}

function linkList(title, arr, icon) {
  if (!arr.length) return '';
  return `<div class="media-group-title">${esc(title)}</div><ul class="media-list">${arr.map(a => `<li>${icon} <a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.label)}</a></li>`).join('')}</ul>`;
}

async function loadWikiBlock(i) {
  let found = null;
  try { found = await wikiFind(i, 'ru'); } catch (e) { found = null; }
  let failed = false;
  if (!found) { try { found = await wikiFind(i, 'en'); } catch (e) { failed = true; } }
  if (failed && !found) return `<span class="media-dim">Википедия сейчас недоступна — воспользуйтесь поиском выше.</span>`;
  if (!found) return `<span class="media-dim">Статьи в Википедии об этом событии не найдено (обычно так бывает с небольшими землетрясениями) — воспользуйтесь поиском выше.</span>`;
  let links = { news: [], science: [], video: [] };
  try { links = await wikiExternalLinks(found.lang, found.title); } catch (e) { /* the article card alone is still useful */ }
  const lng = found.lang === 'ru' ? 'ru' : 'en';
  return `<div class="media-card"><div class="media-card-head"><a href="${esc(found.url)}" target="_blank" rel="noopener noreferrer">${esc(found.title)}</a><span class="media-tag">Википедия · ${lng}</span></div>
      <div class="media-extract">${esc(found.extract)}${found.extract.length >= 320 ? '…' : ''}</div></div>`
    + linkList('Новости из источников статьи', links.news, '📰')
    + linkList('Научные источники', links.science, '🔬')
    + linkList('Видео из статьи', links.video, '▶')
    + ((links.news.length + links.science.length + links.video.length) ? '' : '<span class="media-dim">В статье нет ссылок на проверенные СМИ или видео из нашего списка.</span>');
}

// ---------- USGS ----------
async function loadUsgsBlock(i) {
  const day = new Date(EQ.t[i] + 'T00:00:00Z');
  const iso = d => d.toISOString().slice(0, 10);
  const url = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${iso(new Date(day.getTime() - 86400000))}&endtime=${iso(new Date(day.getTime() + 2 * 86400000))}`
    + `&latitude=${EQ.lat[i]}&longitude=${EQ.lon[i]}&maxradiuskm=250&minmagnitude=${Math.max(0, EQ.mw[i] - 0.8).toFixed(1)}&orderby=magnitude&limit=5`;
  let j;
  try { j = await fetchJsonTimeout(url); } catch (e) { return `<span class="media-dim">USGS сейчас недоступен.</span>`; }
  const feats = (j.features || []).filter(f => f.properties && Math.abs((f.properties.mag || 0) - EQ.mw[i]) <= 0.7);
  if (!feats.length) return `<span class="media-dim">В каталоге USGS событие не найдено.</span>`;
  feats.sort((a, b) => Math.abs(a.properties.mag - EQ.mw[i]) - Math.abs(b.properties.mag - EQ.mw[i]));
  const p = feats[0].properties, href = safeHttpUrl(p.url);
  const bits = [];
  if (p.mmi != null) bits.push(`макс. интенсивность по ShakeMap: <b>${Number(p.mmi).toFixed(1)}</b>`);
  if (p.cdi != null) bits.push(`по отчётам очевидцев: <b>${Number(p.cdi).toFixed(1)}</b>`);
  if (p.felt) bits.push(`ощутили (отчётов): <b>${fmtInt(p.felt)}</b>`);
  if (p.alert) bits.push(`оценка воздействия PAGER: <b>${esc(p.alert)}</b>`);
  if (p.tsunami) bits.push('есть пометка о цунами');
  return `<div class="media-card"><div class="media-card-head">${href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(p.title || 'Страница события USGS')}</a>` : esc(p.title || 'Событие USGS')}<span class="media-tag">USGS</span></div>`
    + `<div class="media-extract">${bits.length ? bits.join(' · ') : 'У события нет данных ShakeMap / «Did You Feel It?».'}</div></div>`;
}

// ---------- YouTube (optional, needs a key) ----------
async function loadYoutubeBlock(i) {
  const year = EQ.t[i].slice(0, 4), cEn = evCountryEn(i);
  const q = `earthquake ${cEn} ${year} magnitude ${EQ.mw[i].toFixed(1)}`.replace(/\s+/g, ' ').trim();
  let url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=3&videoEmbeddable=true&q=${encodeURIComponent(q)}&key=${encodeURIComponent(MEDIA_CONFIG.youtubeApiKey)}`;
  if (parseInt(year, 10) >= 2008) url += `&publishedAfter=${EQ.t[i]}T00:00:00Z`;
  let j;
  try { j = await fetchJsonTimeout(url); } catch (e) { return `<span class="media-dim">YouTube API сейчас недоступен (проверьте ключ и квоту).</span>`; }
  const items = (j.items || []).filter(it => it.id && it.id.videoId);
  if (!items.length) return `<span class="media-dim">Видео по запросу не найдено.</span>`;
  return `<div class="media-group-title">Видео на YouTube (поиск по запросу, не отбор редакции)</div><ul class="media-list media-videos">${items.map(it => {
    const th = it.snippet && it.snippet.thumbnails && it.snippet.thumbnails.default && safeHttpUrl(it.snippet.thumbnails.default.url);
    const watch = `https://www.youtube.com/watch?v=${encodeURIComponent(it.id.videoId)}`;
    return `<li>${th ? `<img src="${esc(th)}" alt="" loading="lazy" width="64" height="48">` : '▶'}<span><a href="${esc(watch)}" target="_blank" rel="noopener noreferrer">${esc((it.snippet && it.snippet.title) || 'Видео')}</a><br><span class="media-dim">${esc((it.snippet && it.snippet.channelTitle) || '')}</span></span></li>`;
  }).join('')}</ul>`;
}

// ---------- orchestration: progressive, cached, stale-safe ----------
function mediaBoxHtml(i) {
  const yt = MEDIA_CONFIG.youtubeApiKey ? '<div class="media-slot" id="mediaYt"><span class="media-skel">Ищу видео на YouTube…</span></div>' : '';
  return `<section class="media-box" id="mediaBox">
    <div class="media-chips">${mediaSearchChips(i)}</div>
    <div class="media-slot" id="mediaWiki"><span class="media-skel">Ищу статью в Википедии…</span></div>
    <div class="media-slot" id="mediaUsgs"><span class="media-skel">Запрашиваю каталог USGS…</span></div>
    ${yt}
    <p class="media-note">Кнопки новостей открывают обычный поиск Google за период после события (если пусто — попробуйте «Любые сайты»). YouTube и TikTok — это поиск по событию, а не отобранные ролики: проверяйте канал и дату. Статья в Википедии подбирается автоматически и сверяется по году и координатам эпицентра. Для событий до ~2000 года новостей в интернете мало.</p>
  </section>`;
}

function loadEventMedia(i) {
  const token = ++mediaToken;
  const cached = mediaCache.get(i) || {};
  const put = (slot, html) => {
    cached[slot] = html; mediaCache.set(i, cached);
    if (token !== mediaToken) return;                       // another event was opened meanwhile
    const el = document.getElementById(slot);
    if (el) el.innerHTML = html;
  };
  const jobs = [['mediaWiki', loadWikiBlock], ['mediaUsgs', loadUsgsBlock]];
  if (MEDIA_CONFIG.youtubeApiKey) jobs.push(['mediaYt', loadYoutubeBlock]);
  for (const [slot, fn] of jobs) {
    if (cached[slot]) { const el = document.getElementById(slot); if (el) el.innerHTML = cached[slot]; continue; }
    fn(i).then(html => put(slot, html)).catch(() => put(slot, '<span class="media-dim">Не удалось загрузить — воспользуйтесь поиском выше.</span>'));
  }
}

// ===========================================================
// ABOUT MODAL
// ===========================================================
const aboutModal = document.getElementById('aboutModal');
document.getElementById('aboutBtn').addEventListener('click', () => aboutModal.classList.add('open'));
document.getElementById('aboutClose').addEventListener('click', () => aboutModal.classList.remove('open'));
aboutModal.addEventListener('click', e => { if (e.target === aboutModal) aboutModal.classList.remove('open'); });

// ===========================================================
// SIDEBAR: category & depth filters, country search
// ===========================================================
function catCount(cat) {
  let n = 0;
  for (let i = 0; i < N; i++) if (EQ.cat[i] === cat) n++;
  return n;
}
const CAT_SHORT = ['Лёгкие', 'Умеренные', 'Сильные', 'Крупные', 'Катастрофические'];
const CAT_RANGE = ['M < 5', 'M 5–6', 'M 6–7', 'M 7–8', 'M 8+'];
function renderCatList() {
  const ul = document.getElementById('catList');
  const counts = CAT_LABELS.map((_, c) => catCount(c));
  const maxLog = Math.log10(Math.max(...counts) + 1);
  ul.innerHTML = CAT_LABELS.map((label, c) => `
    <li>
      <label class="catrow" style="--c:${CAT_COLORS[c]}">
        <input type="checkbox" data-cat="${c}" checked>
        <span class="catswatch" aria-hidden="true"></span>
        <span class="catname">${CAT_SHORT[c]} <span class="catrange">${CAT_RANGE[c]}</span></span>
        <span class="catcount">${fmtInt(counts[c])}</span>
        <span class="catbar" aria-hidden="true"><i style="width:${(Math.log10(counts[c] + 1) / maxLog * 100).toFixed(1)}%"></i></span>
      </label>
    </li>`).join('');
  ul.querySelectorAll('input[type=checkbox]').forEach(cb => {
    cb.addEventListener('change', () => {
      const c = parseInt(cb.dataset.cat, 10);
      if (cb.checked) state.activeCats.add(c); else state.activeCats.delete(c);
      onFilterChange();
    });
  });
}
(function setupKzToggle() {
  const cb = document.getElementById('kzLayerToggle');
  if (typeof KZ_GRID === 'undefined') { cb.disabled = true; document.getElementById('kzLayerHint').textContent = 'Файл kz_grid.js не найден рядом с index.html'; return; }
  cb.addEventListener('change', () => {
    state.kzLayer = cb.checked;
    document.getElementById('legendKz').style.display = cb.checked ? 'block' : 'none';
    if (state.view === 'map2d') drawMap2D();
  });
})();
document.getElementById('mechOnlyFilter').addEventListener('change', e => {
  state.mechOnly = e.target.checked;
  onFilterChange();
});
document.getElementById('tsunamiOnlyFilter').addEventListener('change', e => {
  state.tsunamiOnly = e.target.checked;
  onFilterChange();
});
document.querySelectorAll('#depthRow input[type=checkbox]').forEach(cb => {
  cb.addEventListener('change', () => {
    if (cb.checked) state.activeDepths.add(cb.value); else state.activeDepths.delete(cb.value);
    onFilterChange();
  });
});
const countrySearch = document.getElementById('countrySearch');
document.getElementById('countryOptions').innerHTML = META.countries.map(c => `<option value="${ruCountry(c)}">`).join('');
let countryDebounce = null;
countrySearch.addEventListener('input', () => {
  clearTimeout(countryDebounce);
  countryDebounce = setTimeout(() => { state.countryQuery = countrySearch.value; onFilterChange(); }, 180);
});

function renderLiveStats() {
  document.getElementById('liveCount').textContent = fmtInt(filteredIdx.length);
  let affected = 0, maxMw = 0, tsu = 0;
  for (const i of filteredIdx) { if (EQ.tac[i] > 0) affected++; if (EQ.mw[i] > maxMw) maxMw = EQ.mw[i]; if (EQ.tsu[i] === 1) tsu++; }
  document.getElementById('liveAffected').textContent = fmtInt(affected);
  const tsuEl = document.getElementById('liveTsu'); if (tsuEl) tsuEl.textContent = fmtInt(tsu);
  document.getElementById('liveMaxMw').textContent = filteredIdx.length ? maxMw.toFixed(2) : '–';
}

function renderLegends() {
  const rows = `<div class="legend-title">Магнитуда</div><div class="legend-scale">` + CAT_RANGE.map((l, c) =>
    `<span class="legend-item"><span class="legend-dot" style="background:${CAT_COLORS[c]};width:${6 + c * 2}px;height:${6 + c * 2}px"></span>${l.replace('M ', '')}</span>`).join('') + `</div>`;
  document.getElementById('legendMap').innerHTML = rows;
  document.getElementById('legendGlobe').innerHTML = rows;
  document.getElementById('legendRisk').innerHTML = `
    <div class="legend-row">Энергия за 1975–2021</div>
    <div style="display:flex;align-items:center;gap:6px;">
      <span style="font-size:10px;color:var(--text-dim)">ниже</span>
      <span style="width:90px;height:8px;border-radius:3px;background:linear-gradient(90deg, ${CAT_COLORS.join(',')})"></span>
      <span style="font-size:10px;color:var(--text-dim)">выше</span>
    </div>`;
  setCityLegend();
}

// ===========================================================
// TIMELINE
// ===========================================================
const timelineHist = document.getElementById('timelineHist');
const ctxTL = timelineHist.getContext('2d');
const rangeSlider = document.getElementById('rangeSlider');
const rangeFill = document.getElementById('rangeFill');
const handleFrom = document.getElementById('handleFrom');
const handleTo = document.getElementById('handleTo');
const yearFromLabel = document.getElementById('yearFromLabel');
const yearToLabel = document.getElementById('yearToLabel');

const yearCounts = new Map();
for (let i = 0; i < N; i++) yearCounts.set(YEAR[i], (yearCounts.get(YEAR[i]) || 0) + 1);
let maxYearCount = 0;
yearCounts.forEach(v => { if (v > maxYearCount) maxYearCount = v; });

function drawTimelineHist() {
  const dpr = window.devicePixelRatio || 1;
  const rect = timelineHist.parentElement.getBoundingClientRect();
  timelineHist.width = Math.round(rect.width * dpr);
  timelineHist.height = Math.round(rect.height * dpr);
  const w = timelineHist.width, h = timelineHist.height;
  ctxTL.clearRect(0, 0, w, h);
  const span = YEAR_MAX - YEAR_MIN + 1;
  const barW = w / span;
  for (let y = YEAR_MIN; y <= YEAR_MAX; y++) {
    const c = yearCounts.get(y) || 0;
    const bh = (c / maxYearCount) * (h - 4 * dpr);
    const inRange = y >= state.yearFrom && y <= state.yearTo;
    const playing = state.playing && y >= state.playCursor && y <= state.playCursor + PLAY_WINDOW;
    ctxTL.fillStyle = playing ? '#FFD38A' : inRange ? 'rgba(240,138,60,0.85)' : 'rgba(120,140,175,0.22)';
    const gap = Math.max(1, barW * 0.18);
    ctxTL.fillRect((y - YEAR_MIN) * barW + gap / 2, h - bh, Math.max(1, barW - gap), bh);
  }
}
function updateRangeUI() {
  const span = YEAR_MAX - YEAR_MIN + 1;                  // handles sit on bar centres
  const fromPct = (state.yearFrom - YEAR_MIN + 0.5) / span * 100;
  const toPct = (state.yearTo - YEAR_MIN + 0.5) / span * 100;
  handleFrom.style.left = fromPct + '%';
  handleTo.style.left = toPct + '%';
  rangeFill.style.left = fromPct + '%';
  rangeFill.style.width = (toPct - fromPct) + '%';
  yearFromLabel.textContent = state.playing ? state.playCursor : state.yearFrom;
  yearToLabel.textContent = state.playing ? Math.min(YEAR_MAX, state.playCursor + PLAY_WINDOW) : state.yearTo;
  handleFrom.setAttribute('aria-valuemin', YEAR_MIN); handleFrom.setAttribute('aria-valuemax', YEAR_MAX);
  handleFrom.setAttribute('aria-valuenow', state.yearFrom);
  handleTo.setAttribute('aria-valuemin', YEAR_MIN); handleTo.setAttribute('aria-valuemax', YEAR_MAX);
  handleTo.setAttribute('aria-valuenow', state.yearTo);
}
(function setupRangeSlider() {
  function setYear(isFrom, year) {
    year = Math.max(YEAR_MIN, Math.min(YEAR_MAX, year));
    if (isFrom) state.yearFrom = Math.min(year, state.yearTo);
    else state.yearTo = Math.max(year, state.yearFrom);
    updateRangeUI(); drawTimelineHist();
    onFilterChange();
  }
  function pctToYear(clientX) {
    const rect = rangeSlider.getBoundingClientRect();
    let pct = (clientX - rect.left) / rect.width;
    pct = Math.max(0, Math.min(1, pct));
    return Math.min(YEAR_MAX, YEAR_MIN + Math.floor(pct * (YEAR_MAX - YEAR_MIN + 1)));
  }
  function makeDraggable(handle, isFrom) {
    handle.addEventListener('mousedown', e => {
      e.preventDefault();
      stopPlaying();
      const move = ev => setYear(isFrom, pctToYear(ev.clientX));
      const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
      window.addEventListener('mousemove', move);
      window.addEventListener('mouseup', up);
    });
    handle.addEventListener('touchstart', e => {
      stopPlaying();
      const move = ev => { ev.preventDefault(); setYear(isFrom, pctToYear(ev.touches[0].clientX)); };
      const up = () => { window.removeEventListener('touchmove', move); window.removeEventListener('touchend', up); };
      window.addEventListener('touchmove', move, { passive: false });
      window.addEventListener('touchend', up);
    }, { passive: true });
    // keyboard: arrows move by 1 year, Shift+arrow by 10, Home/End snap to range ends
    handle.addEventListener('keydown', e => {
      const cur = isFrom ? state.yearFrom : state.yearTo;
      const step = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); stopPlaying(); setYear(isFrom, cur + step); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); stopPlaying(); setYear(isFrom, cur - step); }
      else if (e.key === 'Home') { e.preventDefault(); stopPlaying(); setYear(isFrom, YEAR_MIN); }
      else if (e.key === 'End') { e.preventDefault(); stopPlaying(); setYear(isFrom, YEAR_MAX); }
    });
  }
  makeDraggable(handleFrom, true);
  makeDraggable(handleTo, false);
})();
document.getElementById('resetRangeBtn').addEventListener('click', () => {
  stopPlaying();
  state.yearFrom = YEAR_MIN; state.yearTo = YEAR_MAX;
  updateRangeUI(); drawTimelineHist(); onFilterChange();
});

let playTimer = null;
function stopPlaying() {
  state.playing = false;
  clearInterval(playTimer); playTimer = null;
  document.getElementById('playBtn').classList.remove('playing');
  document.getElementById('playBtn').textContent = '▶';
}
document.getElementById('playBtn').addEventListener('click', () => {
  if (state.playing) { stopPlaying(); onFilterChange(); return; }
  state.playing = true;
  state.playCursor = state.yearFrom;
  document.getElementById('playBtn').classList.add('playing');
  document.getElementById('playBtn').textContent = '❚❚';
  playTimer = setInterval(() => {
    state.playCursor += 1;
    if (state.playCursor > state.yearTo) state.playCursor = state.yearFrom;
    updateRangeUI(); drawTimelineHist();
    onFilterChange();
  }, window.PLAY_SPEED_MS || 260);
});

// ===========================================================
// VIEW SWITCHING
// ===========================================================
document.querySelectorAll('.viewtab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.viewtab').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
    document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));
    const view = btn.dataset.view;
    state.view = view;
    document.body.dataset.view = view;
    document.body.classList.remove('filters-open');
    document.getElementById('view-' + view).classList.add('active');
    hideTooltip();
    renderActiveView();
  });
});

function renderActiveView() {
  if (state.view === 'map2d') {
    fitMap2D(); drawMap2D();
  } else if (state.view === 'globe3d') {
    if (typeof THREE === 'undefined') {
      showDataWarning('Не удалось загрузить библиотеку 3D-графики (three.js) — глобус недоступен, проверьте соединение. Карта и таймлайн работают в обычном режиме.');
      return;
    }
    if (!three) { try { initGlobe(); } catch (e) { console.error(e); return; } }
    else {
      const canvas3d = three.canvas;
      const { w, h } = resizeCanvasToDisplaySize(canvas3d);
      const dpr = window.devicePixelRatio || 1;
      three.camera.aspect = w / h; three.camera.updateProjectionMatrix();
      three.renderer.setSize(w / dpr, h / dpr, false);
    }
    updateGlobePoints();
  } else if (state.view === 'risk') {
    fitRisk(); drawRisk(); renderRiskRankList();
  } else if (state.view === 'kz3d') {
    if (typeof THREE === 'undefined') { showDataWarning('Не удалось загрузить three.js — 3D-карта Казахстана недоступна.'); return; }
    if (!initKz()) { showDataWarning('Файл kz_grid.js не найден рядом с index.html.'); return; }
    const go = () => {
      if (!kz3) { try { initKz3(); } catch (e) { console.error(e); return; } }
      else {
        const { w, h } = resizeCanvasToDisplaySize(kz3.canvas); const dpr = window.devicePixelRatio || 1;
        kz3.camera.aspect = w / h; kz3.camera.updateProjectionMatrix(); kz3.renderer.setSize(w / dpr, h / dpr, false);
      }
      renderKz3EventList();
    };
    go();
  } else if (state.view === 'city') {
    if (typeof THREE === 'undefined') {
      showDataWarning('Не удалось загрузить библиотеку 3D-графики (three.js) — сцена Алматы недоступна, проверьте соединение.');
      return;
    }
    renderCityEventList();
    loadCityData(() => {
      if (!cityThree) { try { initCityScene(); } catch (e) { console.error(e); return; } }
      else {
        const { w, h } = resizeCanvasToDisplaySize(cityThree.canvas);
        const dpr = window.devicePixelRatio || 1;
        cityThree.camera.aspect = w / h; cityThree.camera.updateProjectionMatrix();
        cityThree.renderer.setSize(w / dpr, h / dpr, false);
      }
    });
  }
}

function onFilterChange() {
  recomputeFilter();
  renderLiveStats();
  if (state.view === 'map2d') drawMap2D();
  else if (state.view === 'globe3d') updateGlobePoints();
  else if (state.view === 'risk') { /* risk view is not year/category filtered */ }
}

window.addEventListener('resize', () => {
  if (state.view === 'map2d') { fitMap2D(); drawMap2D(); }
  else if (state.view === 'risk') { fitRisk(); drawRisk(); }
  else if (state.view === 'globe3d' && three) {
    const canvas3d = three.canvas;
    const { w, h } = resizeCanvasToDisplaySize(canvas3d);
    const dpr = window.devicePixelRatio || 1;
    three.camera.aspect = w / h; three.camera.updateProjectionMatrix();
    three.renderer.setSize(w / dpr, h / dpr, false);
  } else if (state.view === 'kz3d' && kz3) {
    const { w, h } = resizeCanvasToDisplaySize(kz3.canvas); const dpr = window.devicePixelRatio || 1;
    kz3.camera.aspect = w / h; kz3.camera.updateProjectionMatrix(); kz3.renderer.setSize(w / dpr, h / dpr, false);
  } else if (state.view === 'city' && cityThree) {
    const { w, h } = resizeCanvasToDisplaySize(cityThree.canvas);
    const dpr = window.devicePixelRatio || 1;
    cityThree.camera.aspect = w / h; cityThree.camera.updateProjectionMatrix();
    cityThree.renderer.setSize(w / dpr, h / dpr, false);
  }
  drawTimelineHist(); updateRangeUI();
});

landReadyCallbacks.push(() => { if (state.view === 'map2d') drawMap2D(); if (state.view === 'risk') drawRisk(); });

// ===========================================================
// INIT
// ===========================================================

// ===========================================================
// ONBOARDING: guide modal, example events, mobile filters toggle
// ===========================================================
function findEventByDate(date) {
  let best = -1;
  for (let i = 0; i < N; i++) if (EQ.t[i] === date && (best < 0 || EQ.mw[i] > EQ.mw[best])) best = i;
  return best;
}
function focusEvent(i, scale) {
  document.querySelector('.viewtab[data-view="map2d"]').click();
  fitMap2D();
  map2d.scale = scale || 6; map2d.panX = 0; map2d.panY = 0;
  const [x, y] = proj2D(EQ.lat[i], EQ.lon[i]);
  map2d.panX += canvas2d.width * 0.36 - x; map2d.panY += canvas2d.height * 0.5 - y;
  openDetail(i);
}
const EXAMPLE_EVENTS = [['2004-12-26', 'Суматра, 2004'], ['2011-03-11', 'Тохоку (Япония), 2011'], ['2010-02-27', 'Чили, 2010'], ['2015-04-25', 'Непал, 2015'], ['2010-01-12', 'Гаити, 2010']];
(function setupGuide() {
  const modal = document.getElementById('guideModal');
  const ex = document.getElementById('guideExamples');
  ex.innerHTML = EXAMPLE_EVENTS.map(([d, label]) => {
    const i = findEventByDate(d);
    return i < 0 ? '' : `<button type="button" class="example-btn" data-i="${i}">${label} · M${EQ.mw[i].toFixed(1)}</button>`;
  }).join('');
  const close = () => { modal.classList.remove('open'); try { localStorage.setItem('atlasGuideSeen', '1'); } catch (e) {} };
  ex.querySelectorAll('.example-btn').forEach(b => b.addEventListener('click', () => {
    close(); focusEvent(parseInt(b.dataset.i, 10), 5);
  }));
  document.getElementById('guideClose').addEventListener('click', close);
  document.getElementById('guideStart').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.getElementById('guideBtn').addEventListener('click', () => modal.classList.add('open'));
  document.getElementById('filtersToggle').addEventListener('click', () => document.body.classList.toggle('filters-open'));
  let seen = false; try { seen = localStorage.getItem('atlasGuideSeen') === '1'; } catch (e) {}
  if (!seen) modal.classList.add('open');
})();

function init() {
  document.getElementById('statTotalEq').textContent = fmtInt(META.total_eq);
  document.getElementById('statYearRange').textContent = `${YEAR_MIN}–${YEAR_MAX}`;
  document.getElementById('statMechShare').textContent = Math.round(META.mechanism_share * 100) + '%';
  document.getElementById('statTsuCount').textContent = fmtInt(META.tsunami_count);
  renderCatList();
  renderLegends();
  recomputeFilter();
  renderLiveStats();
  drawTimelineHist();
  updateRangeUI();
  fitMap2D();
  drawMap2D();
  document.body.dataset.view = 'map2d';
  const sp = document.getElementById('splash'); if (sp) sp.remove();
}
init();
