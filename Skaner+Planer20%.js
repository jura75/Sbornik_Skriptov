javascript:(function(){
  if (typeof game_data === 'undefined') {
    alert('Откройте игру Война Племен!');
    return;
  }

  $('#twVillageActionPopup').remove();

  if (typeof window.twLib === 'undefined') {
    window.twLib = {
      queues: null,
      init: function () { if (this.queues === null) this.queues = this.queueLib.createQueues(5); },
      queueLib: {
        maxAttempts: 3,
        Item: function (action, arg, promise = null) { this.action = action; this.arguments = arg; this.promise = promise; this.attempts = 0; },
        Queue: function () {
          this.list = []; this.working = false; this.length = 0;
          this.doNext = function () {
            let item = this.dequeue(), self = this;
            if (item.action === 'openWindow') {
              window.open(...item.arguments).addEventListener('DOMContentLoaded', function () { self.start(); });
            } else {
              $[item.action](...item.arguments).done(function () { item.promise.resolve.apply(null, arguments); self.start(); })
                .fail(function () { item.attempts += 1; if (item.attempts < twLib.queueLib.maxAttempts) self.enqueue(item, true); else item.promise.reject.apply(null, arguments); self.start(); });
            }
          };
          this.start = function () { if (this.length) { this.working = true; this.doNext(); } else this.working = false; };
          this.dequeue = function () { this.length -= 1; return this.list.shift(); };
          this.enqueue = function (item, front = false) { (front) ? this.list.unshift(item) : this.list.push(item); this.length += 1; if (!this.working) this.start(); };
        },
        createQueues: function (amount) { let arr = []; for (let i = 0; i < amount; i++) arr[i] = new twLib.queueLib.Queue(); return arr; },
        addItem: function (item) { let least = twLib.queues.map(q => q.length).reduce((n, c) => (c < n) ? c : n, 0); twLib.queues[least].enqueue(item); },
        orchestrator: function (type, arg) { let p = $.Deferred(); twLib.queueLib.addItem(new twLib.queueLib.Item(type, arg, p)); return p; }
      },
      ajax: function () { return twLib.queueLib.orchestrator('ajax', arguments); },
      get: function () { return twLib.queueLib.orchestrator('get', arguments); },
      post: function () { return twLib.queueLib.orchestrator('post', arguments); },
      openWindow: function () { twLib.queueLib.addItem(new twLib.queueLib.Item('openWindow', arguments)); }
    };
    window.twLib.init();
  }

  if (typeof window.LZString === 'undefined') {
    window.LZString = function () {
      var r = String.fromCharCode;
      var i = {
        compressToUTF16: function (o) { return null == o ? '' : i._compress(o, 15, function (o) { return r(o + 32); }) + ' '; },
        decompressFromUTF16: function (r) { return null == r ? '' : '' == r ? null : i._decompress(r.length, 16384, function (o) { return r.charCodeAt(o) - 32; }); },
        _compress: function (r, o, n) {
          if (null == r) return '';
          var e, t, i, s = {}, u = {}, a = '', p = '', c = '', l = 2, f = 3, h = 2, d = [], m = 0, v = 0;
          for (i = 0; i < r.length; i += 1) if (a = r.charAt(i), Object.prototype.hasOwnProperty.call(s, a) || (s[a] = f++, u[a] = !0), p = c + a, Object.prototype.hasOwnProperty.call(s, p)) c = p; else {
            if (Object.prototype.hasOwnProperty.call(u, c)) {
              if (c.charCodeAt(0) < 256) { for (e = 0; e < h; e++) m <<= 1, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++; for (t = c.charCodeAt(0), e = 0; e < 8; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1; }
              else { for (t = 1, e = 0; e < h; e++) m <<= 1, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t = 0; for (t = c.charCodeAt(0), e = 0; e < 16; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1; }
              0 == --l && (l = Math.pow(2, h), h++), delete u[c];
            } else for (t = s[c], e = 0; e < h; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
            0 == --l && (l = Math.pow(2, h), h++), s[p] = f++, c = String(a);
          }
          if ('' !== c) {
            if (Object.prototype.hasOwnProperty.call(u, c)) {
              if (c.charCodeAt(0) < 256) { for (e = 0; e < h; e++) m <<= 1, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++; for (t = c.charCodeAt(0), e = 0; e < 8; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1; }
              else { for (t = 1, e = 0; e < h; e++) m <<= 1, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t = 0; for (t = c.charCodeAt(0), e = 0; e < 16; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1; }
              0 == --l && (l = Math.pow(2, h), h++), delete u[c];
            } else for (t = s[c], e = 0; e < h; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
            0 == --l && (l = Math.pow(2, h), h++);
          }
          for (t = 2, e = 0; e < h; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
          for (; ;) { if (m <<= 1, v == o - 1) { d.push(n(m)); break; } v++; }
          return d.join('');
        },
        _decompress: function (o, n, e) {
          var t, i, s, u, a, p, c, l = [], f = 4, h = 4, d = 3, m = '', v = [], g = {val: e(0), position: n, index: 1};
          for (t = 0; t < 3; t += 1) l[t] = t;
          for (s = 0, a = Math.pow(2, 2), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1;
          switch (s) {
            case 0: for (s = 0, a = Math.pow(2, 8), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1; c = r(s); break;
            case 1: for (s = 0, a = Math.pow(2, 16), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1; c = r(s); break;
            case 2: return '';
          }
          for (l[3] = c, i = c, v.push(c); ;) {
            if (g.index > o) return '';
            for (s = 0, a = Math.pow(2, d), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1;
            switch (c = s) {
              case 0: for (s = 0, a = Math.pow(2, 8), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1; l[h++] = r(s), c = h - 1, f--; break;
              case 1: for (s = 0, a = Math.pow(2, 16), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1; l[h++] = r(s), c = h - 1, f--; break;
              case 2: return v.join('');
            }
            if (0 == f && (f = Math.pow(2, d), d++), l[c]) m = l[c]; else { if (c !== h) return null; m = i + i.charAt(0); }
            v.push(m), l[h++] = i + m.charAt(0), i = m, 0 == --f && (f = Math.pow(2, d), d++);
          }
        }
      };
      return i;
    }();
  }

  const version = 'v1.4.5 (Readable Buttons + Scroll-Safe + Mail Sender)';
  let storedVillageList = {};
  const coordinateRegex = /\d{1,3}\|\d{1,3}/g;
  const UNIT_SPEEDS_MIN_PER_FIELD = { snob: 35, ram: 30, axe: 18, light: 10 };

  function parseNum(val, fallback = 0) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
    const n = parseFloat(String(val ?? '').trim().replace(',', '.').replace(/\s+/g, ''));
    return Number.isFinite(n) ? n : fallback;
  }
  function formatPoints(num) { return Math.round(parseNum(num, 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function escapeHtml(str) { return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function normalizeNameKey(name) { return String(name || '').trim().toLowerCase(); }

  function copyToClipboard(text, successMsg) {
    if (!text) return alert('План пуст!');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => { if (successMsg) alert(successMsg); }).catch(() => fallbackCopy(text, successMsg));
    } else fallbackCopy(text, successMsg);
  }
  function fallbackCopy(text, successMsg) {
    let ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    if (successMsg) alert(successMsg);
  }

  const overridesKey = `tw_scanner_overrides_${game_data.world}`;
  function loadOverrides() { try { return JSON.parse(localStorage.getItem(overridesKey) || '{}') || {}; } catch (e) { return {}; } }
  function saveOverrides(mapObj) { localStorage.setItem(overridesKey, JSON.stringify(mapObj || {})); }

  function parseWorldConfigXml(xmlText) {
    let cfg = { ratio: 20, ratioDays: 0, speed: null, unitSpeed: null };
    if (!xmlText) return cfg;
    try {
      let doc = new DOMParser().parseFromString(xmlText, 'text/xml');
      let r = parseNum(doc.querySelector('config > ratio, ratio')?.textContent, 0);
      if (r > 0) cfg.ratio = r;
      cfg.ratioDays = parseInt(doc.querySelector('config > ratio_days, ratio_days')?.textContent || '0', 10) || 0;
      cfg.speed = doc.querySelector('config > speed, speed')?.textContent?.trim() || null;
      cfg.unitSpeed = doc.querySelector('config > unit_speed, unit_speed')?.textContent?.trim() || null;
    } catch (e) {}
    return cfg;
  }

  function getEffectiveRatioFactor(mode, customRatioVal, worldCfg) {
    if (mode === 'auto') return (worldCfg && worldCfg.ratio > 0) ? worldCfg.ratio : 20;
    if (mode === '20_1') return 20;
    if (mode === 'custom_ratio') return Math.max(1, parseNum(customRatioVal, 20));
    return Infinity;
  }

  function getAttackWindowRange(points, mode, customRatioVal, casualPctVal, worldCfg) {
    points = parseNum(points, 0);
    if (mode === 'off') return { min: 0, max: Infinity };
    if (mode === 'casual') {
      const pct = Math.max(0, parseNum(casualPctVal, 20)) / 100;
      return { min: Math.ceil(points * (1 - pct)), max: Math.floor(points * (1 + pct)) };
    }
    const f = getEffectiveRatioFactor(mode, customRatioVal, worldCfg);
    return isFinite(f) ? { min: Math.ceil(points / f), max: points * f } : { min: 0, max: Infinity };
  }

  function canAttackCasualSymmetric(ownPts, enemyPts, casualPctVal) {
    ownPts = parseNum(ownPts, 0); enemyPts = parseNum(enemyPts, 0);
    if (ownPts <= 0 || enemyPts <= 0) return false;
    const pct = Math.max(0, parseNum(casualPctVal, 20)) / 100;
    return Math.max(ownPts, enemyPts) <= Math.floor(Math.min(ownPts, enemyPts) * (1 + pct));
  }

  function canAttackByRatio(ownPoints, enemyPoints, mode, customRatioVal, casualPctVal, ratioDir, worldCfg) {
    if (mode === 'off') return true;
    ownPoints = parseNum(ownPoints, 0); enemyPoints = parseNum(enemyPoints, 0);
    if (ownPoints <= 0 || enemyPoints <= 0) return false;
    if (mode === 'casual') return canAttackCasualSymmetric(ownPoints, enemyPoints, casualPctVal);
    const fwd = getAttackWindowRange(ownPoints, mode, customRatioVal, casualPctVal, worldCfg);
    const okFwd = enemyPoints >= fwd.min && enemyPoints <= fwd.max;
    if (ratioDir === 'both') {
      const rev = getAttackWindowRange(enemyPoints, mode, customRatioVal, casualPctVal, worldCfg);
      return okFwd && ownPoints >= rev.min && ownPoints <= rev.max;
    }
    return okFwd;
  }

  let globalDraggingState = { isDragging: false, targetWin: null, startX: 0, startY: 0, startLeft: 0, startTop: 0 };
  let globalResizingState = { isResizing: false, targetWin: null, resizeDir: '', startX: 0, startY: 0, startWidth: 0, startHeight: 0, startLeft: 0, startTop: 0 };

  if (!window._globalWindowEngineInitialized) {
    window._globalWindowEngineInitialized = true;
    document.addEventListener('mousemove', (e) => {
      if (globalDraggingState.isDragging && globalDraggingState.targetWin) {
        globalDraggingState.targetWin.style.left = `${globalDraggingState.startLeft + (e.clientX - globalDraggingState.startX)}px`;
        globalDraggingState.targetWin.style.top = `${globalDraggingState.startTop + (e.clientY - globalDraggingState.startY)}px`;
      }
      if (globalResizingState.isResizing && globalResizingState.targetWin) {
        const w = globalResizingState.targetWin, dx = e.clientX - globalResizingState.startX, dy = e.clientY - globalResizingState.startY, dir = globalResizingState.resizeDir;
        if (dir.includes('right')) { w.style.width = `${Math.max(500, globalResizingState.startWidth + dx)}px`; w.style.maxWidth = 'none'; }
        if (dir.includes('bottom')) { w.style.height = `${Math.max(450, globalResizingState.startHeight + dy)}px`; w.style.maxHeight = 'none'; }
        if (dir.includes('left')) { const nw = globalResizingState.startWidth - dx; if (nw >= 500) { w.style.width = `${nw}px`; w.style.left = `${globalResizingState.startLeft + dx}px`; w.style.maxWidth = 'none'; } }
        if (dir.includes('top')) { const nh = globalResizingState.startHeight - dy; if (nh >= 450) { w.style.height = `${nh}px`; w.style.top = `${globalResizingState.startTop + dy}px`; w.style.maxHeight = 'none'; } }
      }
    });
    document.addEventListener('mouseup', () => { globalDraggingState.isDragging = false; globalDraggingState.targetWin = null; globalResizingState.isResizing = false; globalResizingState.targetWin = null; });
  }

  function makeWindowInteractive(windowElemId, headerElemId) {
    const $w = $(`#${windowElemId}`), $h = $(`#${headerElemId}`);
    if (!$w.length || !$h.length) return;
    const winDom = $w.get(0);
    $h.off('mousedown').on('mousedown', (e) => {
      if (['BUTTON', 'INPUT', 'LABEL', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      globalDraggingState = { isDragging: true, targetWin: winDom, startX: e.clientX, startY: e.clientY, startLeft: winDom.getBoundingClientRect().left, startTop: winDom.getBoundingClientRect().top };
      e.preventDefault();
    });
    $w.find('.resize-handle').off('mousedown').on('mousedown', (e) => {
      const r = winDom.getBoundingClientRect();
      globalResizingState = { isResizing: true, targetWin: winDom, resizeDir: e.target.className.replace('resize-handle ', ''), startX: e.clientX, startY: e.clientY, startWidth: r.width, startHeight: r.height, startLeft: r.left, startTop: r.top };
      e.stopPropagation(); e.preventDefault();
    });
  }

  function bindNativeVillageContext() {
    try {
      if (window.VillageContext && typeof window.VillageContext.init === 'function') window.VillageContext.init();
      if (window.UI && typeof window.UI.ToolTip === 'function') window.UI.ToolTip('#twScanResults [title]');
    } catch (e) {}
  }

  const loadVillageData = () => {
    const settings = JSON.parse(localStorage.getItem(`village_list_settings_${game_data.world}`)) ?? {lastCheckedAt: null, villages: {}};
    if (!settings.lastCheckedAt || Math.abs(new Date().getTime() - new Date(settings.lastCheckedAt).getTime()) / 36e5 > 1) {
      twLib.get({
        url: location.origin + '/map/village.txt',
        success: function (villages) {
          storedVillageList = villages.match(/[^\r\n]+/g).map(v => { const [id, name, x, y, player_id] = v.split(','); return {id, name, player_id, coordinates: `${x}|${y}`}; });
          localStorage.setItem(`village_list_settings_${game_data.world}`, JSON.stringify({ lastCheckedAt: new Date(), villages: LZString.compressToUTF16(JSON.stringify(storedVillageList)) }));
          $("#twCacheCount").text(Object.keys(storedVillageList).length);
        }
      });
    } else {
      try { storedVillageList = JSON.parse(LZString.decompressFromUTF16(settings.villages)) || {}; } catch (e) { storedVillageList = {}; }
    }
  };
  loadVillageData();

  $('#twAdvancedScannerWin').remove();

  const g = (k, d='') => localStorage.getItem(`tw_scanner_${k}_${game_data.world}`) ?? d;
  const gb = (k, d=true) => localStorage.getItem(`tw_scanner_${k}_${game_data.world}`) === null ? d : localStorage.getItem(`tw_scanner_${k}_${game_data.world}`) === 'true';

  window.twWorldConfig = { ratio: 20, ratioDays: 0, speed: null, unitSpeed: null };
  function pad2(n) { return String(n).padStart(2, '0'); }
  function pad3(n) { return String(n).padStart(3, '0'); }

  function parseArrivalDate(str) {
    if (!str) return null;
    let m = str.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})(?:[.,](\d{1,3}))?$/);
    if (m) {
      let d = new Date(parseInt(m[3],10), parseInt(m[2],10)-1, parseInt(m[1],10), parseInt(m[4],10), parseInt(m[5],10), parseInt(m[6],10), m[7] ? parseInt(m[7].padEnd(3,'0'),10) : 0);
      return isNaN(d.getTime()) ? null : d;
    }
    let iso = new Date(str); return isNaN(iso.getTime()) ? null : iso;
  }
  function formatArrivalDate(d) {
    if (!d || isNaN(d.getTime())) return '';
    return `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}.${pad3(d.getMilliseconds())}`;
  }
  function formatDurationMs(ms) {
    if (ms < 0) ms = 0;
    let s = Math.floor(ms / 1000);
    return `${pad2(Math.floor(s/3600))}:${pad2(Math.floor((s%3600)/60))}:${pad2(s%60)}`;
  }
  function randomMs(minMs, maxMs) {
    let a = Math.max(0, Math.min(999, parseInt(minMs,10)||0)), b = Math.max(0, Math.min(999, parseInt(maxMs,10)||999));
    if (a > b) [a,b] = [b,a];
    return Math.floor(Math.random()*(b-a+1))+a;
  }
  function getDefaultArrivalStr() {
    let saved = g('arrival_global','');
    if (saved) return saved;
    let d = new Date(Date.now() + 3600*1000); d.setMilliseconds(0);
    return formatArrivalDate(d);
  }

  let panelHtml = `
  <div id="twAdvancedScannerWin" style="position:fixed; top:40px; left:60px; z-index:99999; background:#f4e4bc; border:2px solid #7d510f; width:980px; height:870px; box-shadow:0 0 15px rgba(0,0,0,0.5); display:flex; flex-direction:column; border-radius:6px; font-family:Verdana; font-size:11px;">
      <div class="resize-handle resize-top" style="position:absolute; top:-8px; left:0; right:0; height:16px; cursor:n-resize; z-index:999999;"></div>
      <div class="resize-handle resize-bottom" style="position:absolute; bottom:-8px; left:0; right:0; height:16px; cursor:s-resize; z-index:999999;"></div>
      <div class="resize-handle resize-left" style="position:absolute; top:0; bottom:0; left:-8px; width:16px; cursor:w-resize; z-index:999999;"></div>
      <div class="resize-handle resize-right" style="position:absolute; top:0; bottom:0; right:-8px; width:16px; cursor:e-resize; z-index:999999;"></div>
      <div class="resize-handle resize-top-left" style="position:absolute; top:-8px; left:-8px; width:22px; height:22px; cursor:nw-resize; z-index:1000000;"></div>
      <div class="resize-handle resize-top-right" style="position:absolute; top:-8px; right:-8px; width:22px; height:22px; cursor:ne-resize; z-index:1000000;"></div>
      <div class="resize-handle resize-bottom-left" style="position:absolute; bottom:-8px; left:-8px; width:22px; height:22px; cursor:sw-resize; z-index:1000000;"></div>
      <div class="resize-handle resize-bottom-right" style="position:absolute; bottom:-8px; right:-8px; width:22px; height:22px; cursor:se-resize; z-index:1000000;"></div>

      <div id="twScannerHeader" style="background:linear-gradient(to bottom, #f4e4bc 0%, #e3c696 100%); border-bottom:1px solid #7d510f; padding:8px 10px; display:flex; justify-content:space-between; align-items:center; cursor:move; user-select:none; flex-shrink:0;">
          <h3 style="margin:0; color:#5b3511; font-size:14px;">🎯 🤡Сканер + Планер20%-Код <small style="font-size:10px; color:darkblue">(${version})</small></h3>
          <button class="btn btn-default" onclick="$('#twAdvancedScannerWin').remove(); $('#twVillageActionPopup').remove();" style="padding:2px 6px; font-weight:bold; background:#d9534f; color:#fff; border:1px solid #b52b27; cursor:pointer;">✕</button>
      </div>

      <div style="padding:10px; flex-grow:1; overflow:hidden; display:flex; flex-direction:column; gap:7px;">
          <div style="background:#fff8e8; border:1px solid #d8c29d; padding:6px 10px; border-radius:4px; display:flex; gap:10px; align-items:center; flex-wrap:wrap; justify-content:space-between; flex-shrink:0;">
              <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
                  <span>Кэш деревень: <b id="twCacheCount" style="color:#8c6723;">${Object.keys(storedVillageList).length}</b></span>
                  <label style="cursor:pointer; font-weight:bold; color:#000;"><input type="checkbox" id="twSelectAllCheckbox"> Выбрать все</label>
                  <label style="cursor:pointer; color:#b71c1c;"><input type="checkbox" id="twHideReservations" ${gb('hidereservations',false)?'checked':''}> Убрать бронь</label>
                  <label style="cursor:pointer; color:#7d0f0f;"><input type="checkbox" id="twNobleSearch" ${gb('noblesearch',true)?'checked':''}> Поиск атак дворянином</label>
                  <label style="cursor:pointer; font-weight:bold; color:#5b3511;"><input type="checkbox" id="twFetchCmds" ${gb('fetchcmds',true)?'checked':''}> Приказы</label>
                  <label style="cursor:pointer; color:#2e7d32;"><input type="checkbox" id="twShowAttacks" ${gb('attacks',true)?'checked':''}> 🟢 Атаки</label>
                  <label style="cursor:pointer; color:#1565c0;"><input type="checkbox" id="twShowSupports" ${gb('supports',true)?'checked':''}> 🔵 Подкреп</label>
                  <label style="cursor:pointer; color:#b71c1c;"><input type="checkbox" id="twShowReturns" ${gb('returns',true)?'checked':''}> 🟠 Возвраты</label>
              </div>
              <button id="twClearInputsBtn" style="background:#d9534f; color:#fff; border:1px solid #b52b27; padding:2px 8px; cursor:pointer; font-size:10px; font-weight:bold;">🗑️ Очистить выбор</button>
          </div>

          <div style="background:#e9f5e9; border:1px solid #81c784; padding:5px 10px; border-radius:4px; display:flex; gap:8px; align-items:center; flex-wrap:wrap; flex-shrink:0;">
              <label style="cursor:pointer; color:#1b5e20; font-weight:bold;"><input type="checkbox" id="twRatioEnabled" ${gb('ratio_en',true)?'checked':''}> Фильтр соотношений</label>
              <select id="twRatioMode" style="padding:2px 6px; font-size:11px; font-weight:bold;">
                  <option value="casual" ${g('ratiomode','casual')==='casual'?'selected':''}>Казуал (±% от очков)</option>
                  <option value="auto" ${g('ratiomode','casual')==='auto'?'selected':''}>Авто из настроек мира</option>
                  <option value="20_1" ${g('ratiomode','casual')==='20_1'?'selected':''}>20 к 1 (Стандарт)</option>
                  <option value="custom_ratio" ${g('ratiomode','casual')==='custom_ratio'?'selected':''}>Свой коэфф. (X к 1)</option>
                  <option value="off" ${g('ratiomode','casual')==='off'?'selected':''}>Без лимита</option>
              </select>
              <select id="twRatioDir" style="padding:2px 6px; font-size:11px;">
                  <option value="both" ${g('ratiodir','both')==='both'?'selected':''}>Симметрично (Casual)</option>
                  <option value="one_way" ${g('ratiodir','both')==='one_way'?'selected':''}>В одну сторону (свой → враг)</option>
              </select>
              <div id="twCustomRatioBox" style="display:${g('ratiomode','casual')==='custom_ratio'?'flex':'none'}; align-items:center; gap:4px;">
                  <input type="text" id="twCustomRatio" value="${escapeHtml(g('customratio','20'))}" style="width:48px; padding:2px; text-align:center;"> <span>к 1</span>
              </div>
              <div id="twCasualPctBox" style="display:${g('ratiomode','casual')==='casual'?'flex':'none'}; align-items:center; gap:4px;">
                  <span>±</span> <input type="text" id="twCasualPct" value="${escapeHtml(g('casualpct','20'))}" style="width:48px; padding:2px; text-align:center;"> <span>%</span>
              </div>
              <label style="cursor:pointer; color:#1b5e20; font-size:10px;"><input type="checkbox" id="twShowUnpaired" ${gb('showunpaired',false)?'checked':''}> Показывать «нет пары»</label>
              <span style="font-size:10px; color:#2e7d32;">Защита новичка: <input type="number" id="twBpThreshold" value="${escapeHtml(g('bpthreshold','1500'))}" min="0" step="100" style="width:60px; padding:1px 3px; text-align:center;"></span>
              <button id="twApplyRatioBtn" style="background:#2e7d32; color:#fff; border:1px solid #1b5e20; padding:2px 8px; cursor:pointer; font-size:10px; font-weight:bold; border-radius:3px;">Применить к списку</button>
              <span id="twRatioInfo" style="font-size:10px; color:#1b5e20;"></span>
          </div>

          <div id="twWorldConfigBar" style="background:#fff8e1; border:1px solid #e0c070; padding:4px 8px; border-radius:4px; font-size:10px; color:#5b3511; flex-shrink:0;">
              Клик по игроку в «Выбор игрока» <b>подтягивает все его деревни</b> (в обход лимита дистанции и фильтров войск), переключает цель на него и ставит галочки. Кнопка <b>+</b> добавляет его к уже выбранным.
          </div>

          <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; background:#f1e3c8; border:1px solid #c8b18a; padding:6px 10px; border-radius:4px; flex-shrink:0;">
              <label style="cursor:pointer; color:#7d0f0f; font-weight:bold;"><input type="checkbox" id="twUseTribeTroops" ${gb('usetribetroops',false)?'checked':''}> Авто-подтяжка войск (members_defense)</label>
              <div style="border-left:1px solid #bfa57b; height:16px; margin:0 2px;"></div>
              <label style="cursor:pointer; color:#5b3511; font-weight:bold;"><input type="checkbox" id="twFilterOff" ${gb('filteroff',false)?'checked':''}> Искать офф</label>
              <div style="display:flex; align-items:center; gap:4px;"><span style="font-size:10px;">Мин. топоров:</span><input type="number" id="twMinAxes" value="${escapeHtml(g('minaxes','4000'))}" style="width:60px; padding:2px; text-align:center;" min="0"></div>
              <div style="border-left:1px solid #bfa57b; height:16px; margin:0 2px;"></div>
              <label style="cursor:pointer; color:#5b3511; font-weight:bold;"><input type="checkbox" id="twFilterNoble" ${gb('filternoble',false)?'checked':''}> Искать дворов</label>
              <div style="display:flex; align-items:center; gap:4px;"><span style="font-size:10px;">Мин. дворов:</span><input type="number" id="twMinNobles" value="${escapeHtml(g('minnobles','1'))}" style="width:40px; padding:2px; text-align:center;" min="1" max="10"></div>
          </div>

          <div style="display:flex; gap:8px; flex-shrink:0;">
              <div style="flex:1;"><label><b>Враги (ники или племена через запятую):</b></label><br><input type="text" id="twEnemyInput" value="${escapeHtml(g('enemy',''))}" style="width:100%; padding:3px;"></div>
              <div style="flex:1;"><label><b>Свои (ники или племена через запятую):</b></label><br><input type="text" id="twOwnInput" value="${escapeHtml(g('own',''))}" style="width:100%; padding:3px;"></div>
          </div>

          <div style="display:flex; gap:8px; flex-shrink:0;">
              <div style="flex:1;"><label><b>Топ ближайших своих (строк в плане):</b></label><br><input type="number" id="twTopLimit" value="${escapeHtml(g('top','3'))}" min="1" max="50" style="width:100%; padding:3px;"></div>
              <div style="flex:1;"><label><b>Макс. расстояние (клеток):</b></label><br><input type="number" id="twMaxDist" value="${escapeHtml(g('maxdist',''))}" placeholder="без лимита" style="width:100%; padding:3px;"></div>
          </div>

          <div style="background:#efe4ca; border:1px solid #b59867; padding:5px 10px; border-radius:4px; display:flex; gap:8px; align-items:center; flex-wrap:wrap; flex-shrink:0;">
              <b style="color:#5b3511;">⏱️ Общий приход:</b>
              <input type="text" id="twGlobalArrivalInput" value="${escapeHtml(getDefaultArrivalStr())}" placeholder="ДД.ММ.ГГГГ ЧЧ:ММ:СС.mmm" style="width:185px; padding:2px 5px; font-family:monospace; font-size:11px;">
              <span style="font-size:10px;">Скорость:</span>
              <select id="twSpeedUnitSelect" style="padding:2px; font-size:11px;">
                  <option value="auto" ${g('speed_unit','auto')==='auto'?'selected':''}>Авто (двор/таран)</option>
                  <option value="snob" ${g('speed_unit','auto')==='snob'?'selected':''}>Двор (35м/п)</option>
                  <option value="ram" ${g('speed_unit','auto')==='ram'?'selected':''}>Таран (30м/п)</option>
                  <option value="axe" ${g('speed_unit','auto')==='axe'?'selected':''}>Топор (18м/п)</option>
                  <option value="light" ${g('speed_unit','auto')==='light'?'selected':''}>ЛК (10м/п)</option>
              </select>
              <span style="font-size:10px;">Рандом мс:</span>
              <input type="number" id="twMsMin" value="${escapeHtml(g('ms_min','0'))}" min="0" max="999" style="width:48px; padding:2px; text-align:center;">
              <span>..</span>
              <input type="number" id="twMsMax" value="${escapeHtml(g('ms_max','999'))}" min="0" max="999" style="width:48px; padding:2px; text-align:center;">
              <button id="twApplyGlobalArrivalBtn" style="background:#5b3511; color:#fff; border:1px solid #3a2007; padding:2px 8px; cursor:pointer; font-size:10px; font-weight:bold; border-radius:3px;">🎲 Применить ко всем</button>
          </div>

          <div style="display:flex; gap:6px; align-items:center; flex-shrink:0;">
              <label style="display:flex; align-items:center; gap:4px; background:#fff8e8; border:1px solid #7d0f0f; padding:5px 8px; border-radius:3px; cursor:pointer; font-weight:bold; color:#7d0f0f; white-space:nowrap; user-select:none;"><input type="checkbox" id="twSelectEnemiesOnlyChk" style="margin:0; cursor:pointer;"> Все враги</label>
              <button id="twStartScanBtn" style="flex:2; background:#7d0f0f; color:#fff; border:1px solid #4a0606; padding:6px; cursor:pointer; font-weight:bold;">🚀 Запустить сканирование</button>
              <button id="twCollectEnemyCoordsBtn" style="flex:2; background:#1565c0; color:#fff; border:1px solid #0d47a1; padding:6px; cursor:pointer; font-weight:bold; display:none;">📍 Собрать координаты</button>
              <button id="twMakePlanBtn" style="flex:2; background:#b26a00; color:#fff; border:1px solid #6b3e00; padding:6px; cursor:pointer; font-weight:bold; display:none;">📋 Составить план</button>
              <button id="twCopyTableBtn" style="flex:2; background:#2e7d32; color:#fff; border:1px solid #1b4e1f; padding:6px; cursor:pointer; font-weight:bold; display:none;">📋 Копировать в Таблицы</button>
          </div>

          <div id="twScanResults" style="background:#fff; border:1px solid #7d510f; padding:8px; flex-grow:1; overflow-y:auto; border-radius:4px;">Настройте цели и нажмите запуск сканирования.</div>

          <div id="twPlanOutputContainer" style="background:#fffde8; border:1px solid #7d510f; padding:8px; display:none; height:250px; flex-shrink:0; flex-direction:column; border-radius:4px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; flex-shrink:0;">
                  <b style="color:#5b3511;">📝 Сформированный план атак (Спойлер + Код):</b>
                  <div style="display:flex; gap:6px;">
                      <button id="twCopyPlanBtn" style="background:#2e7d32; color:#fff; border:1px solid #1b4e1f; padding:3px 10px; cursor:pointer; font-weight:bold; font-size:10px; border-radius:3px;">📋 Копировать план</button>
                      <button id="twClearPlanBtn" style="background:#d9534f; color:#fff; border:1px solid #b52b27; padding:3px 10px; cursor:pointer; font-weight:bold; font-size:10px; border-radius:3px;">🗑️ Очистить</button>
                  </div>
              </div>
              <div id="twPlanBoxesArea" style="flex-grow:1; overflow-y:auto; background:#fff; border:1px solid #d8c29d; padding:6px;"></div>
              <textarea id="twPlanOutputText" style="display:none;"></textarea>
          </div>

          <div id="twEnemyCoordsContainer" style="background:#eef6ff; border:1px solid #1565c0; padding:8px; display:none; height:130px; flex-shrink:0; flex-direction:column; border-radius:4px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; flex-shrink:0;">
                  <b style="color:#0d47a1;">📍 Координаты врага (<span id="twEnemyCoordsCount">0</span>):</b>
                  <div style="display:flex; gap:6px;">
                      <button id="twCopyEnemyCoordsBtn" style="background:#2e7d32; color:#fff; border:1px solid #1b4e1f; padding:3px 10px; cursor:pointer; font-weight:bold; font-size:10px;">📋 Копировать</button>
                      <button id="twClearEnemyCoordsBtn" style="background:#d9534f; color:#fff; border:1px solid #b52b27; padding:3px 10px; cursor:pointer; font-weight:bold; font-size:10px;">🗑️ Очистить</button>
                  </div>
              </div>
              <textarea id="twEnemyCoordsText" style="flex-grow:1; width:100%; box-sizing:border-box; resize:none; background:#fff; border:1px solid #90caf9; padding:6px; font-family:monospace; font-size:11px;"></textarea>
          </div>
      </div>
  </div>`;

  $('body').append(panelHtml);
  makeWindowInteractive('twAdvancedScannerWin', 'twScannerHeader');

  window.scannedEnemyData = [];
  window.twSelectedSourceCoords = new Set();
  window.twPlayerPointsMap = {};
  window.twOwnPlayersList = [];
  window.twPlanMailPayloads = {};
  window.twPlayersMap = {};
  window.twPickedPlayersByTarget = {};
  window.twAutoCheckPlayersByTarget = {};

  $('#twRatioMode').on('change', function() {
    let val = $(this).val();
    $('#twCustomRatioBox').css('display', val === 'custom_ratio' ? 'flex' : 'none');
    $('#twCasualPctBox').css('display', val === 'casual' ? 'flex' : 'none');
    if (val === 'casual') $('#twRatioDir').val('both');
    saveStateToStorage();
    renderScanResults();
  });

  function buildVillageBbLink(coord) { return `[village]${coord}[/village]`; }
  function getAttackUnitBb(nobleCount) { return (parseInt(nobleCount,10)||0) > 0 ? '[unit]snob[/unit]' : '[unit]ram[/unit]'; }
  function getAttackCount(nobleCount) { let n = parseInt(nobleCount,10)||0; return n > 0 ? n : 1; }
  function getTravelMs(dist, nobles, unitMode) {
    let mode = unitMode || $('#twSpeedUnitSelect').val() || 'auto';
    if (mode === 'auto') mode = (parseInt(nobles,10)||0) > 0 ? 'snob' : 'ram';
    return Math.round((parseFloat(dist)||0) * (UNIT_SPEEDS_MIN_PER_FIELD[mode]||30) * 60 * 1000);
  }
  function computeLaunchAndDuration(dist, nobles, arrivalStr, unitMode) {
    let travelMs = getTravelMs(dist, nobles, unitMode), arrDate = parseArrivalDate(arrivalStr);
    if (!arrDate) return { launchStr: '-', durationStr: formatDurationMs(travelMs), arrivalStr: arrivalStr || '-' };
    return { launchStr: formatArrivalDate(new Date(arrDate.getTime()-travelMs)), durationStr: formatDurationMs(travelMs), arrivalStr: formatArrivalDate(arrDate) };
  }
  function buildPlanTableCode(rows) {
    let t = "[table]\n[**]Враг[||]Тип атаки[||]Кол-во[||]куда[||]Игрок[||]откуда[||]выход[||]в пути[||]приход[||]ссылка[/**]\n";
    rows.forEach(item => {
      let tm = computeLaunchAndDuration(item.dist, item.noble, item.arrival);
      t += `[*][player]${item.enemy}[/player][|]${getAttackUnitBb(item.noble)}[|]${getAttackCount(item.noble)}[|]${buildVillageBbLink(item.toCoord)}[|][player]${item.owner}[/player][|][village]${item.fromCoord}[/village][|]${tm.launchStr}[|]${tm.durationStr}[|]${tm.arrivalStr}[|][url=${item.rallyUrl}]Rally point[/url]\n`;
    });
    return t + "[/table]";
  }

  window.twSendLetterToPlayer = function(ownerName, rowsDataArray) {
    let cleanNick = String(ownerName || '').trim();
    let fullWrappedContent = `Привет! Вот твои цели на добор:\n\n[spoiler=${cleanNick}]\n[code]\n${buildPlanTableCode(rowsDataArray || [])}\n[/code]\n[/spoiler]`;
    let mailWin = window.open(window.location.origin + '/game.php?screen=mail&mode=new', '_blank');
    if (!mailWin) return alert("Браузер заблокировал открытие вкладки!");
    let timer = setInterval(() => {
      if (!mailWin || mailWin.closed) { clearInterval(timer); return; }
      try {
        let doc = mailWin.document, to = doc.querySelector('input[name="to"]'), sub = doc.querySelector('input[name="subject"]'), txt = doc.querySelector('textarea[name="text"]');
        if (to && sub && txt) {
          to.value = cleanNick; sub.value = "добор"; txt.value = fullWrappedContent;
          [to, sub, txt].forEach(el => el.dispatchEvent(new Event('input', { bubbles: true })));
          clearInterval(timer);
        }
      } catch (e) {}
    }, 500);
  };

  function getSourceCoordFromRow($row) { return ($row.attr('data-vcoord') || '').trim() || (($row.text() || '').match(/\d{1,3}\|\d{1,3}/) || [''])[0]; }

  function syncSelectedSourceCoords(explicitSet) {
    let selectedSet = explicitSet instanceof Set ? new Set(explicitSet) : new Set();
    if (!(explicitSet instanceof Set)) {
      $('#twScanResults .own-village-chk:checked').each(function() { let c = getSourceCoordFromRow($(this).closest('[data-vcoord]')); if (c) selectedSet.add(c); });
    }
    window.twSelectedSourceCoords = selectedSet;
    $('#twScanResults > div[data-target-coord]').each(function() {
      $(this).find('.own-village-chk').each(function() {
        let $chk = $(this), $row = $chk.closest('[data-vcoord]'), c = getSourceCoordFromRow($row);
        if (!c) return;
        let checkedHere = $chk.is(':checked');
        if (selectedSet.has(c) && !checkedHere) { $chk.prop('checked', false); $row.hide(); }
        else if (!$row.attr('data-ratio-hidden')) $row.show();
      });
    });
  }

  function saveStateToStorage() {
    const s = (k, v) => localStorage.setItem(`tw_scanner_${k}_${game_data.world}`, v);
    s('enemy', $('#twEnemyInput').val()); s('own', $('#twOwnInput').val()); s('top', $('#twTopLimit').val()); s('maxdist', $('#twMaxDist').val());
    s('fetchcmds', $('#twFetchCmds').is(':checked')); s('attacks', $('#twShowAttacks').is(':checked')); s('supports', $('#twShowSupports').is(':checked')); s('returns', $('#twShowReturns').is(':checked'));
    s('hidereservations', $('#twHideReservations').is(':checked')); s('noblesearch', $('#twNobleSearch').is(':checked')); s('usetribetroops', $('#twUseTribeTroops').is(':checked'));
    s('filteroff', $('#twFilterOff').is(':checked')); s('minaxes', $('#twMinAxes').val()); s('filternoble', $('#twFilterNoble').is(':checked')); s('minnobles', $('#twMinNobles').val());
    s('ratio_en', $('#twRatioEnabled').is(':checked')); s('ratiomode', $('#twRatioMode').val()); s('ratiodir', $('#twRatioDir').val());
    s('customratio', $('#twCustomRatio').val()); s('casualpct', $('#twCasualPct').val()); s('bpthreshold', $('#twBpThreshold').val()); s('showunpaired', $('#twShowUnpaired').is(':checked'));
    s('arrival_global', $('#twGlobalArrivalInput').val()); s('ms_min', $('#twMsMin').val()); s('ms_max', $('#twMsMax').val()); s('speed_unit', $('#twSpeedUnitSelect').val());
  }

  $('#twAdvancedScannerWin input, #twAdvancedScannerWin select').on('input change', function() {
    saveStateToStorage();
    let id = $(this).attr('id');
    if (['twHideReservations','twNobleSearch','twRatioEnabled','twRatioMode','twRatioDir','twCustomRatio','twCasualPct','twBpThreshold','twShowUnpaired'].includes(id)) renderScanResults();
  });

  $('#twApplyRatioBtn').click(() => { $('#twRatioEnabled').prop('checked', true); saveStateToStorage(); renderScanResults(); });

  $('#twApplyGlobalArrivalBtn').click(function() {
    saveStateToStorage();
    let baseDate = parseArrivalDate($('#twGlobalArrivalInput').val());
    if (!baseDate) return alert('Введите корректную дату и время в формате ДД.ММ.ГГГГ ЧЧ:ММ:СС.mmm');
    let minMs = $('#twMsMin').val(), maxMs = $('#twMsMax').val();
    $('#twScanResults .nearby-arrival-input').each(function() { let d = new Date(baseDate.getTime()); d.setMilliseconds(randomMs(minMs, maxMs)); $(this).val(formatArrivalDate(d)); });
  });

  $('#twScanResults').on('change', '.own-village-chk', () => syncSelectedSourceCoords());

  $('#twSelectAllCheckbox').change(function() {
    let c = $(this).is(':checked');
    $('#twScanResults').find('.enemy-village-chk, .own-village-chk:visible').prop('checked', c);
    $('#twSelectEnemiesOnlyChk').prop('checked', c);
    syncSelectedSourceCoords();
  });

  $('#twSelectEnemiesOnlyChk').change(function() {
    let c = $(this).is(':checked');
    $('#twScanResults').find('.enemy-village-chk').prop('checked', c);
    if (!c) $('#twSelectAllCheckbox').prop('checked', false);
    syncSelectedSourceCoords();
  });

  $('#twClearInputsBtn').click(function() {
    window.twSelectedSourceCoords = new Set(); window.twPlanMailPayloads = {}; window.twPickedPlayersByTarget = {}; window.twAutoCheckPlayersByTarget = {};
    $('#twEnemyInput, #twOwnInput, #twMaxDist').val(''); $('#twTopLimit').val('3');
    $('#twScanResults').html('Настройки очищены.');
    $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn, #twPlanOutputContainer, #twEnemyCoordsContainer').hide();
  });

  function getMatchedOwnPlayersForEnemy(enemyItem, mode, dir, customRatio, casualPct, maxDist, ov) {
    if (ov === 'block') return [];
    let list = (window.twOwnPlayersList || []).filter(op => {
      if (mode === 'off' || ov === 'allow') return true;
      return canAttackByRatio(op.points, enemyItem.enemyPoints, mode, customRatio, casualPct, dir, window.twWorldConfig);
    }).map(op => {
      let villages = enemyItem.ownVillagesByPlayer?.[op.id] || [], minDist = Infinity;
      for (let v of villages) {
        let d = Math.sqrt(Math.pow(enemyItem.x - v.x, 2) + Math.pow(enemyItem.y - v.y, 2));
        if (maxDist !== null && d > maxDist) continue;
        if (d < minDist) minDist = d;
      }
      return { id: op.id, name: op.name, points: op.points, minDist: minDist === Infinity ? null : minDist, count: villages.length };
    });
    if (maxDist !== null && mode !== 'off' && ov !== 'allow') list = list.filter(x => x.minDist !== null);
    return list.sort((a,b) => (a.minDist ?? 999999) - (b.minDist ?? 999999));
  }

  function evaluateItemRatio(item) {
    let mode = $('#twRatioMode').val(), dir = $('#twRatioDir').val(), customRatio = $('#twCustomRatio').val(), casualPct = $('#twCasualPct').val();
    let maxDistVal = $('#twMaxDist').val().trim(), maxDist = maxDistVal !== '' ? parseFloat(maxDistVal) : null;
    let ov = loadOverrides()[normalizeNameKey(item.enemyPlayer)] || null;
    let matchedPlayers = getMatchedOwnPlayersForEnemy(item, mode, dir, customRatio, casualPct, maxDist, ov);
    let winRange = getAttackWindowRange(item.enemyPoints || 0, mode, customRatio, casualPct, window.twWorldConfig);
    let ok = true, reason = '';
    if (ov === 'block') { ok = false; reason = 'блок/рестарт вручную'; }
    else if (mode !== 'off' && ov !== 'allow') { ok = matchedPlayers.length > 0; if (!ok) reason = `нет пары (${formatPoints(winRange.min)}–${formatPoints(winRange.max)})`; }
    return { ok: $('#twRatioEnabled').is(':checked') ? (ok || $('#twShowUnpaired').is(':checked')) : true, rawOk: ok, reason, override: ov, matchedPlayers, matchedCount: matchedPlayers.length, rangeText: mode === 'off' ? '∞' : `${formatPoints(winRange.min)}–${formatPoints(winRange.max)}` };
  }

  function buildOwnVillageRowHtml(item, idx, targetCoord, baseArrivalDate, minMs, maxMs, isExtraPicked, autoCheck) {
    let rowArrival = new Date(baseArrivalDate.getTime()); rowArrival.setMilliseconds(randomMs(minMs, maxMs));
    let [tx, ty] = targetCoord.split('|');
    let rallyUrl = `${window.location.origin}/game.php?village=${item.tv.id}&screen=place&x=${tx}&y=${ty}`;
    let extraBadge = isExtraPicked ? ' <span style="background:#e3f2fd;color:#0d47a1;border:1px solid #90caf9;border-radius:2px;padding:0 3px;font-size:9px;">выбран</span>' : '';
    return `<div style="display:flex;justify-content:space-between;align-items:center;margin:2px 0 2px 15px;background:${isExtraPicked?'#f3f9ff':'#fffcf2'};padding:3px 6px;border:1px solid ${isExtraPicked?'#90caf9':'#ebd9b5'};border-radius:3px;gap:6px;" data-rally-url="${escapeHtml(rallyUrl)}" data-vcoord="${item.tv.coord}" data-dist="${item.dist.toFixed(4)}" data-owner-id="${item.tv.playerId}" data-owner-points="${item.ownPoints}">
      <label style="cursor:pointer;flex-grow:1;" data-owner="${escapeHtml(item.owner)}"><input type="checkbox" class="own-village-chk" ${autoCheck?'checked':''} style="vertical-align:-2px;margin-right:3px;"> ${idx+1}. ${escapeHtml(item.tv.name)} (${item.tv.coord}) — <b>${item.dist.toFixed(1)} п.</b> [Игрок: ${escapeHtml(item.owner)} (${formatPoints(item.ownPoints)} оч.)] <span style="color:#7d0f0f;">(Тип: <b>${item.tv.troopType.toUpperCase()}</b> | Топоры: ${item.tv.axes}, Дворы: ${item.tv.nobles})</span>${extraBadge}</label>
      <div style="display:flex;gap:5px;align-items:center;font-size:10px;flex-shrink:0;">
        <input type="text" class="nearby-arrival-input" value="${formatArrivalDate(rowArrival)}" style="width:155px;font-family:monospace;font-size:10px;padding:1px 4px;">
        <span>Офф: <input type="number" class="nearby-off-input" value="${item.tv.axes}" min="0" style="width:45px;text-align:center;padding:1px;"></span>
        <span>Двор: <input type="number" class="nearby-noble-input" value="${item.tv.nobles}" min="0" style="width:35px;text-align:center;padding:1px;"></span>
      </div>
    </div>`;
  }

  function renderScanResults() {
    let $resBox = $('#twScanResults');
    if (!window.scannedEnemyData || !window.scannedEnemyData.length) return $resBox.html('Нет данных сканирования.');

    const prevScrollTop = $resBox.scrollTop();
    let previousSelectedCoords = new Set();
    $('#twScanResults .own-village-chk:checked').each(function() { let c = getSourceCoordFromRow($(this).closest('[data-vcoord]')); if (c) previousSelectedCoords.add(c); });
    if (!previousSelectedCoords.size && window.twSelectedSourceCoords.size) previousSelectedCoords = new Set(window.twSelectedSourceCoords);

    let hideReservations = $('#twHideReservations').is(':checked'), nobleSearch = $('#twNobleSearch').is(':checked');
    let bpThreshold = Math.max(0, parseInt($('#twBpThreshold').val(),10)||0);
    let ratioEnabled = $('#twRatioEnabled').is(':checked'), mode = $('#twRatioMode').val(), dir = $('#twRatioDir').val();
    let customRatio = $('#twCustomRatio').val(), casualPct = $('#twCasualPct').val(), overrides = loadOverrides();
    let topLimit = parseInt($('#twTopLimit').val(),10)||3, maxDistVal = $('#twMaxDist').val().trim(), maxDist = maxDistVal !== '' ? parseFloat(maxDistVal) : null;
    let filterOffEnabled = $('#twFilterOff').is(':checked'), minAxesVal = parseInt($('#twMinAxes').val(),10)||4000;
    let filterNobleEnabled = $('#twFilterNoble').is(':checked'), minNoblesVal = parseInt($('#twMinNobles').val(),10)||1;
    let baseArrivalDate = parseArrivalDate($('#twGlobalArrivalInput').val()) || new Date(Date.now()+3600*1000);
    let minMs = $('#twMsMin').val(), maxMs = $('#twMsMax').val();

    let uniqueEnemies = new Map();
    window.scannedEnemyData.forEach(item => { let ev = evaluateItemRatio(item); if (!uniqueEnemies.has(item.enemyPlayerId)) uniqueEnemies.set(item.enemyPlayerId, ev.rawOk); });
    let enemiesWithPair = Array.from(uniqueEnemies.values()).filter(Boolean).length, enemiesWithoutPair = uniqueEnemies.size - enemiesWithPair;

    let filtered = window.scannedEnemyData.filter(item => {
      if (hideReservations && item.isReserved) return false;
      if (!nobleSearch && item.hasNobles) return false;
      let ev = evaluateItemRatio(item);
      return !(ratioEnabled && !ev.ok);
    });

    $('#twRatioInfo').text(ratioEnabled ? `Врагов: ${uniqueEnemies.size} (с парой: ${enemiesWithPair}, без пары: ${enemiesWithoutPair}) | Деревень: ${filtered.length}/${window.scannedEnemyData.length}` : '');

    let outputHtml = `<div style="background:#fff8e8;border:1px solid #d8c29d;padding:5px 8px;border-radius:4px;margin-bottom:8px;"><b>📊 Деревень врага: ${window.scannedEnemyData.length} (показано: ${filtered.length})</b> — Игроков врага: <b>${uniqueEnemies.size}</b>, с парой: <b style="color:#1b5e20;">${enemiesWithPair}</b>, без пары: <b style="color:#b71c1c;">${enemiesWithoutPair}</b></div>`;

    if (!filtered.length) outputHtml += `<i>Нет целей для отображения по заданным фильтрам.</i>`;
    else {
      filtered.forEach(item => {
        let ev = evaluateItemRatio(item), pKey = escapeHtml(normalizeNameKey(item.enemyPlayer)), ov = overrides[normalizeNameKey(item.enemyPlayer)] || null;
        let pickedState = window.twPickedPlayersByTarget[item.coord], isAllPicked = pickedState === 'ALL', pickedSet = pickedState instanceof Set ? pickedState : new Set();
        let autoCheckSet = window.twAutoCheckPlayersByTarget[item.coord] || new Set();
        let autoCheckEnemy = autoCheckSet.size > 0 || isAllPicked;

        let bpBadge = (bpThreshold > 0 && item.enemyPoints > 0 && item.enemyPoints <= bpThreshold) ? ' <span style="background:#fff3cd;color:#7a4f01;border:1px solid #e0b84c;border-radius:3px;padding:1px 4px;font-size:9px;">⚠️ защита новичка</span>' : '';
        let ovBadge = ev.override === 'allow' ? ' <span style="background:#e8f5e9;color:#1b5e20;border:1px solid #81c784;border-radius:3px;padding:1px 4px;font-size:9px;">✅ разрешено</span>' : (ev.override === 'block' ? ' <span style="background:#fdecea;color:#7d0f0f;border:1px solid #ef9a9a;border-radius:3px;padding:1px 4px;font-size:9px;">🔒 блок</span>' : '');
        let reasonBadge = (!ev.rawOk && ev.reason) ? ` <span style="color:#b71c1c;font-size:9px;">(${escapeHtml(ev.reason)})</span>` : '';

        let pairsChips = ev.matchedPlayers.length
          ? ev.matchedPlayers.map(p => {
              let active = isAllPicked || pickedSet.has(String(p.id));
              return `<span style="display:inline-flex;align-items:center;gap:1px;">
                <button type="button" class="twPickPlayerBtn" data-target="${escapeHtml(item.coord)}" data-player-id="${escapeHtml(p.id)}" title="Переключить цель на ${escapeHtml(p.name)} и отметить его деревни (${p.count} дер.)" style="cursor:pointer;background:${active?'#1565c0':'#e8f5e9'};color:${active?'#fff':'#1b5e20'};border:1px solid ${active?'#0d47a1':'#a5d6a7'};border-radius:3px;padding:1px 5px;font-size:9px;font-weight:${active?'bold':'normal'};">${escapeHtml(p.name)} (${formatPoints(p.points)}, ${p.count} дер.${p.minDist!==null?`, ${p.minDist.toFixed(1)}п`:''})</button>
                <button type="button" class="twAddPlayerBtn" data-target="${escapeHtml(item.coord)}" data-player-id="${escapeHtml(p.id)}" title="Добавить ${escapeHtml(p.name)} к уже выбранным" style="cursor:pointer;background:#fff;color:#1565c0;border:1px solid #90caf9;border-radius:3px;padding:0 3px;font-size:9px;font-weight:bold;">+</button>
              </span>`;
            }).join(' ')
          : `<span style="color:#b71c1c;font-size:9px;">нет подходящих своих игроков</span>`;

        let ratioBar = `
          <div style="display:flex;flex-direction:column;gap:3px;margin:3px 0;font-size:10px;background:#f7f2e4;padding:4px 6px;border-radius:3px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>🎯 Окно врага: <b>${ev.rangeText}</b> (игроков-пар: <b>${ev.matchedCount}</b>)${bpBadge}${ovBadge}${reasonBadge}</span>
              <span style="display:flex;gap:3px;align-items:center;flex-wrap:wrap;">
                <button type="button" class="twPickAllPairsBtn" data-target="${escapeHtml(item.coord)}" title="Подтянуть деревни всех подходящих игроков-пар" style="cursor:pointer;font-size:9px;padding:1px 6px;background:#fff;border:1px solid #8c6723;border-radius:2px;font-weight:bold;">Все пары</button>
                <button type="button" class="twResetPairsBtn" data-target="${escapeHtml(item.coord)}" title="Сбросить ручной выбор игроков и авто-галочки для этой цели" style="cursor:pointer;font-size:9px;padding:1px 6px;background:#fff;border:1px solid #8c6723;border-radius:2px;">Сброс</button>
                <button type="button" class="twOverrideBtn" data-player="${pKey}" data-mode="allow" title="Разрешить этого врага в обход фильтра соотношений" style="cursor:pointer;font-size:9px;padding:1px 6px;background:#e8f5e9;color:#1b5e20;border:1px solid #81c784;border-radius:2px;">Разрешить</button>
                <button type="button" class="twOverrideBtn" data-player="${pKey}" data-mode="block" title="Заблокировать/скрыть этого врага в фильтре соотношений" style="cursor:pointer;font-size:9px;padding:1px 6px;background:#fdecea;color:#7d0f0f;border:1px solid #ef9a9a;border-radius:2px;">Блок</button>
                <button type="button" class="twOverrideBtn" data-player="${pKey}" data-mode="clear" title="Вернуть автоматическую проверку по фильтру соотношений" style="cursor:pointer;font-size:9px;padding:1px 6px;background:#f5f5f5;color:#333;border:1px solid #bdbdbd;border-radius:2px;">Авто</button>
              </span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:3px;align-items:center;">⚔️ Выбор игрока: ${pairsChips}</div>
          </div>`;

        let allCandidates = (item.allOwnVillages || []).map(tv => ({
          tv, dist: Math.sqrt(Math.pow(item.x-tv.x,2)+Math.pow(item.y-tv.y,2)),
          owner: (window.twPlayersMap[tv.playerId]||{name:'Неизвестно'}).name,
          ownPoints: (window.twPlayersMap[tv.playerId]||{points:0}).points
        }));
        let baseCandidates = allCandidates.filter(c => {
          if (maxDist !== null && c.dist > maxDist) return false;
          if (filterOffEnabled && !(c.tv.troopType === 'офф' && c.tv.axes >= minAxesVal)) return false;
          if (filterNobleEnabled && !(c.tv.nobles >= minNoblesVal)) return false;
          return true;
        }).sort((a,b) => a.dist - b.dist);

        let topList = baseCandidates.slice(0, topLimit), topCoords = new Set(topList.map(x => x.tv.coord)), extraRowsHtml = '';

        if (isAllPicked || pickedSet.size > 0) {
          let idsToPull = isAllPicked ? ev.matchedPlayers.map(p => String(p.id)) : Array.from(pickedSet);
          let pickedPlayerVillages = [];
          idsToPull.forEach(pid => {
            let listById = (item.ownVillagesByPlayer && item.ownVillagesByPlayer[pid]) || [];
            listById.forEach(tv => {
              if (topCoords.has(tv.coord)) return;
              let dist = Math.sqrt(Math.pow(item.x - tv.x, 2) + Math.pow(item.y - tv.y, 2));
              let ownerObj = window.twPlayersMap[tv.playerId] || { name: 'Неизвестно', points: 0 };
              pickedPlayerVillages.push({ tv, dist, owner: ownerObj.name, ownPoints: ownerObj.points });
            });
          });
          pickedPlayerVillages.sort((a,b) => a.dist - b.dist);
          pickedPlayerVillages.forEach((c, idx) => {
            let chk = isAllPicked || autoCheckSet.has(String(c.tv.playerId));
            extraRowsHtml += buildOwnVillageRowHtml(c, topList.length+idx, item.coord, baseArrivalDate, minMs, maxMs, true, chk);
          });
        }

        let $temp = $('<div>' + item.htmlBlock + '</div>');
        if (autoCheckEnemy) $temp.find('.enemy-village-chk').first().attr('checked', 'checked');
        let $ownContainer = $temp.find('.tw-own-villages-slot');
        if ($ownContainer.length) {
          if (extraRowsHtml) $ownContainer.append(extraRowsHtml);
          if (topList.length === 0 && !extraRowsHtml) {
            $ownContainer.html(`<div style="margin:3px 0 3px 15px;color:#8c6723;font-size:10px;">Нет деревень по текущим лимитам (проверьте «Макс. расстояние» / фильтры войск или нажмите на игрока выше).</div>`);
          }
        }

        let visibleCount = 0;
        $temp.find('[data-vcoord]').each(function() {
          let $row = $(this), ownPts = parseNum($row.attr('data-owner-points'),0), ownerId = String($row.attr('data-owner-id')||'');
          let isExplicitlyPicked = isAllPicked || pickedSet.has(ownerId);
          let okRow = true;
          if (ratioEnabled && mode !== 'off' && !isExplicitlyPicked) {
            if (ov === 'block') okRow = false;
            else if (ov === 'allow') okRow = true;
            else okRow = canAttackByRatio(ownPts, item.enemyPoints, mode, customRatio, casualPct, dir, window.twWorldConfig);
          }
          if (!okRow) { $row.attr('data-ratio-hidden','1').hide(); $row.find('.own-village-chk').prop('checked', false); }
          else {
            visibleCount++;
            $row.removeAttr('data-ratio-hidden').show();
            if (autoCheckSet.size > 0) $row.find('.own-village-chk').prop('checked', autoCheckSet.has(ownerId));
          }
        });

        if (visibleCount === 0 && $ownContainer.length && !extraRowsHtml) {
          $ownContainer.append(`<div style="margin:3px 0 3px 15px;color:#b71c1c;font-size:10px;">Ближайшие деревни не прошли казуал-фильтр — нажмите на нужного игрока в строке «Выбор игрока» выше.</div>`);
        }

        outputHtml += $temp.html().replace('<span class="tw-res-status-box">', ratioBar + '<span class="tw-res-status-box">');
      });
    }

    $resBox.html(outputHtml);
    $resBox.scrollTop(prevScrollTop);

    $resBox.find('.twPickPlayerBtn').off('click').on('click', function() {
      let targetCoord = $(this).attr('data-target'), playerId = String($(this).attr('data-player-id'));
      window.twPickedPlayersByTarget[targetCoord] = new Set([playerId]);
      window.twAutoCheckPlayersByTarget[targetCoord] = new Set([playerId]);
      renderScanResults();
    });

    $resBox.find('.twAddPlayerBtn').off('click').on('click', function() {
      let targetCoord = $(this).attr('data-target'), playerId = String($(this).attr('data-player-id'));
      let cur = window.twPickedPlayersByTarget[targetCoord];
      let picked = cur instanceof Set ? new Set(cur) : new Set();
      picked.add(playerId);
      window.twPickedPlayersByTarget[targetCoord] = picked;
      let auto = window.twAutoCheckPlayersByTarget[targetCoord] instanceof Set ? new Set(window.twAutoCheckPlayersByTarget[targetCoord]) : new Set();
      auto.add(playerId);
      window.twAutoCheckPlayersByTarget[targetCoord] = auto;
      renderScanResults();
    });

    $resBox.find('.twPickAllPairsBtn').off('click').on('click', function() {
      let targetCoord = $(this).attr('data-target');
      window.twPickedPlayersByTarget[targetCoord] = 'ALL';
      delete window.twAutoCheckPlayersByTarget[targetCoord];
      renderScanResults();
    });

    $resBox.find('.twResetPairsBtn').off('click').on('click', function() {
      let targetCoord = $(this).attr('data-target');
      delete window.twPickedPlayersByTarget[targetCoord];
      delete window.twAutoCheckPlayersByTarget[targetCoord];
      renderScanResults();
    });

    $resBox.find('.twOverrideBtn').off('click').on('click', function() {
      const pKey = $(this).attr('data-player'), modeBtn = $(this).attr('data-mode'), map = loadOverrides();
      if (modeBtn === 'clear') delete map[pKey]; else map[pKey] = modeBtn;
      saveOverrides(map); renderScanResults();
    });

    $('#twSelectAllCheckbox, #twSelectEnemiesOnlyChk').prop('checked', false);
    if (!Object.keys(window.twAutoCheckPlayersByTarget).length) syncSelectedSourceCoords(previousSelectedCoords);
    else {
      let allChecked = new Set();
      $('#twScanResults .own-village-chk:checked').each(function(){ let c = getSourceCoordFromRow($(this).closest('[data-vcoord]')); if (c) allChecked.add(c); });
      window.twSelectedSourceCoords = allChecked;
    }
    bindNativeVillageContext();
  }

  async function fetchTribeTroopsData(ownPlayerIdsMap) {
    let troopsCache = {};
    if (!$('#twUseTribeTroops').is(':checked')) return troopsCache;
    try {
      let server = location.origin + '/', sitterParam = (typeof window.sitter_id !== 'undefined' && window.sitter_id) ? `t=${window.sitter_id}&` : '';
      let $parsedMain = $($.parseHTML(await $.get(server + "game.php?" + sitterParam + "screen=ally&mode=members_defense")));
      let unitoption = {};
      $parsedMain.find("[name='player_id'] option:enabled").each(function(){ unitoption[$(this).text().trim().toLowerCase()] = $(this).val(); });
      let targetPlayerIds = Object.keys(ownPlayerIdsMap).filter(k => unitoption[k]).map(k => ({ id: unitoption[k], name: k }));
      for (let i = 0; i < targetPlayerIds.length; i++) {
        await new Promise(r => setTimeout(r, 250));
        try {
          let el = document.createElement('html'); el.innerHTML = await $.get(server + "game.php?" + sitterParam + "screen=ally&mode=members_defense&player_id=" + targetPlayerIds[i].id);
          let w100 = el.getElementsByClassName("w100")[0];
          if (w100 && w100.parentNode) {
            let table = w100.parentNode.getElementsByTagName("table")[0];
            if (table && table.rows) {
              let colMap = { spear:2, sword:3, axe:4, light:7, heavy:9, ram:10, snob:14 };
              for (let h = 0; h < (table.rows[0]?.cells.length || 0); h++) {
                let src = table.rows[0].cells[h].querySelector('img')?.src || '';
                if (src.includes('spear')) colMap.spear=h; if (src.includes('sword')) colMap.sword=h; if (src.includes('axe')) colMap.axe=h;
                if (src.includes('light')) colMap.light=h; if (src.includes('heavy')) colMap.heavy=h; if (src.includes('ram')) colMap.ram=h; if (src.includes('snob')) colMap.snob=h;
              }
              for (let j = 1; j < table.rows.length; ++j) {
                let cells = table.rows[j].cells; if (!cells || cells.length < 5) continue;
                let mc = cells[0].innerText.match(/\d+\|\d+/); if (!mc) continue;
                let spear = parseInt(cells[colMap.spear]?.innerText.replace(/\./g,'')||0,10)||0, sword = parseInt(cells[colMap.sword]?.innerText.replace(/\./g,'')||0,10)||0;
                let axes = parseInt(cells[colMap.axe]?.innerText.replace(/\./g,'')||0,10)||0, light = parseInt(cells[colMap.light]?.innerText.replace(/\./g,'')||0,10)||0;
                let heavy = parseInt(cells[colMap.heavy]?.innerText.replace(/\./g,'')||0,10)||0, ram = parseInt(cells[colMap.ram]?.innerText.replace(/\./g,'')||0,10)||0;
                let nobles = parseInt(cells[colMap.snob]?.innerText.replace(/\./g,'')||0,10)||0;
                troopsCache[mc[0]] = { axes, nobles, type: (axes + light*4 + ram*5) > (spear + sword + heavy*6) ? 'офф' : 'дефф' };
              }
            }
          }
        } catch (err) {}
      }
    } catch (e) {}
    return troopsCache;
  }

  $('#twStartScanBtn').click(async function(){
    $('#twVillageActionPopup').remove();
    window.twSelectedSourceCoords = new Set(); window.twPickedPlayersByTarget = {}; window.twAutoCheckPlayersByTarget = {};
    saveStateToStorage();

    let enemyInput = $('#twEnemyInput').val().trim(), ownInput = $('#twOwnInput').val().trim();
    if (!enemyInput || !ownInput) return alert('Заполните поле врагов и поле своих!');
    let topLimit = parseInt($('#twTopLimit').val(),10)||3, maxDistVal = $('#twMaxDist').val().trim(), maxDist = maxDistVal !== '' ? parseFloat(maxDistVal) : null;
    let fetchCommandsFlag = $('#twFetchCmds').is(':checked'), showAttacks = $('#twShowAttacks').is(':checked'), showSupports = $('#twShowSupports').is(':checked'), showReturns = $('#twShowReturns').is(':checked');
    let filterOffEnabled = $('#twFilterOff').is(':checked'), minAxesVal = parseInt($('#twMinAxes').val(),10)||4000;
    let filterNobleEnabled = $('#twFilterNoble').is(':checked'), minNoblesVal = parseInt($('#twMinNobles').val(),10)||1;

    let enemyQueries = enemyInput.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
    let ownQueries = ownInput.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
    let $resBox = $('#twScanResults').html('🔄 Загрузка настроек мира и данных карты...');
    $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn, #twPlanOutputContainer, #twEnemyCoordsContainer').hide();
    window.scannedEnemyData = [];

    let mapBase = location.origin + '/map/';
    let sitterParam = (typeof window.sitter_id !== 'undefined' && window.sitter_id) ? `t=${window.sitter_id}&` : '';
    let villageParam = game_data.village ? `village=${game_data.village}&` : '';
    let baseGameUrl = `game.php?${sitterParam}${villageParam}`;

    $.when(
      $.get(mapBase+'player.txt').catch(()=>({responseText:''})),
      $.get(mapBase+'village.txt').catch(()=>({responseText:''})),
      $.get(mapBase+'ally.txt').catch(()=>({responseText:''})),
      $.get(baseGameUrl+'screen=ally&mode=reservations').catch(()=>({responseText:''})),
      $.ajax({url:location.origin+'/interface.php?func=get_config',dataType:'text'}).catch(()=>'')
    ).done(async function(playerRes, villageRes, allyRes, resRes, cfgRes){
      let pText = (Array.isArray(playerRes)?playerRes[0]:playerRes)||'', vText = (Array.isArray(villageRes)?villageRes[0]:villageRes)||'', aText = (Array.isArray(allyRes)?allyRes[0]:allyRes)||'';
      let resHtml = (Array.isArray(resRes)?resRes[0]:resRes)||'', cfgXml = (Array.isArray(cfgRes)?cfgRes[0]:cfgRes)||'';
      window.twWorldConfig = parseWorldConfigXml(cfgXml);

      let reservationsMap = {};
      $(resHtml).find('tr[id^="reservation_"]').each(function(){
        let tds = $(this).find('td');
        if (tds.length >= 5) { let m = tds.eq(0).find('a').first().text().match(coordinateRegex); if (m) reservationsMap[m[0]] = { claimant: tds.eq(3).text().trim(), expires: tds.eq(4).text().trim() }; }
      });

      let allyTagToId = {};
      aText.split('\n').forEach(line => {
        let p = line.split(',');
        if (p.length >= 3) { let id = p[0].trim(), tag = decodeURIComponent(p[2].replace(/\+/g,' ')).trim().toLowerCase(); allyTagToId[tag.replace(/^\[|\]$/g,'')] = id; allyTagToId[tag] = id; }
      });

      let enemyAllies = new Set(), enemyNames = new Set(), ownAllies = new Set(), ownNames = new Set(), ownPlayerIdsMap = {};
      enemyQueries.forEach(q => { let c = q.replace(/^\[|\]$/g,''); if (allyTagToId[c]) enemyAllies.add(allyTagToId[c]); else enemyNames.add(q); });
      ownQueries.forEach(q => { let c = q.replace(/^\[|\]$/g,''); if (allyTagToId[c]) ownAllies.add(allyTagToId[c]); else { ownNames.add(q); ownPlayerIdsMap[q] = true; } });

      let enemyPlayerIds = new Set(), ownPlayerIds = new Set(), playersMap = {};
      window.twPlayerPointsMap = {}; window.twOwnPlayersList = [];
      pText.split('\n').forEach(line => {
        let p = line.split(',');
        if (p.length >= 5) {
          let id = p[0].trim(), name = decodeURIComponent(p[1].replace(/\+/g,' ')), allyId = p[2].trim(), pts = parseInt(p[4],10)||0;
          playersMap[id] = { name, allyId, points: pts }; window.twPlayerPointsMap[id] = pts;
          let low = name.toLowerCase();
          if (enemyAllies.has(allyId) || enemyNames.has(low)) enemyPlayerIds.add(id);
          if (ownAllies.has(allyId) || ownNames.has(low)) { ownPlayerIds.add(id); ownPlayerIdsMap[low] = true; window.twOwnPlayersList.push({ id, name, points: pts }); }
        }
      });
      window.twPlayersMap = playersMap;

      if (!enemyPlayerIds.size || !ownPlayerIds.size) return $resBox.html('<span style="color:red;">❌ Враги или свои не найдены!</span>');

      let tribeTroopsCache = await fetchTribeTroopsData(ownPlayerIdsMap);
      let enemyVillages = [], ownVillagesList = [], ownVillagesByPlayer = {};
      vText.split('\n').forEach(line => {
        let p = line.split(',');
        if (p.length >= 5) {
          let id = p[0].trim(), name = decodeURIComponent(p[1].replace(/\+/g,' ')), x = parseInt(p[2],10), y = parseInt(p[3],10), pid = p[4].trim(), coord = x+'|'+y;
          if (enemyPlayerIds.has(pid)) enemyVillages.push({ id, name, x, y, playerId: pid, coord });
          if (ownPlayerIds.has(pid)) {
            let ti = tribeTroopsCache[coord] || { axes:0, nobles:0, type:'офф' };
            let vObj = { id, name, x, y, playerId: pid, coord, axes: ti.axes, nobles: ti.nobles, troopType: ti.type };
            ownVillagesList.push(vObj); (ownVillagesByPlayer[pid] = ownVillagesByPlayer[pid] || []).push(vObj);
          }
        }
      });

      let baseArrivalDate = parseArrivalDate($('#twGlobalArrivalInput').val()) || new Date(Date.now()+3600*1000);
      let minMs = $('#twMsMin').val(), maxMs = $('#twMsMax').val();

      for (let ev of enemyVillages) {
        let eOwner = playersMap[ev.playerId] || { name:'Неизвестно', points:0 };
        let resInfo = reservationsMap[ev.coord], vUrl = `${game_data.link_base_pure}info_village&id=${ev.id}`;
        let resText = resInfo ? ` <b style="color:red;">[🔒 Бронь: ${resInfo.claimant} до ${resInfo.expires}]</b>` : '';

        let blockHtml = `<div style="border-bottom:1px solid #c1a264; padding:6px 0; margin-bottom:6px;" data-target-coord="${ev.coord}" data-target-id="${ev.id}" data-target-name="${escapeHtml(ev.name)}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <div style="display:flex; align-items:center; gap:4px; font-weight:bold; color:#7d0f0f;" data-enemy-name="${escapeHtml(eOwner.name)}" data-village-name="${escapeHtml(ev.name)}" data-village-coord="${ev.coord}" data-village-id="${ev.id}">
              <input type="checkbox" class="enemy-village-chk" style="vertical-align:-2px; margin-right:2px;">
              <span>🎯 [Враг: ${escapeHtml(eOwner.name)} (${formatPoints(eOwner.points)} оч.)] Деревня:</span>
              <span class="village_anchor" data-player="${ev.playerId}" data-id="${ev.id}"><a href="${vUrl}" target="_blank" data-id="${ev.id}" data-coord="${ev.coord}" style="color:#7d0f0f;text-decoration:underline;">${escapeHtml(ev.name)} (${ev.coord})</a></span>
            </div>
            <a href="${vUrl}" target="_blank" style="background:#8c6723;color:#fff;padding:2px 6px;border-radius:3px;text-decoration:none;font-size:10px;font-weight:bold;">🔍 Смотр</a>
          </div>
          <span class="tw-res-status-box">${resText}</span><br>`;

        let distances = ownVillagesList.map(tv => ({ tv, dist: Math.sqrt(Math.pow(ev.x-tv.x,2)+Math.pow(ev.y-tv.y,2)), owner: (playersMap[tv.playerId]||{name:'Неизвестно'}).name, ownPoints: (playersMap[tv.playerId]||{points:0}).points }));
        if (maxDist !== null) distances = distances.filter(d => d.dist <= maxDist);
        if (filterOffEnabled) distances = distances.filter(d => d.tv.troopType === 'офф' && d.tv.axes >= minAxesVal);
        if (filterNobleEnabled) distances = distances.filter(d => d.tv.nobles >= minNoblesVal);
        distances.sort((a,b) => a.dist - b.dist);

        let topList = distances.slice(0, topLimit);
        blockHtml += `<div class="tw-own-villages-slot">`;
        topList.forEach((item, idx) => { blockHtml += buildOwnVillageRowHtml(item, idx, ev.coord, baseArrivalDate, minMs, maxMs, false, false); });
        blockHtml += `</div>`;

        let hasNoblesFlag = false;
        if (fetchCommandsFlag) {
          try {
            let commandsTable = $($(await twLib.get({url:vUrl}))).find('.commands-container');
            if (commandsTable.length && commandsTable.find('tr.command-row').length > 0) {
              commandsTable.find('tr:first th:last').after('<th>Дв.</th><th>Офф</th><th>Дефф</th>');
              commandsTable.find('tr.command-row').each(function(){
                let $r = $(this), txt = $r.text();
                let isSupport = $r.find('img[src*="support"]').length > 0 || txt.includes('Подкрепление');
                let isReturn = $r.find('img[src*="return_"], img[src*="back"], img[src*="farm"]').length > 0 || txt.includes('возвращается') || txt.includes('return');
                let isNoble = $r.find('img[src*="unit/snob"], img[src*="snob"]').length > 0;
                if (isNoble) hasNoblesFlag = true;
                if ((isReturn && !showReturns) || (isSupport && !showSupports) || (!isSupport && !isReturn && !showAttacks)) { $r.remove(); return; }
                $r.append(`<td><input class="nobleAmount" style="width:32px;text-align:center;" type="number" value="${isNoble?1:0}" min="0"></td><td><input class="offAmount" style="width:40px;text-align:center;" type="number" value="0" min="0"></td><td><input class="defAmount" style="width:40px;text-align:center;" type="number" value="0" min="0"></td>`);
              });
              if (commandsTable.find('tr.command-row').length > 0) blockHtml += `<div style="margin-top:6px;background:#fffde8;border:1px solid #d8c29d;padding:6px;"><b>Активные приказы:</b><table class="vis" style="width:100%;margin-top:4px;background:#fff;">${commandsTable.html()}</table></div>`;
            }
          } catch (e) {}
        }

        blockHtml += `</div>`;
        window.scannedEnemyData.push({
          coord: ev.coord, x: ev.x, y: ev.y, enemyPlayerId: ev.playerId, enemyPlayer: eOwner.name, enemyPoints: eOwner.points||0,
          enemyName: ev.name, villageId: ev.id, reservation: resInfo ? `Забронирован: ${resInfo.claimant} (до ${resInfo.expires})` : 'Свободна',
          isReserved: !!resInfo, hasNobles: hasNoblesFlag, ownVillagesByPlayer, allOwnVillages: ownVillagesList, htmlBlock: blockHtml
        });
      }

      renderScanResults();
      if (window.scannedEnemyData.length > 0) $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn').show();
    });
  });

  $('#twMakePlanBtn').click(function(){
    let playersMap = {}, selectedCount = 0;
    $('#twScanResults > div').each(function(){
      let $block = $(this);
      if (!$block.find('.enemy-village-chk').first().is(':checked')) return;
      let $hdr = $block.find('[data-enemy-name]').first();
      let enemyPlayer = $hdr.attr('data-enemy-name')||'', villageCoord = $hdr.attr('data-village-coord')||$block.attr('data-target-coord')||'';
      let villageName = $hdr.attr('data-village-name')||$block.attr('data-target-name')||'', villageId = $hdr.attr('data-village-id')||$block.attr('data-target-id')||'';

      $block.find('.own-village-chk:checked').each(function(){
        let c = $(this).closest('[data-vcoord]'), owner = c.find('label').attr('data-owner')||'Неизвестно';
        (playersMap[owner] = playersMap[owner] || []).push({
          toCoord: villageCoord, toName: villageName, toVillageId: villageId, enemy: enemyPlayer, owner,
          fromCoord: c.attr('data-vcoord')||'', dist: parseFloat(c.attr('data-dist'))||0,
          off: c.find('.nearby-off-input').val()||0, noble: c.find('.nearby-noble-input').val()||0,
          arrival: c.find('.nearby-arrival-input').val()||$('#twGlobalArrivalInput').val()||'', rallyUrl: c.attr('data-rally-url')||''
        });
        selectedCount++;
      });
    });

    if (!selectedCount) return alert('Не выбрано ни одной деревни (проверьте галочки врагов и своих)!');
    window.twPlanMailPayloads = {};
    let plain = [], boxes = '';
    Object.keys(playersMap).sort().forEach((owner, idx) => {
      let rows = playersMap[owner], key = `p_${idx}`;
      window.twPlanMailPayloads[key] = { owner, rows };
      let block = `[spoiler=${owner}]\n[code]\n${buildPlanTableCode(rows)}\n[/code]\n[/spoiler]`;
      plain.push(`План для игрока: ${owner}\nПривет! Вот твои цели для атак:\n${block}\n`);
      boxes += `<div style="border:1px solid #7d510f;background:#fffcf2;margin-bottom:8px;border-radius:4px;padding:6px;">
        <div style="background:#e3c696;padding:4px 6px;font-weight:bold;color:#5b3511;border-bottom:1px solid #d8c29d;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;">
          <span>👤 План для игрока: ${escapeHtml(owner)} (целей: ${rows.length})</span>
          <button class="twSendMailBtn" data-payload-key="${key}" style="background:#7d0f0f;color:#fff;border:1px solid #4a0606;padding:2px 8px;cursor:pointer;font-weight:bold;border-radius:3px;font-size:10px;">✉️ Отправить письмо</button>
        </div>
        <pre style="margin:4px 0 0;white-space:pre-wrap;font-family:monospace;font-size:11px;line-height:1.4;">${escapeHtml(block)}</pre>
      </div>`;
    });

    $('#twPlanOutputText').val(plain.join('\n'));
    $('#twPlanBoxesArea').html(boxes);
    $('#twPlanBoxesArea .twSendMailBtn').off('click').on('click', function() { let d = window.twPlanMailPayloads[$(this).attr('data-payload-key')]; if (d) window.twSendLetterToPlayer(d.owner, d.rows); });
    $('#twPlanOutputContainer').css('display', 'flex');
    alert('✅ Готово! План упакован в спойлеры и коды.');
  });

  $('#twCopyPlanBtn').click(() => copyToClipboard($('#twPlanOutputText').val(), '✅ План скопирован в буфер обмена!'));
  $('#twClearPlanBtn').click(() => { window.twPlanMailPayloads = {}; $('#twPlanOutputText').val(''); $('#twPlanBoxesArea').html(''); $('#twPlanOutputContainer').hide(); });

  $('#twCollectEnemyCoordsBtn').click(function() {
    let coords = [];
    $('#twScanResults > div').each(function() { if ($(this).find('.enemy-village-chk').first().is(':checked')) { let c = $(this).attr('data-target-coord'); if (c && !coords.includes(c)) coords.push(c); } });
    if (!coords.length) return alert('Не выбрана ни одна деревня врага!');
    $('#twEnemyCoordsCount').text(coords.length); $('#twEnemyCoordsText').val(coords.join(' ')); $('#twEnemyCoordsContainer').css('display','flex');
  });

  $('#twCopyEnemyCoordsBtn').click(() => copyToClipboard($('#twEnemyCoordsText').val().trim(), '✅ Координаты врага скопированы в буфер обмена!'));
  $('#twClearEnemyCoordsBtn').click(() => { $('#twEnemyCoordsText').val(''); $('#twEnemyCoordsCount').text('0'); $('#twEnemyCoordsContainer').hide(); });

  $('#twCopyTableBtn').click(function(){
    let tsv = ["Ник врага\tКоординаты врага\tНазвание врага\tСтатус брони\tКоординаты свои\tНазвание свое\tРасстояние\tИгрок\tОфф\tДвор\tПриход"];
    $('#twScanResults > div').each(function(){
      let $b = $(this); if (!$b.find('.enemy-village-chk').first().is(':checked')) return;
      let ed = window.scannedEnemyData.find(d => d.coord === $b.attr('data-target-coord')); if (!ed) return;
      $b.find('.own-village-chk:checked').each(function(){
        let c = $(this).closest('[data-vcoord]'), lbl = c.find('label').text();
        let fc = (lbl.match(coordinateRegex)||[''])[0], fn = lbl.split('(')[0].trim().replace(/^\d+\.\s*/,'');
        let ow = (lbl.match(/\[Игрок:\s*([^\]]+)\]/)||['','Неизвестно'])[1], ds = (lbl.match(/—\s*([\d.,]+)\s*п\./)||['',''])[1];
        tsv.push(`${ed.enemyPlayer}\t${ed.coord}\t${ed.enemyName}\t${ed.reservation}\t${fc}\t${fn}\t${ds}\t${ow}\t${c.find('.nearby-off-input').val()||0}\t${c.find('.nearby-noble-input').val()||0}\t${c.find('.nearby-arrival-input').val()||''}`);
      });
    });
    if (tsv.length <= 1) return alert('Вы не выбрали ни одной строки!');
    copyToClipboard(tsv.join('\n'), `✅ Скопировано строк: ${tsv.length - 1}`);
  });
})();
