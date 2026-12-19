javascript:(function(){
  if (typeof game_data === 'undefined') {
    alert('Откройте игру Война Племен!');
    return;
  }

  $('#twVillageActionPopup').remove();

  if (typeof window.twLib === 'undefined') {
    window.twLib = {
      queues: null,
      init: function () {
        if (this.queues === null) this.queues = this.queueLib.createQueues(5);
      },
      queueLib: {
        maxAttempts: 3,
        Item: function (action, arg, promise = null) {
          this.action = action; this.arguments = arg; this.promise = promise; this.attempts = 0;
        },
        Queue: function () {
          this.list = []; this.working = false; this.length = 0;
          this.doNext = function () {
            let item = this.dequeue(), self = this;
            if (item.action === 'openWindow') {
              window.open(...item.arguments).addEventListener('DOMContentLoaded', () => self.start());
            } else {
              $[item.action](...item.arguments).done(function () {
                item.promise.resolve.apply(null, arguments); self.start();
              }).fail(function () {
                item.attempts += 1;
                if (item.attempts < twLib.queueLib.maxAttempts) self.enqueue(item, true);
                else item.promise.reject.apply(null, arguments);
                self.start();
              });
            }
          };
          this.start = function () { if (this.length) { this.working = true; this.doNext(); } else this.working = false; };
          this.dequeue = function () { this.length -= 1; return this.list.shift(); };
          this.enqueue = function (item, front = false) {
            (front) ? this.list.unshift(item) : this.list.push(item);
            this.length += 1;
            if (!this.working) this.start();
          };
        },
        createQueues: function (amount) {
          let arr = [];
          for (let i = 0; i < amount; i++) arr.push(new twLib.queueLib.Queue());
          return arr;
        },
        addItem: function (item) {
          let idx = twLib.queues.map(q => q.length).reduce((best, cur, i, a) => cur < a[best] ? i : best, 0);
          twLib.queues[idx].enqueue(item);
        },
        orchestrator: function (type, arg) {
          let p = $.Deferred();
          twLib.queueLib.addItem(new twLib.queueLib.Item(type, arg, p));
          return p;
        }
      },
      ajax: function () { return twLib.queueLib.orchestrator('ajax', arguments); },
      get: function () { return twLib.queueLib.orchestrator('get', arguments); },
      post: function () { return twLib.queueLib.orchestrator('post', arguments); },
      openWindow: function () { twLib.queueLib.addItem(new twLib.queueLib.Item('openWindow', arguments)); }
    };
    window.twLib.init();
  }

  if (typeof window.LZString === 'undefined') {
    window.LZString = (function () {
      var r = String.fromCharCode;
      return {
        compressToUTF16: function (o) {
          if (o == null) return '';
          var e, t, i, s = {}, u = {}, a = '', p = '', c = '', l = 2, f = 3, h = 2, d = [], m = 0, v = 0;
          var n = function (x) { return r(x + 32); };
          for (i = 0; i < o.length; i++) {
            a = o.charAt(i);
            if (!Object.prototype.hasOwnProperty.call(s, a)) { s[a] = f++; u[a] = true; }
            p = c + a;
            if (Object.prototype.hasOwnProperty.call(s, p)) c = p; else {
              if (Object.prototype.hasOwnProperty.call(u, c)) {
                if (c.charCodeAt(0) < 256) {
                  for (e = 0; e < h; e++) { m <<= 1; if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; }
                  t = c.charCodeAt(0);
                  for (e = 0; e < 8; e++) { m = (m << 1) | (1 & t); if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t >>= 1; }
                } else {
                  t = 1;
                  for (e = 0; e < h; e++) { m = (m << 1) | t; if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t = 0; }
                  t = c.charCodeAt(0);
                  for (e = 0; e < 16; e++) { m = (m << 1) | (1 & t); if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t >>= 1; }
                }
                if (--l === 0) { l = Math.pow(2, h); h++; }
                delete u[c];
              } else {
                t = s[c];
                for (e = 0; e < h; e++) { m = (m << 1) | (1 & t); if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t >>= 1; }
              }
              if (--l === 0) { l = Math.pow(2, h); h++; }
              s[p] = f++; c = String(a);
            }
          }
          if (c !== '') {
            if (Object.prototype.hasOwnProperty.call(u, c)) {
              if (c.charCodeAt(0) < 256) {
                for (e = 0; e < h; e++) { m <<= 1; if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; }
                t = c.charCodeAt(0);
                for (e = 0; e < 8; e++) { m = (m << 1) | (1 & t); if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t >>= 1; }
              } else {
                t = 1;
                for (e = 0; e < h; e++) { m = (m << 1) | t; if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t = 0; }
                t = c.charCodeAt(0);
                for (e = 0; e < 16; e++) { m = (m << 1) | (1 & t); if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t >>= 1; }
              }
              if (--l === 0) { l = Math.pow(2, h); h++; }
              delete u[c];
            } else {
              t = s[c];
              for (e = 0; e < h; e++) { m = (m << 1) | (1 & t); if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t >>= 1; }
            }
            if (--l === 0) { l = Math.pow(2, h); h++; }
          }
          t = 2;
          for (e = 0; e < h; e++) { m = (m << 1) | (1 & t); if (v === 14) { v = 0; d.push(n(m)); m = 0; } else v++; t >>= 1; }
          while (true) { m <<= 1; if (v === 14) { d.push(n(m)); break; } v++; }
          return d.join('') + ' ';
        },
        decompressFromUTF16: function (str) {
          if (str == null || str === '') return null;
          var o = str.length, n = 16384, e = function (x) { return str.charCodeAt(x) - 32; };
          var t, i, s, u, a, p, c, l = [0, 1, 2], f = 4, h = 4, d = 3, m = '', v = [];
          var g = { val: e(0), position: n, index: 1 };
          for (s = 0, a = 4, p = 1; p !== a;) { u = g.val & g.position; g.position >>= 1; if (!g.position) { g.position = n; g.val = e(g.index++); } s |= (u > 0 ? 1 : 0) * p; p <<= 1; }
          c = r(s === 0 ? (function(){let x=0,b=256,k=1;while(k!==b){u=g.val&g.position;g.position>>=1;if(!g.position){g.position=n;g.val=e(g.index++);}x|=(u>0?1:0)*k;k<<=1;}return x;})() : (function(){let x=0,b=65536,k=1;while(k!==b){u=g.val&g.position;g.position>>=1;if(!g.position){g.position=n;g.val=e(g.index++);}x|=(u>0?1:0)*k;k<<=1;}return x;})());
          l[3] = c; i = c; v.push(c);
          while (true) {
            if (g.index > o) return '';
            for (s = 0, a = Math.pow(2, d), p = 1; p !== a;) { u = g.val & g.position; g.position >>= 1; if (!g.position) { g.position = n; g.val = e(g.index++); } s |= (u > 0 ? 1 : 0) * p; p <<= 1; }
            c = s;
            if (c === 2) return v.join('');
            if (c === 0 || c === 1) {
              let b = c === 0 ? 256 : 65536, x = 0, k = 1;
              while (k !== b) { u = g.val & g.position; g.position >>= 1; if (!g.position) { g.position = n; g.val = e(g.index++); } x |= (u > 0 ? 1 : 0) * k; k <<= 1; }
              l[h++] = r(x); c = h - 1; f--;
            }
            if (f === 0) { f = Math.pow(2, d); d++; }
            if (l[c]) m = l[c]; else { if (c !== h) return null; m = i + i.charAt(0); }
            v.push(m); l[h++] = i + m.charAt(0); i = m;
            if (--f === 0) { f = Math.pow(2, d); d++; }
          }
        }
      };
    })();
  }

  const version = 'v1.6 (Balanced Pair Villages + Player Filter + Plan/BB)';
  const coordinateRegex = /\d{1,3}\|\d{1,3}/g;
  const UNIT_SPEEDS = { snob: 35, ram: 30, axe: 18, light: 10 };

  let storedVillageList = {};
  let activePlayerFilterByTarget = {};
  window.scannedEnemyData = [];
  window.twOwnPlayersList = [];
  window.twWorldConfig = { ratio: 20, ratioDays: 0, speed: null, unitSpeed: null };

  const parseNum = (v, fb = 0) => {
    const n = parseFloat(String(v ?? '').trim().replace(',', '.').replace(/\s+/g, ''));
    return Number.isFinite(n) ? n : fb;
  };
  const formatPoints = n => Math.round(parseNum(n, 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const escapeHtml = s => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const normKey = s => String(s || '').trim().toLowerCase();

  const overridesKey = `tw_scanner_overrides_${game_data.world}`;
  const loadOverrides = () => { try { return JSON.parse(localStorage.getItem(overridesKey) || '{}') || {}; } catch (e) { return {}; } };
  const saveOverrides = m => localStorage.setItem(overridesKey, JSON.stringify(m || {}));

  function parseWorldConfigXml(xmlText) {
    let cfg = { ratio: 20, ratioDays: 0, speed: null, unitSpeed: null };
    if (!xmlText) return cfg;
    try {
      let doc = new DOMParser().parseFromString(xmlText, 'text/xml');
      let r = parseNum(doc.querySelector('config > ratio, ratio')?.textContent, 0);
      if (r > 0) cfg.ratio = r;
      cfg.ratioDays = parseInt(doc.querySelector('config > ratio_days, ratio_days')?.textContent || 0, 10) || 0;
      cfg.speed = doc.querySelector('config > speed, speed')?.textContent?.trim() || null;
      cfg.unitSpeed = doc.querySelector('config > unit_speed, unit_speed')?.textContent?.trim() || null;
    } catch (e) {}
    return cfg;
  }

  function getAttackWindowRange(points, mode, customRatioVal, casualPctVal, worldCfg) {
    points = parseNum(points, 0);
    if (mode === 'off') return { min: 0, max: Infinity };
    if (mode === 'casual') {
      const pct = Math.max(0, parseNum(casualPctVal, 20)) / 100;
      return { min: Math.ceil(points * (1 - pct)), max: Math.floor(points * (1 + pct)) };
    }
    const f = mode === 'auto' ? (worldCfg?.ratio || 20) : (mode === '20_1' ? 20 : Math.max(1, parseNum(customRatioVal, 20)));
    return { min: Math.ceil(points / f), max: points * f };
  }

  function canAttackByRatio(ownPts, enemyPts, mode, customRatioVal, casualPctVal, ratioDir, worldCfg) {
    if (mode === 'off') return true;
    ownPts = parseNum(ownPts, 0); enemyPts = parseNum(enemyPts, 0);
    if (ownPts <= 0 || enemyPts <= 0) return false;
    if (mode === 'casual') {
      const pct = Math.max(0, parseNum(casualPctVal, 20)) / 100;
      return Math.max(ownPts, enemyPts) <= Math.floor(Math.min(ownPts, enemyPts) * (1 + pct));
    }
    const fwd = getAttackWindowRange(ownPts, mode, customRatioVal, casualPctVal, worldCfg);
    const okFwd = enemyPts >= fwd.min && enemyPts <= fwd.max;
    if (ratioDir === 'both') {
      const rev = getAttackWindowRange(enemyPts, mode, customRatioVal, casualPctVal, worldCfg);
      return okFwd && ownPts >= rev.min && ownPts <= rev.max;
    }
    return okFwd;
  }

  const pad2 = n => String(n).padStart(2, '0');
  const pad3 = n => String(n).padStart(3, '0');

  function parseArrivalDate(str) {
    if (!str) return null;
    let m = str.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})(?:[.,](\d{1,3}))?$/);
    if (m) {
      let d = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +m[6], m[7] ? +m[7].padEnd(3, '0') : 0);
      return isNaN(d.getTime()) ? null : d;
    }
    let iso = new Date(str);
    return isNaN(iso.getTime()) ? null : iso;
  }
  const formatArrivalDate = d => (!d || isNaN(d.getTime())) ? '' : `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}.${pad3(d.getMilliseconds())}`;
  const formatDurationMs = ms => {
    ms = Math.max(0, ms);
    let s = Math.floor(ms / 1000);
    return `${pad2(Math.floor(s/3600))}:${pad2(Math.floor((s%3600)/60))}:${pad2(s%60)}`;
  };
  const randomMs = (a, b) => {
    a = Math.max(0, Math.min(999, parseInt(a, 10) || 0));
    b = Math.max(0, Math.min(999, parseInt(b, 10) || 999));
    if (a > b) [a, b] = [b, a];
    return Math.floor(Math.random() * (b - a + 1)) + a;
  };

  function getTravelMs(dist, nobles, unitMode) {
    let mode = unitMode || $('#twSpeedUnitSelect').val() || 'auto';
    if (mode === 'auto') mode = (parseInt(nobles, 10) || 0) > 0 ? 'snob' : 'ram';
    return Math.round((parseFloat(dist) || 0) * (UNIT_SPEEDS[mode] || 30) * 60 * 1000);
  }
  function computeLaunchAndDuration(dist, nobles, arrivalStr) {
    let travelMs = getTravelMs(dist, nobles);
    let arrDate = parseArrivalDate(arrivalStr);
    if (!arrDate) return { launchStr: '-', durationStr: formatDurationMs(travelMs), arrivalStr: arrivalStr || '-' };
    return { launchStr: formatArrivalDate(new Date(arrDate.getTime() - travelMs)), durationStr: formatDurationMs(travelMs), arrivalStr: formatArrivalDate(arrDate) };
  }

  (function loadVillageData(){
    const s = JSON.parse(localStorage.getItem(`village_list_settings_${game_data.world}`)) ?? { lastCheckedAt: null, villages: {} };
    if (!s.lastCheckedAt || Math.abs(Date.now() - new Date(s.lastCheckedAt).getTime()) / 36e5 > 1) {
      twLib.get({
        url: location.origin + '/map/village.txt',
        success: function (txt) {
          storedVillageList = txt.match(/[^\r\n]+/g).map(line => {
            const [id, name, x, y, player_id] = line.split(',');
            return { id, name, player_id, coordinates: `${x}|${y}` };
          });
          localStorage.setItem(`village_list_settings_${game_data.world}`, JSON.stringify({ lastCheckedAt: new Date(), villages: LZString.compressToUTF16(JSON.stringify(storedVillageList)) }));
          $('#twCacheCount').text(storedVillageList.length);
        }
      });
    } else {
      storedVillageList = JSON.parse(LZString.decompressFromUTF16(s.villages)) || {};
    }
  })();

  $('#twAdvancedScannerWin').remove();

  const ls = (k, fb) => localStorage.getItem(`tw_scanner_${k}_${game_data.world}`) ?? fb;
  const savedEnemy = ls('enemy', ''), savedOwn = ls('own', ''), savedTop = ls('top', '10'), savedMaxDist = ls('maxdist', '');
  const savedFetchCmds = ls('fetchcmds', 'true') !== 'false';
  const savedAttacks = ls('attacks', 'true') !== 'false', savedSupports = ls('supports', 'true') !== 'false', savedReturns = ls('returns', 'true') !== 'false';
  const savedHideRes = ls('hidereservations', 'false') === 'true', savedNobleSearch = ls('noblesearch', 'true') !== 'false';
  const savedTribeTroops = ls('usetribetroops', 'false') === 'true';
  const savedFilterOff = ls('filteroff', 'false') === 'true', savedMinAxes = ls('minaxes', '4000');
  const savedFilterNoble = ls('filternoble', 'false') === 'true', savedMinNobles = ls('minnobles', '1');
  const savedRatioEn = ls('ratio_en', 'true') !== 'false', savedRatioMode = ls('ratiomode', 'casual'), savedRatioDir = ls('ratiodir', 'both');
  const savedCustomRatio = ls('customratio', '20'), savedCasualPct = ls('casualpct', '20'), savedBp = ls('bpthreshold', '1500');
  const savedShowUnpaired = ls('showunpaired', 'true') === 'true';
  const savedArrival = ls('arrival_global', ''), savedMsMin = ls('ms_min', '0'), savedMsMax = ls('ms_max', '999'), savedSpeed = ls('speed_unit', 'auto');

  const defaultArrival = () => {
    if (savedArrival) return savedArrival;
    let d = new Date(Date.now() + 3600000); d.setMilliseconds(0);
    return formatArrivalDate(d);
  };

  $('body').append(`
  <div id="twAdvancedScannerWin" style="position:fixed;top:40px;left:60px;z-index:99999;background:#f4e4bc;border:2px solid #7d510f;width:980px;height:870px;box-shadow:0 0 15px rgba(0,0,0,.5);display:flex;flex-direction:column;border-radius:6px;font-family:Verdana;font-size:11px;">
    <div id="twScannerHeader" style="background:linear-gradient(to bottom,#f4e4bc,#e3c696);border-bottom:1px solid #7d510f;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;cursor:move;user-select:none;flex-shrink:0;">
      <h3 style="margin:0;color:#5b3511;font-size:14px;">🎯 🤡Сканер + Планер20%-Код <small style="font-size:10px;color:darkblue">(${version})</small></h3>
      <button onclick="$('#twAdvancedScannerWin').remove();$('#twVillageActionPopup').remove();" style="padding:2px 6px;font-weight:bold;background:#d9534f;color:#fff;border:1px solid #b52b27;cursor:pointer;">✕</button>
    </div>
    <div style="padding:10px;flex-grow:1;overflow:hidden;display:flex;flex-direction:column;gap:7px;">
      <div style="background:#fff8e8;border:1px solid #d8c29d;padding:6px 10px;border-radius:4px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between;flex-shrink:0;">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <span>Кэш деревень: <b id="twCacheCount" style="color:#8c6723;">${Object.keys(storedVillageList).length}</b></span>
          <label><input type="checkbox" id="twSelectAllCheckbox"> Выбрать все</label>
          <label><input type="checkbox" id="twHideReservations" ${savedHideRes?'checked':''}> Убрать бронь</label>
          <label><input type="checkbox" id="twNobleSearch" ${savedNobleSearch?'checked':''}> Поиск атак дворянином</label>
          <label><input type="checkbox" id="twFetchCmds" ${savedFetchCmds?'checked':''}> Приказы</label>
          <label><input type="checkbox" id="twShowAttacks" ${savedAttacks?'checked':''}> 🟢 Атаки</label>
          <label><input type="checkbox" id="twShowSupports" ${savedSupports?'checked':''}> 🔵 Подкреп</label>
          <label><input type="checkbox" id="twShowReturns" ${savedReturns?'checked':''}> 🟠 Возвраты</label>
        </div>
        <button id="twClearInputsBtn" style="background:#d9534f;color:#fff;border:1px solid #b52b27;padding:2px 8px;cursor:pointer;font-size:10px;font-weight:bold;">🗑️ Очистить</button>
      </div>

      <div style="background:#e9f5e9;border:1px solid #81c784;padding:5px 10px;border-radius:4px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex-shrink:0;">
        <label style="color:#1b5e20;font-weight:bold;"><input type="checkbox" id="twRatioEnabled" ${savedRatioEn?'checked':''}> Фильтр соотношений</label>
        <select id="twRatioMode" style="padding:2px 6px;font-size:11px;font-weight:bold;">
          <option value="casual" ${savedRatioMode==='casual'?'selected':''}>Казуал (±% от очков)</option>
          <option value="auto" ${savedRatioMode==='auto'?'selected':''}>Авто из настроек мира</option>
          <option value="20_1" ${savedRatioMode==='20_1'?'selected':''}>20 к 1</option>
          <option value="custom_ratio" ${savedRatioMode==='custom_ratio'?'selected':''}>Свой (X к 1)</option>
          <option value="off" ${savedRatioMode==='off'?'selected':''}>Без лимита</option>
        </select>
        <select id="twRatioDir" style="padding:2px 6px;font-size:11px;">
          <option value="both" ${savedRatioDir==='both'?'selected':''}>Симметрично (Casual)</option>
          <option value="one_way" ${savedRatioDir==='one_way'?'selected':''}>В одну сторону</option>
        </select>
        <div id="twCustomRatioBox" style="display:${savedRatioMode==='custom_ratio'?'flex':'none'};align-items:center;gap:4px;">
          <input type="text" id="twCustomRatio" value="${savedCustomRatio}" style="width:46px;text-align:center;"><span>к 1</span>
        </div>
        <div id="twCasualPctBox" style="display:${savedRatioMode==='casual'?'flex':'none'};align-items:center;gap:4px;">
          <span>±</span><input type="text" id="twCasualPct" value="${savedCasualPct}" style="width:46px;text-align:center;"><span>%</span>
        </div>
        <label style="color:#1b5e20;font-size:10px;"><input type="checkbox" id="twShowUnpaired" ${savedShowUnpaired?'checked':''}> Показывать «нет пары»</label>
        <span style="font-size:10px;color:#2e7d32;">Защита: <input type="number" id="twBpThreshold" value="${savedBp}" style="width:58px;text-align:center;"></span>
        <button id="twApplyRatioBtn" style="background:#2e7d32;color:#fff;border:1px solid #1b5e20;padding:2px 8px;cursor:pointer;font-size:10px;font-weight:bold;border-radius:3px;">Применить</button>
        <span id="twRatioInfo" style="font-size:10px;color:#1b5e20;"></span>
      </div>

      <div id="twWorldConfigBar" style="background:#fff8e1;border:1px solid #e0c070;padding:4px 8px;border-radius:4px;font-size:10px;color:#5b3511;flex-shrink:0;">
        Настройки мира: <i>загрузятся при сканировании</i>. Кликните по игроку в «Пары», чтобы выбрать его деревни для плана.
      </div>

      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#f1e3c8;border:1px solid #c8b18a;padding:6px 10px;border-radius:4px;flex-shrink:0;">
        <label style="color:#7d0f0f;font-weight:bold;"><input type="checkbox" id="twUseTribeTroops" ${savedTribeTroops?'checked':''}> Авто-подтяжка войск</label>
        <label style="color:#5b3511;font-weight:bold;"><input type="checkbox" id="twFilterOff" ${savedFilterOff?'checked':''}> Искать офф</label>
        <span style="font-size:10px;">Мин. топоров: <input type="number" id="twMinAxes" value="${savedMinAxes}" style="width:58px;text-align:center;"></span>
        <label style="color:#5b3511;font-weight:bold;"><input type="checkbox" id="twFilterNoble" ${savedFilterNoble?'checked':''}> Искать дворов</label>
        <span style="font-size:10px;">Мин. дворов: <input type="number" id="twMinNobles" value="${savedMinNobles}" style="width:38px;text-align:center;"></span>
      </div>

      <div style="display:flex;gap:8px;flex-shrink:0;">
        <div style="flex:1;"><b>Враги:</b><br><input type="text" id="twEnemyInput" value="${escapeHtml(savedEnemy)}" style="width:100%;padding:3px;"></div>
        <div style="flex:1;"><b>Свои:</b><br><input type="text" id="twOwnInput" value="${escapeHtml(savedOwn)}" style="width:100%;padding:3px;"></div>
      </div>

      <div style="display:flex;gap:8px;flex-shrink:0;">
        <div style="flex:1;"><b>Топ ближайших своих деревень:</b><br><input type="number" id="twTopLimit" value="${savedTop}" min="1" max="30" style="width:100%;padding:3px;"></div>
        <div style="flex:1;"><b>Макс. расстояние:</b><br><input type="number" id="twMaxDist" value="${escapeHtml(savedMaxDist)}" placeholder="без лимита" style="width:100%;padding:3px;"></div>
      </div>

      <div style="background:#efe4ca;border:1px solid #b59867;padding:5px 10px;border-radius:4px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex-shrink:0;">
        <b style="color:#5b3511;">⏱️ Общий приход:</b>
        <input type="text" id="twGlobalArrivalInput" value="${defaultArrival()}" style="width:185px;padding:2px 5px;font-family:monospace;font-size:11px;">
        <select id="twSpeedUnitSelect" style="padding:2px;font-size:11px;">
          <option value="auto" ${savedSpeed==='auto'?'selected':''}>Авто</option>
          <option value="snob" ${savedSpeed==='snob'?'selected':''}>Двор (35)</option>
          <option value="ram" ${savedSpeed==='ram'?'selected':''}>Таран (30)</option>
          <option value="axe" ${savedSpeed==='axe'?'selected':''}>Топор (18)</option>
          <option value="light" ${savedSpeed==='light'?'selected':''}>ЛК (10)</option>
        </select>
        <span>Рандом мс:</span>
        <input type="number" id="twMsMin" value="${savedMsMin}" min="0" max="999" style="width:46px;text-align:center;">..
        <input type="number" id="twMsMax" value="${savedMsMax}" min="0" max="999" style="width:46px;text-align:center;">
        <button id="twApplyGlobalArrivalBtn" style="background:#5b3511;color:#fff;border:1px solid #3a2007;padding:2px 8px;cursor:pointer;font-size:10px;font-weight:bold;border-radius:3px;">🎲 Применить ко всем</button>
      </div>

      <div style="display:flex;gap:6px;align-items:center;flex-shrink:0;">
        <label style="display:flex;align-items:center;gap:4px;background:#fff8e8;border:1px solid #7d0f0f;padding:5px 8px;border-radius:3px;cursor:pointer;font-weight:bold;color:#7d0f0f;">
          <input type="checkbox" id="twSelectEnemiesOnlyChk"> Все враги
        </label>
        <button id="twStartScanBtn" style="flex:2;background:#7d0f0f;color:#fff;border:1px solid #4a0606;padding:6px;cursor:pointer;font-weight:bold;">🚀 Запустить сканирование</button>
        <button id="twCollectEnemyCoordsBtn" style="flex:2;background:#1565c0;color:#fff;border:1px solid #0d47a1;padding:6px;cursor:pointer;font-weight:bold;display:none;">📍 Собрать координаты</button>
        <button id="twMakePlanBtn" style="flex:2;background:#b26a00;color:#fff;border:1px solid #6b3e00;padding:6px;cursor:pointer;font-weight:bold;display:none;">📋 Составить план</button>
        <button id="twCopyTableBtn" style="flex:2;background:#2e7d32;color:#fff;border:1px solid #1b4e1f;padding:6px;cursor:pointer;font-weight:bold;display:none;">📋 Копировать в Таблицы</button>
      </div>

      <div id="twScanResults" style="background:#fff;border:1px solid #7d510f;padding:8px;flex-grow:1;overflow-y:auto;border-radius:4px;">Настройте цели и нажмите запуск сканирования.</div>

      <div id="twPlanOutputContainer" style="background:#fffde8;border:1px solid #7d510f;padding:8px;display:none;height:220px;flex-shrink:0;flex-direction:column;border-radius:4px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <b style="color:#5b3511;">📝 План атак:</b>
          <div style="display:flex;gap:6px;">
            <button id="twCopyPlanBtn" style="background:#2e7d32;color:#fff;border:0;padding:3px 10px;cursor:pointer;font-size:10px;font-weight:bold;">📋 Копировать</button>
            <button id="twClearPlanBtn" style="background:#d9534f;color:#fff;border:0;padding:3px 10px;cursor:pointer;font-size:10px;font-weight:bold;">✕</button>
          </div>
        </div>
        <div id="twPlanBoxesArea" style="flex-grow:1;overflow-y:auto;background:#fff;border:1px solid #d8c29d;padding:6px;"></div>
        <textarea id="twPlanOutputText" style="display:none;"></textarea>
      </div>

      <div id="twEnemyCoordsContainer" style="background:#eef6ff;border:1px solid #1565c0;padding:8px;display:none;height:110px;flex-shrink:0;flex-direction:column;border-radius:4px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <b style="color:#0d47a1;">📍 Координаты (<span id="twEnemyCoordsCount">0</span>):</b>
          <div style="display:flex;gap:6px;">
            <button id="twCopyEnemyCoordsBtn" style="background:#2e7d32;color:#fff;border:0;padding:3px 10px;cursor:pointer;font-size:10px;font-weight:bold;">📋 Копировать</button>
            <button id="twClearEnemyCoordsBtn" style="background:#d9534f;color:#fff;border:0;padding:3px 10px;cursor:pointer;font-size:10px;font-weight:bold;">✕</button>
          </div>
        </div>
        <textarea id="twEnemyCoordsText" style="flex-grow:1;width:100%;resize:none;font-family:monospace;font-size:11px;"></textarea>
      </div>
    </div>
  </div>`);

  (function(){
    const win = document.getElementById('twAdvancedScannerWin'), hdr = document.getElementById('twScannerHeader');
    let drag = false, sx = 0, sy = 0, sl = 0, st = 0;
    hdr.addEventListener('mousedown', e => {
      if (['BUTTON','INPUT','LABEL','SELECT'].includes(e.target.tagName)) return;
      drag = true; sx = e.clientX; sy = e.clientY;
      const r = win.getBoundingClientRect(); sl = r.left; st = r.top; e.preventDefault();
    });
    document.addEventListener('mousemove', e => { if (!drag) return; win.style.left = (sl + e.clientX - sx) + 'px'; win.style.top = (st + e.clientY - sy) + 'px'; });
    document.addEventListener('mouseup', () => drag = false);
  })();

  function saveState() {
    const set = (k, v) => localStorage.setItem(`tw_scanner_${k}_${game_data.world}`, String(v));
    set('enemy', $('#twEnemyInput').val()); set('own', $('#twOwnInput').val());
    set('top', $('#twTopLimit').val()); set('maxdist', $('#twMaxDist').val());
    set('fetchcmds', $('#twFetchCmds').is(':checked')); set('attacks', $('#twShowAttacks').is(':checked'));
    set('supports', $('#twShowSupports').is(':checked')); set('returns', $('#twShowReturns').is(':checked'));
    set('hidereservations', $('#twHideReservations').is(':checked')); set('noblesearch', $('#twNobleSearch').is(':checked'));
    set('usetribetroops', $('#twUseTribeTroops').is(':checked')); set('filteroff', $('#twFilterOff').is(':checked'));
    set('minaxes', $('#twMinAxes').val()); set('filternoble', $('#twFilterNoble').is(':checked')); set('minnobles', $('#twMinNobles').val());
    set('ratio_en', $('#twRatioEnabled').is(':checked')); set('ratiomode', $('#twRatioMode').val());
    set('ratiodir', $('#twRatioDir').val()); set('customratio', $('#twCustomRatio').val());
    set('casualpct', $('#twCasualPct').val()); set('bpthreshold', $('#twBpThreshold').val());
    set('showunpaired', $('#twShowUnpaired').is(':checked')); set('arrival_global', $('#twGlobalArrivalInput').val());
    set('ms_min', $('#twMsMin').val()); set('ms_max', $('#twMsMax').val()); set('speed_unit', $('#twSpeedUnitSelect').val());
  }

  $('#twAdvancedScannerWin input, #twAdvancedScannerWin select').on('input change', function() {
    saveState();
    const id = $(this).attr('id');
    if (id === 'twRatioMode') {
      const v = $(this).val();
      $('#twCustomRatioBox').css('display', v === 'custom_ratio' ? 'flex' : 'none');
      $('#twCasualPctBox').css('display', v === 'casual' ? 'flex' : 'none');
      if (v === 'casual') $('#twRatioDir').val('both');
    }
    if (['twHideReservations','twNobleSearch','twRatioEnabled','twRatioMode','twRatioDir','twCustomRatio','twCasualPct','twBpThreshold','twShowUnpaired'].includes(id)) {
      renderScanResults();
    }
  });

  $('#twApplyRatioBtn').click(() => { $('#twRatioEnabled').prop('checked', true); saveState(); renderScanResults(); });

  $('#twApplyGlobalArrivalBtn').click(() => {
    saveState();
    const base = parseArrivalDate($('#twGlobalArrivalInput').val());
    if (!base) return alert('Неверная дата прихода');
    const a = $('#twMsMin').val(), b = $('#twMsMax').val();
    $('#twScanResults .nearby-arrival-input').each(function() {
      const d = new Date(base.getTime()); d.setMilliseconds(randomMs(a, b));
      $(this).val(formatArrivalDate(d));
    });
  });

  $('#twSelectAllCheckbox').change(function() {
    const c = $(this).is(':checked');
    $('#twScanResults .enemy-village-chk, #twScanResults .own-village-chk:visible').prop('checked', c);
    $('#twSelectEnemiesOnlyChk').prop('checked', c);
  });

  $('#twSelectEnemiesOnlyChk').change(function() {
    const c = $(this).is(':checked');
    $('#twScanResults .enemy-village-chk').prop('checked', c);
    if (!c) $('#twSelectAllCheckbox').prop('checked', false);
  });

  $('#twClearInputsBtn').click(() => {
    activePlayerFilterByTarget = {};
    $('#twEnemyInput, #twOwnInput, #twMaxDist').val('');
    $('#twScanResults').html('Очищено.');
    $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn, #twPlanOutputContainer, #twEnemyCoordsContainer').hide();
  });

  function getMatchedOwnPlayersForEnemy(enemyItem, mode, dir, customRatio, casualPct, maxDist, ov) {
    if (ov === 'block') return [];
    if (mode === 'off' || ov === 'allow') return (window.twOwnPlayersList || []).slice();
    const matched = [];
    for (const op of (window.twOwnPlayersList || [])) {
      if (!canAttackByRatio(op.points, enemyItem.enemyPoints, mode, customRatio, casualPct, dir, window.twWorldConfig)) continue;
      let minDist = Infinity;
      for (const v of (enemyItem.ownVillagesByPlayer?.[op.id] || [])) {
        const d = Math.hypot(enemyItem.x - v.x, enemyItem.y - v.y);
        if (maxDist !== null && d > maxDist) continue;
        if (d < minDist) minDist = d;
      }
      if (maxDist === null || minDist < Infinity) {
        matched.push({ id: op.id, name: op.name, points: op.points, minDist: minDist === Infinity ? null : minDist });
      }
    }
    matched.sort((a, b) => (a.minDist ?? 9e9) - (b.minDist ?? 9e9));
    return matched;
  }

  function evaluateItemRatio(item) {
    const mode = $('#twRatioMode').val(), dir = $('#twRatioDir').val();
    const customRatio = $('#twCustomRatio').val(), casualPct = $('#twCasualPct').val();
    const maxDistVal = $('#twMaxDist').val().trim();
    const maxDist = maxDistVal !== '' ? parseFloat(maxDistVal) : null;
    const ov = loadOverrides()[normKey(item.enemyPlayer)] || null;
    const matchedPlayers = getMatchedOwnPlayersForEnemy(item, mode, dir, customRatio, casualPct, maxDist, ov);
    const win = getAttackWindowRange(item.enemyPoints || 0, mode, customRatio, casualPct, window.twWorldConfig);
    let ok = true, reason = '';
    if (ov === 'block') { ok = false; reason = 'блок вручную'; }
    else if (mode !== 'off' && ov !== 'allow') {
      ok = matchedPlayers.length > 0;
      if (!ok) reason = `нет пары (${formatPoints(win.min)}–${formatPoints(win.max)})`;
    }
    return {
      visible: $('#twRatioEnabled').is(':checked') ? (ok || $('#twShowUnpaired').is(':checked')) : true,
      rawOk: ok, reason, override: ov, matchedPlayers,
      rangeText: mode === 'off' ? '∞' : `${formatPoints(win.min)}–${formatPoints(win.max)}`
    };
  }

  function renderScanResults() {
    const $res = $('#twScanResults');
    if (!window.scannedEnemyData.length) return $res.html('Нет данных сканирования.');

    const ratioEnabled = $('#twRatioEnabled').is(':checked');
    const mode = $('#twRatioMode').val(), dir = $('#twRatioDir').val();
    const customRatio = $('#twCustomRatio').val(), casualPct = $('#twCasualPct').val();
    const bpThreshold = Math.max(0, parseInt($('#twBpThreshold').val(), 10) || 0);
    const hideRes = $('#twHideReservations').is(':checked'), nobleSearch = $('#twNobleSearch').is(':checked');
    const topLimit = parseInt($('#twTopLimit').val(), 10) || 10;
    const overrides = loadOverrides();

    const uniqueEnemies = new Map();
    window.scannedEnemyData.forEach(it => {
      const ev = evaluateItemRatio(it);
      if (!uniqueEnemies.has(it.enemyPlayerId)) uniqueEnemies.set(it.enemyPlayerId, ev.rawOk);
    });
    const withPair = [...uniqueEnemies.values()].filter(Boolean).length;

    const filtered = window.scannedEnemyData.filter(it => {
      if (hideRes && it.isReserved) return false;
      if (!nobleSearch && it.hasNobles) return false;
      return evaluateItemRatio(it).visible;
    });

    $('#twRatioInfo').text(ratioEnabled ? `Врагов: ${uniqueEnemies.size} (с парой: ${withPair}, без пары: ${uniqueEnemies.size - withPair}) | Деревень: ${filtered.length}/${window.scannedEnemyData.length}` : '');

    let html = `<div style="background:#fff8e8;border:1px solid #d8c29d;padding:5px 8px;border-radius:4px;margin-bottom:8px;">
      <b>📊 Деревень врага: ${window.scannedEnemyData.length} (показано: ${filtered.length})</b> — Игроков: <b>${uniqueEnemies.size}</b>, с парой: <b style="color:#1b5e20;">${withPair}</b>, без пары: <b style="color:#b71c1c;">${uniqueEnemies.size - withPair}</b>
    </div>`;

    if (!filtered.length) {
      html += '<i>Нет целей по заданным фильтрам.</i>';
    } else {
      filtered.forEach(item => {
        const ev = evaluateItemRatio(item);
        const pKey = normKey(item.enemyPlayer);
        const ov = overrides[pKey] || null;
        const activePlayerFilter = activePlayerFilterByTarget[item.coord] || '';
        const allowedKeys = new Set(ev.matchedPlayers.map(p => normKey(p.name)));

        const chips = ev.matchedPlayers.length
          ? `<button class="twPlayerFilterChip" data-target="${escapeHtml(item.coord)}" data-player="" style="cursor:pointer;font-size:9px;padding:0 5px;border-radius:3px;border:1px solid #8c6723;background:${!activePlayerFilter?'#8c6723':'#fff'};color:${!activePlayerFilter?'#fff':'#5b3511'};font-weight:bold;">Все пары</button> ` +
            ev.matchedPlayers.slice(0, 15).map(p => {
              const sel = activePlayerFilter === normKey(p.name);
              return `<button class="twPlayerFilterChip" data-target="${escapeHtml(item.coord)}" data-player="${escapeHtml(normKey(p.name))}" style="cursor:pointer;font-size:9px;padding:0 5px;border-radius:3px;border:1px solid #66bb6a;background:${sel?'#2e7d32':'#e8f5e9'};color:${sel?'#fff':'#1b5e20'};">${escapeHtml(p.name)} (${formatPoints(p.points)}${p.minDist!==null?`, ${p.minDist.toFixed(1)}п`:''})</button>`;
            }).join(' ')
          : `<span style="color:#b71c1c;font-size:9px;">нет подходящих своих игроков</span>`;

        const ratioBar = `
          <div style="display:flex;flex-direction:column;gap:3px;margin:3px 0;font-size:10px;background:#f7f2e4;padding:4px 6px;border-radius:3px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span>🎯 Окно врага: <b>${ev.rangeText}</b> (игроков-пар: <b>${ev.matchedPlayers.length}</b>)${bpThreshold>0&&item.enemyPoints>0&&item.enemyPoints<=bpThreshold?' <span style="background:#fff3cd;padding:0 4px;border-radius:3px;">⚠️ защита</span>':''}${ov==='allow'?' <span style="color:#1b5e20;">✅</span>':ov==='block'?' <span style="color:#7d0f0f;">🔒</span>':''}${!ev.rawOk&&ev.reason?` <span style="color:#b71c1c;">(${escapeHtml(ev.reason)})</span>`:''}</span>
              <span style="display:flex;gap:3px;">
                <button class="twOverrideBtn" data-player="${escapeHtml(pKey)}" data-mode="allow" style="cursor:pointer;font-size:9px;padding:0 4px;">✅</button>
                <button class="twOverrideBtn" data-player="${escapeHtml(pKey)}" data-mode="block" style="cursor:pointer;font-size:9px;padding:0 4px;">🔒</button>
                <button class="twOverrideBtn" data-player="${escapeHtml(pKey)}" data-mode="clear" style="cursor:pointer;font-size:9px;padding:0 4px;">↩️</button>
              </span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:3px;align-items:center;">⚔️ Пары: ${chips}</div>
          </div>`;

        // Балансируем строки: по 2 ближайших деревни на каждого игрока-пару (до topLimit*2), либо все строки выбранного игрока
        const candidateRows = (item.candidateRows || []).filter(r => {
          const rKey = normKey(r.owner);
          if (activePlayerFilter) return rKey === activePlayerFilter;
          if (!ratioEnabled || mode === 'off' || ov === 'allow') return true;
          if (ov === 'block') return false;
          return allowedKeys.has(rKey) && canAttackByRatio(r.ownPoints, item.enemyPoints, mode, customRatio, casualPct, dir, window.twWorldConfig);
        });

        let selectedRows = [];
        if (activePlayerFilter) {
          selectedRows = candidateRows.slice(0, topLimit);
        } else {
          const perPlayerCount = {};
          for (const r of candidateRows) {
            const k = normKey(r.owner);
            const c = perPlayerCount[k] || 0;
            if (c < 2) {
              selectedRows.push(r);
              perPlayerCount[k] = c + 1;
            }
            if (selectedRows.length >= Math.max(topLimit, ev.matchedPlayers.length * 2)) break;
          }
        }

        let rowsHtml = '';
        if (!selectedRows.length) {
          rowsHtml = `&nbsp;&nbsp;<i>Нет подходящих своих деревень по текущему фильтру.</i><br>`;
        } else {
          selectedRows.forEach((r, idx) => {
            rowsHtml += `<div style="display:flex;justify-content:space-between;align-items:center;margin:2px 0 2px 15px;background:#fffcf2;padding:3px 6px;border:1px solid #ebd9b5;border-radius:3px;gap:6px;" data-rally-url="${escapeHtml(r.rallyUrl)}" data-vcoord="${escapeHtml(r.coord)}" data-dist="${r.dist.toFixed(4)}" data-owner-points="${r.ownPoints}">
              <label style="cursor:pointer;flex-grow:1;" data-owner="${escapeHtml(r.owner)}"><input type="checkbox" class="own-village-chk" style="vertical-align:-2px;margin-right:3px;"> ${idx+1}. ${escapeHtml(r.name)} (${escapeHtml(r.coord)}) — <b>${r.dist.toFixed(1)} п.</b> [Игрок: ${escapeHtml(r.owner)} (${formatPoints(r.ownPoints)} оч.)] <span style="color:#7d0f0f;">(Тип: <b>${r.troopType.toUpperCase()}</b> | Топоры: ${r.axes}, Дворы: ${r.nobles})</span></label>
              <div style="display:flex;gap:5px;align-items:center;font-size:10px;flex-shrink:0;">
                <input type="text" class="nearby-arrival-input" value="${escapeHtml(r.arrival)}" style="width:155px;font-family:monospace;font-size:10px;padding:1px 4px;">
                <span>Офф: <input type="number" class="nearby-off-input" value="${r.axes}" min="0" style="width:45px;text-align:center;"></span>
                <span>Двор: <input type="number" class="nearby-noble-input" value="${r.nobles}" min="0" style="width:35px;text-align:center;"></span>
              </div>
            </div>`;
          });
        }

        html += item.headerHtml + ratioBar + rowsHtml + item.footerHtml;
      });
    }

    $res.html(html);

    $res.find('.twPlayerFilterChip').off('click').on('click', function() {
      const t = $(this).attr('data-target'), p = $(this).attr('data-player') || '';
      activePlayerFilterByTarget[t] = p;
      renderScanResults();
    });

    $res.find('.twOverrideBtn').off('click').on('click', function() {
      const pKey = $(this).attr('data-player'), m = $(this).attr('data-mode');
      const map = loadOverrides();
      if (m === 'clear') delete map[pKey]; else map[pKey] = m;
      saveOverrides(map);
      renderScanResults();
    });
  }

  async function fetchTribeTroopsData(ownNamesMap) {
    let cache = {};
    if (!$('#twUseTribeTroops').is(':checked')) return cache;
    try {
      const base = location.origin + '/game.php?' + (window.sitter_id ? `t=${window.sitter_id}&` : '');
      const html = await $.get(base + 'screen=ally&mode=members_defense');
      const opts = {};
      $($.parseHTML(html)).find("[name='player_id'] option:enabled").each(function() { opts[$(this).text().trim().toLowerCase()] = $(this).val(); });
      const targets = Object.keys(ownNamesMap).filter(k => opts[k]).map(k => opts[k]);
      for (const id of targets) {
        await new Promise(r => setTimeout(r, 250));
        try {
          const d = await $.get(base + 'screen=ally&mode=members_defense&player_id=' + id);
          const wrap = document.createElement('div'); wrap.innerHTML = d;
          const tbl = wrap.querySelector('.w100')?.parentNode?.querySelector('table');
          if (!tbl) continue;
          for (let j = 1; j < tbl.rows.length; j++) {
            const c = tbl.rows[j].cells;
            const coord = c?.[0]?.innerText.match(/\d+\|\d+/)?.[0];
            if (!coord) continue;
            const axes = parseInt(c[4]?.innerText.replace(/\./g,'') || 0, 10) || 0;
            const light = parseInt(c[7]?.innerText.replace(/\./g,'') || 0, 10) || 0;
            const ram = parseInt(c[10]?.innerText.replace(/\./g,'') || 0, 10) || 0;
            const nobles = parseInt(c[14]?.innerText.replace(/\./g,'') || 0, 10) || 0;
            const spear = parseInt(c[2]?.innerText.replace(/\./g,'') || 0, 10) || 0;
            const sword = parseInt(c[3]?.innerText.replace(/\./g,'') || 0, 10) || 0;
            const heavy = parseInt(c[9]?.innerText.replace(/\./g,'') || 0, 10) || 0;
            cache[coord] = { axes, nobles, type: (axes + light*4 + ram*5) > (spear + sword + heavy*6) ? 'офф' : 'дефф' };
          }
        } catch (e) {}
      }
    } catch (e) {}
    return cache;
  }

  $('#twStartScanBtn').click(async function() {
    saveState();
    const enemyInput = $('#twEnemyInput').val().trim(), ownInput = $('#twOwnInput').val().trim();
    if (!enemyInput || !ownInput) return alert('Заполните врагов и своих!');

    const maxDistVal = $('#twMaxDist').val().trim();
    const maxDist = maxDistVal !== '' ? parseFloat(maxDistVal) : null;
    const fetchCmds = $('#twFetchCmds').is(':checked');
    const showAtk = $('#twShowAttacks').is(':checked'), showSup = $('#twShowSupports').is(':checked'), showRet = $('#twShowReturns').is(':checked');
    const filterOff = $('#twFilterOff').is(':checked'), minAxes = parseInt($('#twMinAxes').val(), 10) || 4000;
    const filterNoble = $('#twFilterNoble').is(':checked'), minNobles = parseInt($('#twMinNobles').val(), 10) || 1;

    const $res = $('#twScanResults').html('🔄 Загрузка данных карты...');
    $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn, #twPlanOutputContainer, #twEnemyCoordsContainer').hide();
    window.scannedEnemyData = [];

    const mapBase = location.origin + '/map/';
    const baseGame = `game.php?${window.sitter_id?`t=${window.sitter_id}&`:''}${game_data.village?`village=${game_data.village}&`:''}`;

    const [pText, vText, aText, resHtml, cfgXml] = await Promise.all([
      $.get(mapBase + 'player.txt').catch(() => ''),
      $.get(mapBase + 'village.txt').catch(() => ''),
      $.get(mapBase + 'ally.txt').catch(() => ''),
      $.get(baseGame + 'screen=ally&mode=reservations').catch(() => ''),
      $.ajax({ url: location.origin + '/interface.php?func=get_config', dataType: 'text' }).catch(() => '')
    ]);

    window.twWorldConfig = parseWorldConfigXml(cfgXml);
    $('#twWorldConfigBar').html(`Мир <b>${escapeHtml(game_data.world)}</b>: соотношение <b>${window.twWorldConfig.ratio}:1</b>${window.twWorldConfig.speed?`, скорость: <b>${window.twWorldConfig.speed}</b>`:''}. Показываются ближайшие деревни каждого игрока-пары.`);

    const reservations = {};
    $(resHtml).find('tr[id^="reservation_"]').each(function() {
      const tds = $(this).find('td');
      const m = tds.eq(0).find('a').first().text().match(coordinateRegex);
      if (m && tds.length >= 5) reservations[m[0]] = { claimant: tds.eq(3).text().trim(), expires: tds.eq(4).text().trim() };
    });

    const allyTagToId = {};
    aText.split('\n').forEach(line => {
      const p = line.split(',');
      if (p.length >= 3) {
        const tag = decodeURIComponent(p[2].replace(/\+/g,' ')).trim().toLowerCase();
        allyTagToId[tag.replace(/^\[|\]$/g,'')] = p[0].trim();
      }
    });

    const enemyQ = enemyInput.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const ownQ = ownInput.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const enemyAllies = new Set(), enemyNames = new Set(), ownAllies = new Set(), ownNames = new Set(), ownNamesMap = {};
    enemyQ.forEach(q => { const c = q.replace(/^\[|\]$/g,''); allyTagToId[c] ? enemyAllies.add(allyTagToId[c]) : enemyNames.add(q); });
    ownQ.forEach(q => { const c = q.replace(/^\[|\]$/g,''); allyTagToId[c] ? ownAllies.add(allyTagToId[c]) : (ownNames.add(q), ownNamesMap[q] = true); });

    const enemyIds = new Set(), ownIds = new Set(), players = {};
    window.twOwnPlayersList = [];
    pText.split('\n').forEach(line => {
      const p = line.split(',');
      if (p.length >= 5) {
        const id = p[0].trim(), name = decodeURIComponent(p[1].replace(/\+/g,' ')), allyId = p[2].trim(), pts = parseInt(p[4], 10) || 0;
        players[id] = { name, allyId, points: pts };
        const low = name.toLowerCase();
        if (enemyAllies.has(allyId) || enemyNames.has(low)) enemyIds.add(id);
        if (ownAllies.has(allyId) || ownNames.has(low)) {
          ownIds.add(id); ownNamesMap[low] = true;
          window.twOwnPlayersList.push({ id, name, points: pts });
        }
      }
    });

    if (!enemyIds.size || !ownIds.size) return $res.html('<span style="color:red;">❌ Враги или свои не найдены!</span>');

    const troopsCache = await fetchTribeTroopsData(ownNamesMap);
    const enemyVillages = [], ownVillages = [], ownByPlayer = {};
    vText.split('\n').forEach(line => {
      const p = line.split(',');
      if (p.length >= 5) {
        const id = p[0].trim(), name = decodeURIComponent(p[1].replace(/\+/g,' ')), x = +p[2], y = +p[3], pid = p[4].trim(), coord = `${x}|${y}`;
        if (enemyIds.has(pid)) enemyVillages.push({ id, name, x, y, playerId: pid, coord });
        if (ownIds.has(pid)) {
          const ti = troopsCache[coord] || { axes: 0, nobles: 0, type: 'офф' };
          const obj = { id, name, x, y, playerId: pid, coord, axes: ti.axes, nobles: ti.nobles, troopType: ti.type };
          ownVillages.push(obj);
          (ownByPlayer[pid] = ownByPlayer[pid] || []).push(obj);
        }
      }
    });

    const baseArr = parseArrivalDate($('#twGlobalArrivalInput').val()) || new Date(Date.now() + 3600000);
    const msA = $('#twMsMin').val(), msB = $('#twMsMax').val();

    for (const ev of enemyVillages) {
      const ownerObj = players[ev.playerId] || { name: 'Неизвестно', points: 0 };
      const resInfo = reservations[ev.coord];
      const infoUrl = `${game_data.link_base_pure}info_village&id=${ev.id}`;

      const headerHtml = `<div style="border-bottom:1px solid #c1a264;padding:6px 0;margin-bottom:6px;" data-target-coord="${ev.coord}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <div style="font-weight:bold;color:#7d0f0f;" data-enemy-name="${escapeHtml(ownerObj.name)}" data-village-name="${escapeHtml(ev.name)}" data-village-coord="${ev.coord}">
            <input type="checkbox" class="enemy-village-chk" style="vertical-align:-2px;margin-right:3px;">
            🎯 [Враг: ${escapeHtml(ownerObj.name)} (${formatPoints(ownerObj.points)} оч.)] Деревня:
            <a href="${infoUrl}" target="_blank" style="color:#7d0f0f;text-decoration:underline;">${escapeHtml(ev.name)} (${ev.coord})</a>
          </div>
          <a href="${infoUrl}" target="_blank" style="background:#8c6723;color:#fff;padding:2px 6px;border-radius:3px;text-decoration:none;font-size:10px;font-weight:bold;">🔍 Смотр</a>
        </div>
        ${resInfo ? `<div style="color:red;font-weight:bold;font-size:10px;">[🔒 Бронь: ${escapeHtml(resInfo.claimant)} до ${escapeHtml(resInfo.expires)}]</div>` : ''}`;

      let dists = ownVillages.map(tv => ({
        tv,
        dist: Math.hypot(ev.x - tv.x, ev.y - tv.y),
        owner: (players[tv.playerId] || { name: 'Неизвестно' }).name,
        ownPoints: (players[tv.playerId] || { points: 0 }).points
      }));
      if (maxDist !== null) dists = dists.filter(d => d.dist <= maxDist);
      if (filterOff) dists = dists.filter(d => d.tv.troopType === 'офф' && d.tv.axes >= minAxes);
      if (filterNoble) dists = dists.filter(d => d.tv.nobles >= minNobles);
      dists.sort((a, b) => a.dist - b.dist);

      const [tx, ty] = ev.coord.split('|');
      const candidateRows = dists.map(it => {
        const arr = new Date(baseArr.getTime()); arr.setMilliseconds(randomMs(msA, msB));
        return {
          name: it.tv.name,
          coord: it.tv.coord,
          dist: it.dist,
          owner: it.owner,
          ownPoints: it.ownPoints,
          troopType: it.tv.troopType,
          axes: it.tv.axes,
          nobles: it.tv.nobles,
          arrival: formatArrivalDate(arr),
          rallyUrl: `${location.origin}/game.php?village=${it.tv.id}&screen=place&x=${tx}&y=${ty}`
        };
      });

      let hasNobles = false, footerHtml = '';
      if (fetchCmds) {
        try {
          const infoHtml = await twLib.get({ url: infoUrl });
          const cmds = $(infoHtml).find('.commands-container');
          if (cmds.length && cmds.find('tr.command-row').length) {
            cmds.find('tr.command-row').each(function() {
              const $r = $(this), txt = $r.text();
              const isSup = $r.find('img[src*="support"]').length > 0 || txt.includes('Подкрепление');
              const isRet = $r.find('img[src*="return_"],img[src*="back"],img[src*="farm"]').length > 0 || txt.includes('возвращается');
              if ($r.find('img[src*="snob"]').length > 0) hasNobles = true;
              if ((isRet && !showRet) || (isSup && !showSup) || (!isSup && !isRet && !showAtk)) $r.remove();
            });
            if (cmds.find('tr.command-row').length) {
              footerHtml += `<div style="margin-top:4px;background:#fffde8;border:1px solid #d8c29d;padding:4px;"><b>Приказы:</b><table class="vis" style="width:100%;background:#fff;">${cmds.html()}</table></div>`;
            }
          }
        } catch (e) {}
      }
      footerHtml += '</div>';

      window.scannedEnemyData.push({
        coord: ev.coord, x: ev.x, y: ev.y, enemyPlayerId: ev.playerId,
        enemyPlayer: ownerObj.name, enemyPoints: ownerObj.points || 0, enemyName: ev.name,
        reservation: resInfo ? `Бронь: ${resInfo.claimant} (до ${resInfo.expires})` : 'Свободна',
        isReserved: !!resInfo, hasNobles, ownVillagesByPlayer: ownByPlayer,
        candidateRows, headerHtml, footerHtml
      });
    }

    renderScanResults();
    if (window.scannedEnemyData.length) $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn').show();
  });

  function buildPlanTableCode(rows) {
    let out = "[table]\n[**]Враг[||]Тип атаки[||]Кол-во[||]куда[||]Игрок[||]откуда[||]выход[||]в пути[||]приход[||]ссылка[/**]\n";
    rows.forEach(it => {
      const t = computeLaunchAndDuration(it.dist, it.noble, it.arrival);
      out += `[*][player]${it.enemy}[/player][|]${(parseInt(it.noble,10)||0)>0?'[unit]snob[/unit]':'[unit]ram[/unit]'}[|]${Math.max(1,parseInt(it.noble,10)||0)}[|][village]${it.toCoord}[/village][|][player]${it.owner}[/player][|][village]${it.fromCoord}[/village][|]${t.launchStr}[|]${t.durationStr}[|]${t.arrivalStr}[|][url=${it.rallyUrl}]Rally point[/url]\n`;
    });
    return out + "[/table]";
  }

  $('#twMakePlanBtn').click(() => {
    const byPlayer = {}; let cnt = 0;
    $('#twScanResults > div').each(function() {
      const $b = $(this);
      if (!$b.find('.enemy-village-chk').first().is(':checked')) return;
      const $h = $b.find('[data-enemy-name]').first();
      const enemy = $h.attr('data-enemy-name') || '', toCoord = $h.attr('data-village-coord') || '';
      $b.find('.own-village-chk:checked').each(function() {
        const $r = $(this).closest('[data-vcoord]'), owner = $r.find('label').attr('data-owner') || 'Неизвестно';
        (byPlayer[owner] = byPlayer[owner] || []).push({
          toCoord, enemy, owner, fromCoord: $r.attr('data-vcoord') || '',
          dist: parseFloat($r.attr('data-dist')) || 0, noble: $r.find('.nearby-noble-input').val() || 0,
          arrival: $r.find('.nearby-arrival-input').val() || $('#twGlobalArrivalInput').val() || '',
          rallyUrl: $r.attr('data-rally-url') || ''
        });
        cnt++;
      });
    });
    if (!cnt) return alert('Выберите хотя бы одну деревню!');
    let plain = [], boxes = '';
    Object.keys(byPlayer).sort().forEach(owner => {
      const blk = `[spoiler=${owner}]\n[code]\n${buildPlanTableCode(byPlayer[owner])}\n[/code]\n[/spoiler]`;
      plain.push(`План для игрока: ${owner}\n${blk}\n`);
      boxes += `<div style="border:1px solid #7d510f;background:#fffcf2;margin-bottom:6px;padding:6px;"><b>👤 ${escapeHtml(owner)}</b><pre style="margin:4px 0 0;white-space:pre-wrap;">${escapeHtml(blk)}</pre></div>`;
    });
    $('#twPlanOutputText').val(plain.join('\n'));
    $('#twPlanBoxesArea').html(boxes);
    $('#twPlanOutputContainer').css('display', 'flex');
  });

  $('#twCopyPlanBtn').click(() => navigator.clipboard?.writeText($('#twPlanOutputText').val()));
  $('#twClearPlanBtn').click(() => $('#twPlanOutputContainer').hide());

  $('#twCollectEnemyCoordsBtn').click(() => {
    const coords = [];
    $('#twScanResults > div').each(function() {
      if ($(this).find('.enemy-village-chk').first().is(':checked')) {
        const c = $(this).attr('data-target-coord');
        if (c && !coords.includes(c)) coords.push(c);
      }
    });
    if (!coords.length) return alert('Не выбрана деревня врага!');
    $('#twEnemyCoordsCount').text(coords.length);
    $('#twEnemyCoordsText').val(coords.join(' '));
    $('#twEnemyCoordsContainer').css('display', 'flex');
  });
  $('#twCopyEnemyCoordsBtn').click(() => navigator.clipboard?.writeText($('#twEnemyCoordsText').val()));
  $('#twClearEnemyCoordsBtn').click(() => $('#twEnemyCoordsContainer').hide());

  $('#twCopyTableBtn').click(() => {
    const tsv = ["Ник врага\tКоординаты врага\tНазвание врага\tБронь\tКоординаты свои\tНазвание свое\tРасстояние\tИгрок\tОфф\tДвор\tПриход"];
    $('#twScanResults > div').each(function() {
      const $b = $(this);
      if (!$b.find('.enemy-village-chk').first().is(':checked')) return;
      const ed = window.scannedEnemyData.find(d => d.coord === $b.attr('data-target-coord'));
      if (!ed) return;
      $b.find('.own-village-chk:checked').each(function() {
        const $r = $(this).closest('[data-vcoord]'), lbl = $r.find('label').text();
        const fc = (lbl.match(coordinateRegex) || [''])[0];
        const fn = lbl.split('(')[0].trim().replace(/^\d+\.\s*/, '');
        const ow = (lbl.match(/\[Игрок:\s*([^\]]+)\]/) || ['','Неизвестно'])[1];
        const ds = (lbl.match(/—\s*([\d.,]+)\s*п\./) || ['',''])[1];
        tsv.push(`${ed.enemyPlayer}\t${ed.coord}\t${ed.enemyName}\t${ed.reservation}\t${fc}\t${fn}\t${ds}\t${ow}\t${$r.find('.nearby-off-input').val()||0}\t${$r.find('.nearby-noble-input').val()||0}\t${$r.find('.nearby-arrival-input').val()||''}`);
      });
    });
    if (tsv.length <= 1) return alert('Не выбрано ни одной строки!');
    navigator.clipboard?.writeText(tsv.join('\n'));
    alert(`✅ Скопировано строк: ${tsv.length - 1}`);
  });
})();
