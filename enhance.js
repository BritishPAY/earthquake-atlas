'use strict';
/* ===========================================================
   Атлас землетрясений — улучшения интерфейса
   Поиск событий, «сильнейшие в выборке», сброс и сводка фильтров,
   экспорт CSV, ссылки на событие (#e=ID), горячие клавиши,
   кнопки масштаба, скорость анимации, подписи годов.
   Подключается после app.js и использует его глобальные функции.
   =========================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const isTyping = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  const ID_TO_IDX = new Map();
  for (let i = 0; i < N; i++) ID_TO_IDX.set(EQ.id[i], i);

  // ---------- toast ----------
  let toastTimer = null;
  function toast(msg) {
    let el = $('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ===========================================================
  // Map: fly to an event, zoom buttons
  // ===========================================================
  function switchView(view) {
    const btn = document.querySelector(`.viewtab[data-view="${view}"]`);
    if (btn && state.view !== view) btn.click();
  }
  function flyToEvent(i, scale) {
    switchView('map2d');
    fitMap2D();
    map2d.scale = scale || Math.max(map2d.scale, 5);
    map2d.panX = 0; map2d.panY = 0;
    const [x, y] = proj2D(EQ.lat[i], EQ.lon[i]);
    const dpr = window.devicePixelRatio || 1;
    const drawerW = window.innerWidth > 900 && drawer.classList.contains('open') ? drawer.getBoundingClientRect().width * dpr : 0;
    map2d.panX += (canvas2d.width - drawerW) * 0.5 - x;
    map2d.panY += canvas2d.height * 0.5 - y;
    drawMap2D();
  }
  window.flyToEvent = flyToEvent;

  function zoomCenter(f) {
    if (state.view !== 'map2d') return;
    const r = canvas2d.getBoundingClientRect();
    zoomMapAt(r.left + r.width / 2, r.top + r.height / 2, f);
  }
  function zoomReset() { fitMap2D(); map2d.scale = 1; map2d.panX = 0; map2d.panY = 0; drawMap2D(); }
  $('zoomInBtn').addEventListener('click', () => zoomCenter(1.6));
  $('zoomOutBtn').addEventListener('click', () => zoomCenter(1 / 1.6));
  $('zoomResetBtn').addEventListener('click', zoomReset);

  // hide the "how to" hint after the first interaction
  const hint = $('mapHint');
  const hideHint = () => hint && hint.classList.add('gone');
  canvas2d.addEventListener('mousedown', hideHint, { once: true });
  canvas2d.addEventListener('touchstart', hideHint, { once: true, passive: true });
  setTimeout(hideHint, 12000);

  // ---------- richer tooltip ----------
  showTooltip = function (clientX, clientY, i) {
    const tsu = EQ.tsu[i] === 1 ? ' · 🌊 цунами' : '';
    tooltip.innerHTML = `<div class="tt-head"><span class="tt-dot" style="background:${CAT_COLORS[EQ.cat[i]]}"></span><b>M${EQ.mw[i].toFixed(1)}</b> · ${countryOf(i)}</div>`
      + `<div class="tt-sub">${fmtDateRu(EQ.t[i])} · глубина ${EQ.dep[i]} км${tsu}</div>`
      + `<div class="tt-cta">клик — подробности</div>`;
    tooltip.style.display = 'block';
    const tw = tooltip.offsetWidth, th = tooltip.offsetHeight;
    let x = clientX + 14, y = clientY + 14;
    if (x + tw > window.innerWidth - 8) x = clientX - tw - 14;
    if (y + th > window.innerHeight - 8) y = clientY - th - 14;
    tooltip.style.left = x + 'px'; tooltip.style.top = y + 'px';
  };

  // ===========================================================
  // Deep links: #e=<event id>  (+ v=<view>)
  // ===========================================================
  let suppressHash = false;
  function setHash(h) {
    if (suppressHash) return;
    const url = location.pathname + location.search + (h ? '#' + h : '');
    try { history.replaceState(null, '', url); } catch (e) { /* file:// in some browsers */ }
  }
  const _openDetail = openDetail;
  openDetail = function (i) {
    _openDetail(i);
    setHash('e=' + EQ.id[i]);
  };
  const clearHash = () => setHash(state.view !== 'map2d' ? 'v=' + state.view : '');
  $('drawerClose').addEventListener('click', clearHash);
  drawerBackdrop.addEventListener('click', clearHash);
  document.querySelectorAll('.viewtab').forEach(b => b.addEventListener('click', () => { if (selectedIdx < 0 || !drawer.classList.contains('open')) clearHash(); }));

  function eventLink(i) {
    return location.href.split('#')[0] + '#e=' + EQ.id[i];
  }
  drawerContent.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn || selectedIdx < 0) return;
    if (btn.dataset.act === 'zoom') {
      if (window.innerWidth <= 900) { drawer.classList.remove('open'); drawerBackdrop.classList.remove('open'); }
      flyToEvent(selectedIdx, 6);
    } else if (btn.dataset.act === 'link') {
      const url = eventLink(selectedIdx);
      const done = () => toast('Ссылка на событие скопирована');
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, () => prompt('Скопируйте ссылку:', url));
      else prompt('Скопируйте ссылку:', url);
    }
  });

  function applyHash() {
    const h = new URLSearchParams(location.hash.replace(/^#/, ''));
    const v = h.get('v'), e = h.get('e');
    suppressHash = true;
    try {
      if (e && ID_TO_IDX.has(+e)) {
        const i = ID_TO_IDX.get(+e);
        const modal = $('guideModal'); if (modal) modal.classList.remove('open');
        switchView('map2d');
        openDetail(i);
        flyToEvent(i, 5);
      } else if (v && document.querySelector(`.viewtab[data-view="${v}"]`)) {
        switchView(v);
      }
    } finally { suppressHash = false; }
  }
  window.addEventListener('hashchange', applyHash);

  // ===========================================================
  // Event search
  // ===========================================================
  const searchInput = $('eventSearch');
  const resultsEl = $('searchResults');
  let countryText = null; // lower-case "english russian" per country index
  function countryHay(nc) {
    if (!countryText) countryText = META.countries.map(c => (c + ' ' + ruCountry(c)).toLowerCase());
    return nc >= 0 ? countryText[nc] : 'океан';
  }
  function parseQuery(q) {
    const out = { text: [], minMw: null, year: null, date: null };
    q.toLowerCase().replace(/ё/g, 'е').split(/[\s,]+/).filter(Boolean).forEach(tok => {
      let m;
      if ((m = tok.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/))) out.date = tok;
      else if ((m = tok.match(/^(19[7-9]\d|20[0-2]\d)$/))) out.year = +m[1];
      else if ((m = tok.match(/^[mм](\d(?:[.,]\d+)?)\+?$/)) || (m = tok.match(/^(\d(?:[.,]\d+)?)\+$/))) out.minMw = parseFloat(m[1].replace(',', '.'));
      else if (tok === 'цунами' || tok === 'tsunami') out.tsu = true;
      else out.text.push(tok);
    });
    return out;
  }
  function runSearch(q) {
    const p = parseQuery(q);
    if (!p.text.length && p.minMw == null && p.year == null && !p.date && !p.tsu) return [];
    const res = [];
    for (let i = 0; i < N; i++) {
      if (p.minMw != null && EQ.mw[i] < p.minMw) continue;
      if (p.year != null && YEAR[i] !== p.year) continue;
      if (p.date && !EQ.t[i].startsWith(p.date)) continue;
      if (p.tsu && EQ.tsu[i] !== 1) continue;
      if (p.text.length) {
        const hay = countryHay(EQ.nc[i]).replace(/ё/g, 'е');
        if (!p.text.every(t => hay.includes(t))) continue;
      }
      res.push(i);
    }
    res.sort((a, b) => EQ.mw[b] - EQ.mw[a]);
    return res;
  }
  function eventRowHtml(i, extra) {
    return `<span class="ev-mag" style="--c:${CAT_COLORS[EQ.cat[i]]}">${EQ.mw[i].toFixed(1)}</span>`
      + `<span class="ev-main"><span class="ev-place">${esc(countryOf(i) === '—' ? 'Океан / удалённый район' : countryOf(i))}${EQ.tsu[i] === 1 ? ' <span title="Цунами">🌊</span>' : ''}</span>`
      + `<span class="ev-date">${fmtDateRu(EQ.t[i])}${extra || ''}</span></span>`;
  }
  let activeRes = -1;
  function renderResults() {
    const q = searchInput.value.trim();
    activeRes = -1;
    if (!q) { resultsEl.hidden = true; resultsEl.innerHTML = ''; return; }
    const res = runSearch(q);
    if (!res.length) {
      resultsEl.innerHTML = `<li class="sr-empty">Ничего не найдено. Попробуйте страну («Чили»), год («2011»), дату («2004-12-26») или силу («M7+»).</li>`;
    } else {
      resultsEl.innerHTML = `<li class="sr-meta">Найдено: ${fmtInt(res.length)}${res.length > 12 ? ' · показаны 12 сильнейших' : ''}</li>`
        + res.slice(0, 12).map(i => `<li class="sr-item ev-row" role="option" data-i="${i}">${eventRowHtml(i)}</li>`).join('');
    }
    resultsEl.hidden = false;
  }
  let searchDebounce = null;
  searchInput.addEventListener('input', () => { clearTimeout(searchDebounce); searchDebounce = setTimeout(renderResults, 120); });
  searchInput.addEventListener('focus', () => { if (searchInput.value.trim()) renderResults(); });
  searchInput.addEventListener('keydown', e => {
    const items = [...resultsEl.querySelectorAll('.sr-item')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      activeRes = (activeRes + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((el, k) => el.classList.toggle('active', k === activeRes));
      items[activeRes].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      const el = items[activeRes >= 0 ? activeRes : 0];
      if (el) { e.preventDefault(); pickEvent(+el.dataset.i); }
    } else if (e.key === 'Escape') {
      searchInput.value = ''; renderResults(); searchInput.blur();
    }
  });
  resultsEl.addEventListener('mousedown', e => {
    const el = e.target.closest('.sr-item'); if (!el) return;
    e.preventDefault(); pickEvent(+el.dataset.i);
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search-panel')) resultsEl.hidden = true; });
  function pickEvent(i) {
    resultsEl.hidden = true;
    document.body.classList.remove('filters-open');
    switchView('map2d');
    openDetail(i);
    flyToEvent(i, 5);
  }
  function focusSearch() {
    if (!['map2d', 'globe3d'].includes(state.view)) switchView('map2d');
    if (window.innerWidth <= 900) document.body.classList.add('filters-open');
    $('eventSearch').scrollIntoView({ block: 'nearest' });
    searchInput.focus(); searchInput.select();
  }
  $('searchOpenBtn').addEventListener('click', focusSearch);

  // ===========================================================
  // "Strongest in the current selection" + active filter summary
  // ===========================================================
  function topN(k) {
    const best = [];
    for (const i of filteredIdx) {
      if (best.length < k) { best.push(i); best.sort((a, b) => EQ.mw[b] - EQ.mw[a]); }
      else if (EQ.mw[i] > EQ.mw[best[k - 1]]) { best[k - 1] = i; best.sort((a, b) => EQ.mw[b] - EQ.mw[a]); }
    }
    return best;
  }
  function renderTopList() {
    const ol = $('topList');
    const top = topN(7);
    ol.innerHTML = top.length
      ? top.map(i => `<li class="ev-row" data-i="${i}" tabindex="0">${eventRowHtml(i)}</li>`).join('')
      : '<li class="sr-empty">В выборке нет событий — ослабьте фильтры.</li>';
  }
  $('topList').addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) pickEvent(+li.dataset.i); });
  $('topList').addEventListener('keydown', e => { if (e.key === 'Enter') { const li = e.target.closest('[data-i]'); if (li) pickEvent(+li.dataset.i); } });

  function activeFilterList() {
    const f = [];
    const offCats = [0, 1, 2, 3, 4].filter(c => !state.activeCats.has(c));
    if (offCats.length) f.push({ key: 'cats', label: 'Сила: ' + ([0, 1, 2, 3, 4].filter(c => state.activeCats.has(c)).map(c => CAT_RANGE[c]).join(', ') || 'ничего') });
    const depthNames = { shallow: 'до 70 км', mid: '70–300 км', deep: '>300 км' };
    if (state.activeDepths.size < 3) f.push({ key: 'depth', label: 'Глубина: ' + ([...state.activeDepths].map(d => depthNames[d]).join(', ') || 'ничего') });
    if (state.yearFrom !== YEAR_MIN || state.yearTo !== YEAR_MAX) f.push({ key: 'years', label: `${state.yearFrom}–${state.yearTo}` });
    if (state.countryQuery.trim()) f.push({ key: 'country', label: state.countryQuery.trim() });
    if (state.tsunamiOnly) f.push({ key: 'tsu', label: 'только цунами' });
    if (state.mechOnly) f.push({ key: 'mech', label: 'только с механизмом' });
    return f;
  }
  function renderActiveFilters() {
    const f = activeFilterList();
    const box = $('activeFilters');
    box.innerHTML = f.map(x => `<button type="button" class="fchip" data-key="${x.key}" title="Убрать фильтр">${esc(x.label)} <span aria-hidden="true">×</span></button>`).join('');
    const badge = $('filterBadge');
    badge.hidden = !f.length; badge.textContent = f.length;
    $('resetAllBtn').disabled = !f.length;
  }
  $('activeFilters').addEventListener('click', e => {
    const b = e.target.closest('.fchip'); if (!b) return;
    clearFilter(b.dataset.key); onFilterChange();
  });
  function clearFilter(key) {
    if (key === 'cats') { state.activeCats = new Set([0, 1, 2, 3, 4]); document.querySelectorAll('#catList input').forEach(cb => { cb.checked = true; }); }
    if (key === 'depth') { state.activeDepths = new Set(['shallow', 'mid', 'deep']); document.querySelectorAll('#depthRow input').forEach(cb => { cb.checked = true; }); }
    if (key === 'years') { stopPlaying(); state.yearFrom = YEAR_MIN; state.yearTo = YEAR_MAX; updateRangeUI(); drawTimelineHist(); }
    if (key === 'country') { state.countryQuery = ''; countrySearch.value = ''; }
    if (key === 'tsu') { state.tsunamiOnly = false; $('tsunamiOnlyFilter').checked = false; }
    if (key === 'mech') { state.mechOnly = false; $('mechOnlyFilter').checked = false; }
  }
  $('resetAllBtn').addEventListener('click', () => {
    ['cats', 'depth', 'years', 'country', 'tsu', 'mech'].forEach(clearFilter);
    onFilterChange(); toast('Фильтры сброшены');
  });

  // ---------- CSV export ----------
  $('exportCsvBtn').addEventListener('click', () => {
    const head = ['isc_id', 'date', 'lat', 'lon', 'depth_km', 'mw', 'category', 'country', 'tsunami', 'felt_radius_km', 'strong_radius_km', 'cities_in_zone', 'population_in_zone'];
    const q = v => { const s = String(v); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const rows = [head.join(',')];
    const idx = filteredIdx.slice().sort((a, b) => (EQ.t[a] < EQ.t[b] ? -1 : EQ.t[a] > EQ.t[b] ? 1 : 0));
    for (const i of idx) rows.push([EQ.id[i], EQ.t[i], EQ.lat[i], EQ.lon[i], EQ.dep[i], EQ.mw[i], CAT_SHORT[EQ.cat[i]], countryOf(i), EQ.tsu[i] ? 1 : 0, Math.round(EQ.rf[i]), Math.round(EQ.rs[i]), EQ.tac[i], EQ.tap[i]].map(q).join(','));
    const blob = new Blob(['﻿' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `earthquakes_${state.yearFrom}-${state.yearTo}_${idx.length}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast(`Скачано событий: ${fmtInt(idx.length)}`);
  });

  // ---------- hook into filter changes ----------
  const _onFilterChange = onFilterChange;
  onFilterChange = function () {
    _onFilterChange();
    renderTopList(); renderActiveFilters();
    const rc = $('rangeCount'); if (rc) rc.textContent = `${fmtInt(filteredIdx.length)} ${plural(filteredIdx.length, 'событие', 'события', 'событий')}`;
  };

  // ===========================================================
  // Timeline: year ticks + playback speed
  // ===========================================================
  function renderAxis() {
    const span = YEAR_MAX - YEAR_MIN + 1;
    let html = '';
    for (let y = Math.ceil(YEAR_MIN / 5) * 5; y <= YEAR_MAX; y += 5) {
      html += `<span style="left:${((y - YEAR_MIN + 0.5) / span * 100).toFixed(3)}%">${y}</span>`;
    }
    $('timelineAxis').innerHTML = html;
  }
  renderAxis();

  function tick() {
    state.playCursor += 1;
    if (state.playCursor > state.yearTo) state.playCursor = state.yearFrom;
    updateRangeUI(); drawTimelineHist();
    onFilterChange();
  }
  document.querySelectorAll('.speed button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.speed button').forEach(x => x.classList.toggle('active', x === b));
    window.PLAY_SPEED_MS = +b.dataset.speed;
    if (state.playing) { clearInterval(playTimer); playTimer = setInterval(tick, window.PLAY_SPEED_MS); }
  }));

  // ===========================================================
  // Keyboard shortcuts
  // ===========================================================
  const VIEWS = ['map2d', 'globe3d', 'risk', 'kz3d', 'city'];
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); focusSearch(); }
      return;
    }
    if (e.key === 'Escape') {
      const open = document.querySelector('.modal-backdrop.open');
      if (open) { open.classList.remove('open'); try { localStorage.setItem('atlasGuideSeen', '1'); } catch (x) {} return; }
      if (drawer.classList.contains('open')) { closeDetail(); clearHash(); return; }
      document.body.classList.remove('filters-open');
      return;
    }
    if (isTyping(document.activeElement)) return;
    if (e.key === '/') { e.preventDefault(); focusSearch(); }
    else if (e.key === '?') { $('guideModal').classList.add('open'); }
    else if (/^[1-5]$/.test(e.key)) { switchView(VIEWS[+e.key - 1]); }
    else if (e.key === ' ' && ['map2d', 'globe3d'].includes(state.view) && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); $('playBtn').click(); }
    else if ((e.key === '+' || e.key === '=') && state.view === 'map2d') zoomCenter(1.5);
    else if ((e.key === '-' || e.key === '_') && state.view === 'map2d') zoomCenter(1 / 1.5);
    else if (e.key === '0' && state.view === 'map2d') zoomReset();
  });

  // ---------- after switching tabs: keep the active tab visible, redraw the timeline
  // (it is hidden on 3D tabs, so a window resize there leaves it 0 px wide) ----------
  document.querySelectorAll('.viewtab').forEach(b => b.addEventListener('click', () => {
    b.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    if (['map2d', 'globe3d'].includes(b.dataset.view)) requestAnimationFrame(() => { drawTimelineHist(); updateRangeUI(); });
  }));

  // ---------- click on the timeline track moves the nearest handle ----------
  $('timelineHist').addEventListener('click', e => {
    const r = rangeSlider.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const y = Math.min(YEAR_MAX, YEAR_MIN + Math.floor(pct * (YEAR_MAX - YEAR_MIN + 1)));
    stopPlaying();
    if (Math.abs(y - state.yearFrom) <= Math.abs(y - state.yearTo)) state.yearFrom = Math.min(y, state.yearTo);
    else state.yearTo = Math.max(y, state.yearFrom);
    updateRangeUI(); drawTimelineHist(); onFilterChange();
  });
  $('timelineHist').style.cursor = 'pointer';

  // ---------- init ----------
  onFilterChange();
  if (location.hash) applyHash();
})();
