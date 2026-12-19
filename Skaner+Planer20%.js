javascript:(function(){
  if (typeof game_data === 'undefined') {
    alert('Откройте игру Война Племен!');
    return;
  }

  $('#twVillageActionPopup').remove();

  // 1. Инициализация twLib для очередей запросов
  if (typeof window.twLib === 'undefined') {
    window.twLib = {
      queues: null,
      init: function () {
        if (this.queues === null) {
          this.queues = this.queueLib.createQueues(5);
        }
      },
      queueLib: {
        maxAttempts: 3,
        Item: function (action, arg, promise = null) {
          this.action = action;
          this.arguments = arg;
          this.promise = promise;
          this.attempts = 0;
        },
        Queue: function () {
          this.list = [];
          this.working = false;
          this.length = 0;
          this.doNext = function () {
            let item = this.dequeue();
            let self = this;
            if (item.action === 'openWindow') {
              window.open(...item.arguments).addEventListener('DOMContentLoaded', function () {
                self.start();
              });
            } else {
              $[item.action](...item.arguments).done(function () {
                item.promise.resolve.apply(null, arguments);
                self.start();
              }).fail(function () {
                item.attempts += 1;
                if (item.attempts < twLib.queueLib.maxAttempts) {
                  self.enqueue(item, true);
                } else {
                  item.promise.reject.apply(null, arguments);
                }
                self.start();
              });
            }
          };
          this.start = function () {
            if (this.length) {
              this.working = true;
              this.doNext();
            } else {
              this.working = false;
            }
          };
          this.dequeue = function () {
            this.length -= 1;
            return this.list.shift();
          };
          this.enqueue = function (item, front = false) {
            (front) ? this.list.unshift(item) : this.list.push(item);
            this.length += 1;
            if (!this.working) {
              this.start();
            }
          };
        },
        createQueues: function (amount) {
          let arr = [];
          for (let i = 0; i < amount; i++) {
            arr[i] = new twLib.queueLib.Queue();
          }
          return arr;
        },
        addItem: function (item) {
          let leastBusyQueue = twLib.queues.map(q => q.length).reduce((next, curr) => (curr < next) ? curr : next, 0);
          twLib.queues[leastBusyQueue].enqueue(item);
        },
        orchestrator: function (type, arg) {
          let promise = $.Deferred();
          let item = new twLib.queueLib.Item(type, arg, promise);
          twLib.queueLib.addItem(item);
          return promise;
        }
      },
      ajax: function () { return twLib.queueLib.orchestrator('ajax', arguments); },
      get: function () { return twLib.queueLib.orchestrator('get', arguments); },
      post: function () { return twLib.queueLib.orchestrator('post', arguments); },
      openWindow: function () {
        let item = new twLib.queueLib.Item('openWindow', arguments);
        twLib.queueLib.addItem(item);
      }
    };
    window.twLib.init();
  }

  // 2. LZString для кэширования карты
  if (typeof window.LZString === 'undefined') {
    window.LZString = function () {
      var r = String.fromCharCode;
      var i = {
        compressToUTF16: function (o) {
          return null == o ? '' : i._compress(o, 15, function (o) { return r(o + 32); }) + ' ';
        },
        decompressFromUTF16: function (r) {
          return null == r ? '' : '' == r ? null : i._decompress(r.length, 16384, function (o) { return r.charCodeAt(o) - 32; });
        },
        _compress: function (r, o, n) {
          if (null == r) return '';
          var e, t, i, s = {}, u = {}, a = '', p = '', c = '', l = 2, f = 3, h = 2, d = [], m = 0, v = 0;
          for (i = 0; i < r.length; i += 1) if (a = r.charAt(i), Object.prototype.hasOwnProperty.call(s, a) || (s[a] = f++, u[a] = !0), p = c + a, Object.prototype.hasOwnProperty.call(s, p)) c = p; else {
            if (Object.prototype.hasOwnProperty.call(u, c)) {
              if (c.charCodeAt(0) < 256) {
                for (e = 0; e < h; e++) m <<= 1, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++;
                for (t = c.charCodeAt(0), e = 0; e < 8; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
              } else {
                for (t = 1, e = 0; e < h; e++) m <<= 1, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t = 0;
                for (t = c.charCodeAt(0), e = 0; e < 16; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
              }
              0 == --l && (l = Math.pow(2, h), h++), delete u[c];
            } else for (t = s[c], e = 0; e < h; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
            0 == --l && (l = Math.pow(2, h), h++), s[p] = f++, c = String(a);
          }
          if ('' !== c) {
            if (Object.prototype.hasOwnProperty.call(u, c)) {
              if (c.charCodeAt(0) < 256) {
                for (e = 0; e < h; e++) m <<= 1, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++;
                for (t = c.charCodeAt(0), e = 0; e < 8; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
              } else {
                for (t = 1, e = 0; e < h; e++) m <<= 1, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t = 0;
                for (t = c.charCodeAt(0), e = 0; e < 16; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
              }
              0 == --l && (l = Math.pow(2, h), h++), delete u[c];
            } else for (t = s[c], e = 0; e < h; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
            0 == --l && (l = Math.pow(2, h), h++);
          }
          for (t = 2, e = 0; e < h; e++) m = m << 1 | 1 & t, v == o - 1 ? (v = 0, d.push(n(m)), m = 0) : v++, t >>= 1;
          for (; ;) {
            if (m <<= 1, v == o - 1) {
              d.push(n(m));
              break;
            }
            v++;
          }
          return d.join('');
        },
        _decompress: function (o, n, e) {
          var t, i, s, u, a, p, c, l = [], f = 4, h = 4, d = 3, m = '', v = [],
            g = {val: e(0), position: n, index: 1};
          for (t = 0; t < 3; t += 1) l[t] = t;
          for (s = 0, a = Math.pow(2, 2), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1;
          switch (s) {
            case 0:
              for (s = 0, a = Math.pow(2, 8), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1;
              c = r(s);
              break;
            case 1:
              for (s = 0, a = Math.pow(2, 16), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1;
              c = r(s);
              break;
            case 2:
              return '';
          }
          for (l[3] = c, i = c, v.push(c); ;) {
            if (g.index > o) return '';
            for (s = 0, a = Math.pow(2, d), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1;
            switch (c = s) {
              case 0:
                for (s = 0, a = Math.pow(2, 8), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1;
                l[h++] = r(s), c = h - 1, f--;
                break;
              case 1:
                for (s = 0, a = Math.pow(2, 16), p = 1; p != a;) u = g.val & g.position, g.position >>= 1, 0 == g.position && (g.position = n, g.val = e(g.index++)), s |= (u > 0 ? 1 : 0) * p, p <<= 1;
                l[h++] = r(s), c = h - 1, f--;
                break;
              case 2:
                return v.join('');
            }
            if (0 == f && (f = Math.pow(2, d), d++), l[c]) m = l[c]; else {
              if (c !== h) return null;
              m = i + i.charAt(0);
            }
            v.push(m), l[h++] = i + m.charAt(0), i = m, 0 == --f && (f = Math.pow(2, d), d++);
          }
        }
      };
      return i;
    }();
  }

  const version = 'v1.4.1 (Casual Player-Pair Logic + Mail Sender + Full Plan/BB)';
  let storedVillageList = {};
  const coordinateRegex = /\d{1,3}\|\d{1,3}/g;

  const UNIT_SPEEDS_MIN_PER_FIELD = {
    snob: 35,
    ram: 30,
    axe: 18,
    light: 10
  };

  function parseNum(val, fallback = 0) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
    const cleaned = String(val ?? '').trim().replace(',', '.').replace(/\s+/g, '');
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : fallback;
  }

  function formatPoints(num) {
    return Math.round(parseNum(num, 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeNameKey(name) {
    return String(name || '').trim().toLowerCase();
  }

  function copyToClipboard(text, successMsg) {
    if (!text) {
      alert('План пуст!');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        if (successMsg) alert(successMsg);
      }).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    let ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    if (successMsg) alert(successMsg);
  }

  const overridesKey = `tw_scanner_overrides_${game_data.world}`;
  function loadOverrides() {
    try {
      const parsed = JSON.parse(localStorage.getItem(overridesKey) || '{}');
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (e) {
      return {};
    }
  }
  function saveOverrides(mapObj) {
    localStorage.setItem(overridesKey, JSON.stringify(mapObj || {}));
  }

  function parseWorldConfigXml(xmlText) {
    let cfg = { ratio: 20, ratioDays: 0, speed: null, unitSpeed: null };
    if (!xmlText) return cfg;
    try {
      let doc = new DOMParser().parseFromString(xmlText, 'text/xml');
      let ratioEl = doc.querySelector('config > ratio, ratio');
      let daysEl = doc.querySelector('config > ratio_days, ratio_days');
      let speedEl = doc.querySelector('config > speed, speed');
      let unitSpeedEl = doc.querySelector('config > unit_speed, unit_speed');
      if (ratioEl && ratioEl.textContent.trim() !== '') {
        let r = parseNum(ratioEl.textContent, 0);
        if (r > 0) cfg.ratio = r;
      }
      if (daysEl && daysEl.textContent.trim() !== '') {
        cfg.ratioDays = parseInt(daysEl.textContent.trim(), 10) || 0;
      }
      if (speedEl) cfg.speed = speedEl.textContent.trim();
      if (unitSpeedEl) cfg.unitSpeed = unitSpeedEl.textContent.trim();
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
    if (!isFinite(f)) return { min: 0, max: Infinity };
    return { min: Math.ceil(points / f), max: points * f };
  }

  function canAttackCasualSymmetric(ownPts, enemyPts, casualPctVal) {
    ownPts = parseNum(ownPts, 0);
    enemyPts = parseNum(enemyPts, 0);
    if (ownPts <= 0 || enemyPts <= 0) return false;
    const pct = Math.max(0, parseNum(casualPctVal, 20)) / 100;
    const minPts = Math.min(ownPts, enemyPts);
    const maxPts = Math.max(ownPts, enemyPts);
    return maxPts <= Math.floor(minPts * (1 + pct));
  }

  function canAttackByRatio(ownPoints, enemyPoints, mode, customRatioVal, casualPctVal, ratioDir, worldCfg) {
    if (mode === 'off') return true;
    ownPoints = parseNum(ownPoints, 0);
    enemyPoints = parseNum(enemyPoints, 0);
    if (ownPoints <= 0 || enemyPoints <= 0) return false;

    if (mode === 'casual') {
      return canAttackCasualSymmetric(ownPoints, enemyPoints, casualPctVal);
    }

    const fwd = getAttackWindowRange(ownPoints, mode, customRatioVal, casualPctVal, worldCfg);
    const okFwd = enemyPoints >= fwd.min && enemyPoints <= fwd.max;
    if (ratioDir === 'both') {
      const rev = getAttackWindowRange(enemyPoints, mode, customRatioVal, casualPctVal, worldCfg);
      const okRev = ownPoints >= rev.min && ownPoints <= rev.max;
      return okFwd && okRev;
    }
    return okFwd;
  }

  let globalDraggingState = { isDragging: false, targetWin: null, startX: 0, startY: 0, startLeft: 0, startTop: 0 };
  let globalResizingState = { isResizing: false, targetWin: null, resizeDir: '', startX: 0, startY: 0, startWidth: 0, startHeight: 0, startLeft: 0, startTop: 0 };

  if (!window._globalWindowEngineInitialized) {
    window._globalWindowEngineInitialized = true;
    document.addEventListener('mousemove', (e) => {
      if (globalDraggingState.isDragging && globalDraggingState.targetWin) {
        const dx = e.clientX - globalDraggingState.startX;
        const dy = e.clientY - globalDraggingState.startY;
        globalDraggingState.targetWin.style.left = `${globalDraggingState.startLeft + dx}px`;
        globalDraggingState.targetWin.style.top = `${globalDraggingState.startTop + dy}px`;
      }
      if (globalResizingState.isResizing && globalResizingState.targetWin) {
        const activeContainer = globalResizingState.targetWin;
        const dx = e.clientX - globalResizingState.startX;
        const dy = e.clientY - globalResizingState.startY;
        const dir = globalResizingState.resizeDir;

        if (dir.includes('right')) { activeContainer.style.width = `${Math.max(500, globalResizingState.startWidth + dx)}px`; activeContainer.style.maxWidth = 'none'; }
        if (dir.includes('bottom')) { activeContainer.style.height = `${Math.max(450, globalResizingState.startHeight + dy)}px`; activeContainer.style.maxHeight = 'none'; }
        if (dir.includes('left')) {
          const newWidth = globalResizingState.startWidth - dx;
          if (newWidth >= 500) { activeContainer.style.width = `${newWidth}px`; activeContainer.style.left = `${globalResizingState.startLeft + dx}px`; activeContainer.style.maxWidth = 'none'; }
        }
        if (dir.includes('top')) {
          const newHeight = globalResizingState.startHeight - dy;
          if (newHeight >= 450) { activeContainer.style.height = `${newHeight}px`; activeContainer.style.top = `${globalResizingState.startTop + dy}px`; activeContainer.style.maxWidth = 'none'; }
        }
      }
    });
    document.addEventListener('mouseup', () => {
      globalDraggingState.isDragging = false; globalDraggingState.targetWin = null;
      globalResizingState.isResizing = false; globalResizingState.targetWin = null;
    });
  }

  function makeWindowInteractive(windowElemId, headerElemId) {
    const $window = $(`#${windowElemId}`);
    const $header = $(`#${headerElemId}`);
    if (!$window.length || !$header.length) return;
    const winDom = $window.get(0);

    $header.off('mousedown').on('mousedown', (e) => {
      if (['BUTTON', 'INPUT', 'LABEL', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      globalDraggingState.isDragging = true; globalDraggingState.targetWin = winDom;
      globalDraggingState.startX = e.clientX; globalDraggingState.startY = e.clientY;
      const rect = winDom.getBoundingClientRect();
      globalDraggingState.startLeft = rect.left; globalDraggingState.startTop = rect.top;
      e.preventDefault();
    });

    $window.find('.resize-handle').off('mousedown').on('mousedown', (e) => {
      globalResizingState.isResizing = true; globalResizingState.targetWin = winDom;
      globalResizingState.resizeDir = e.target.className.replace('resize-handle ', '');
      globalResizingState.startX = e.clientX; globalResizingState.startY = e.clientY;
      const rect = winDom.getBoundingClientRect();
      globalResizingState.startWidth = rect.width; globalResizingState.startHeight = rect.height;
      globalResizingState.startLeft = rect.left; globalResizingState.startTop = rect.top;
      e.stopPropagation(); e.preventDefault();
    });
  }

  function bindNativeVillageContext() {
    try {
      if (window.VillageContext && typeof window.VillageContext.init === 'function') {
        window.VillageContext.init();
      }
      if (window.UI && typeof window.UI.ToolTip === 'function') {
        window.UI.ToolTip('#twScanResults [title]');
      }
    } catch (e) {}
  }

  const loadVillageData = () => {
    const settings = JSON.parse(localStorage.getItem(`village_list_settings_${game_data.world}`)) ?? {lastCheckedAt: null, villages: {}};
    if (!settings.lastCheckedAt || Math.abs(new Date().getTime() - new Date(settings.lastCheckedAt).getTime()) / 36e5 > 1) {
      twLib.get({
        url: location.origin + '/map/village.txt',
        success: function (villages) {
          storedVillageList = villages.match(/[^\r\n]+/g).map(villageData => {
            const [id, name, x, y, player_id] = villageData.split(',');
            return {id: id, name: name, player_id: player_id, coordinates: `${x}|${y}`};
          });
          localStorage.setItem(`village_list_settings_${game_data.world}`, JSON.stringify({
            lastCheckedAt: new Date(),
            villages: LZString.compressToUTF16(JSON.stringify(storedVillageList))
          }));
          $("#twCacheCount").text(Object.keys(storedVillageList).length);
        }
      });
    } else {
      try {
        storedVillageList = JSON.parse(LZString.decompressFromUTF16(settings.villages)) || {};
      } catch (e) {
        storedVillageList = {};
      }
    }
  };
  loadVillageData();

  $('#twAdvancedScannerWin').remove();

  let savedEnemy = localStorage.getItem(`tw_scanner_enemy_${game_data.world}`) || '';
  let savedOwn = localStorage.getItem(`tw_scanner_own_${game_data.world}`) || '';
  let savedTop = localStorage.getItem(`tw_scanner_top_${game_data.world}`) || '3';
  let savedMaxDist = localStorage.getItem(`tw_scanner_maxdist_${game_data.world}`) || '';
  let savedFetchCmds = localStorage.getItem(`tw_scanner_fetchcmds_${game_data.world}`) !== 'false';
  let savedAttacks = localStorage.getItem(`tw_scanner_attacks_${game_data.world}`) !== 'false';
  let savedSupports = localStorage.getItem(`tw_scanner_supports_${game_data.world}`) !== 'false';
  let savedReturns = localStorage.getItem(`tw_scanner_returns_${game_data.world}`) !== 'false';
  let savedHideReservations = localStorage.getItem(`tw_scanner_hidereservations_${game_data.world}`) === 'true';
  let savedNobleSearch = localStorage.getItem(`tw_scanner_noblesearch_${game_data.world}`) !== 'false';
  let savedUseTribeTroops = localStorage.getItem(`tw_scanner_usetribetroops_${game_data.world}`) === 'true';

  let savedFilterOff = localStorage.getItem(`tw_scanner_filteroff_${game_data.world}`) === 'true';
  let savedMinAxes = localStorage.getItem(`tw_scanner_minaxes_${game_data.world}`) || '4000';
  let savedFilterNoble = localStorage.getItem(`tw_scanner_filternoble_${game_data.world}`) === 'true';
  let savedMinNobles = localStorage.getItem(`tw_scanner_minnobles_${game_data.world}`) || '1';

  let savedRatioEnabled = localStorage.getItem(`tw_scanner_ratio_en_${game_data.world}`) !== 'false';
  let savedRatioMode = localStorage.getItem(`tw_scanner_ratiomode_${game_data.world}`) || 'casual';
  let savedRatioDir = localStorage.getItem(`tw_scanner_ratiodir_${game_data.world}`) || 'both';
  let savedCustomRatio = localStorage.getItem(`tw_scanner_customratio_${game_data.world}`) || '20';
  let savedCasualPct = localStorage.getItem(`tw_scanner_casualpct_${game_data.world}`) || '20';
  let savedBpThreshold = localStorage.getItem(`tw_scanner_bpthreshold_${game_data.world}`) || '1500';
  let savedShowUnpaired = localStorage.getItem(`tw_scanner_showunpaired_${game_data.world}`) === 'true';

  let savedArrivalGlobal = localStorage.getItem(`tw_scanner_arrival_global_${game_data.world}`) || '';
  let savedMsMin = localStorage.getItem(`tw_scanner_ms_min_${game_data.world}`) || '0';
  let savedMsMax = localStorage.getItem(`tw_scanner_ms_max_${game_data.world}`) || '999';
  let savedSpeedUnit = localStorage.getItem(`tw_scanner_speed_unit_${game_data.world}`) || 'auto';

  window.twWorldConfig = { ratio: 20, ratioDays: 0, speed: null, unitSpeed: null };

  function pad2(n) { return String(n).padStart(2, '0'); }
  function pad3(n) { return String(n).padStart(3, '0'); }

  function parseArrivalDate(str) {
    if (!str) return null;
    str = str.trim();
    let m = str.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})(?:[.,](\d{1,3}))?$/);
    if (m) {
      let day = parseInt(m[1], 10);
      let month = parseInt(m[2], 10) - 1;
      let year = parseInt(m[3], 10);
      let hour = parseInt(m[4], 10);
      let min = parseInt(m[5], 10);
      let sec = parseInt(m[6], 10);
      let ms = m[7] ? parseInt(m[7].padEnd(3, '0'), 10) : 0;
      let d = new Date(year, month, day, hour, min, sec, ms);
      return isNaN(d.getTime()) ? null : d;
    }
    let iso = new Date(str);
    return isNaN(iso.getTime()) ? null : iso;
  }

  function formatArrivalDate(dateObj) {
    if (!dateObj || isNaN(dateObj.getTime())) return '';
    return `${pad2(dateObj.getDate())}.${pad2(dateObj.getMonth() + 1)}.${dateObj.getFullYear()} ${pad2(dateObj.getHours())}:${pad2(dateObj.getMinutes())}:${pad2(dateObj.getSeconds())}.${pad3(dateObj.getMilliseconds())}`;
  }

  function formatDurationMs(ms) {
    if (ms < 0) ms = 0;
    let totalSec = Math.floor(ms / 1000);
    let h = Math.floor(totalSec / 3600);
    let m = Math.floor((totalSec % 3600) / 60);
    let s = totalSec % 60;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }

  function randomMs(minMs, maxMs) {
    let a = Math.max(0, Math.min(999, parseInt(minMs, 10) || 0));
    let b = Math.max(0, Math.min(999, parseInt(maxMs, 10) || 999));
    if (a > b) [a, b] = [b, a];
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }

  function getDefaultArrivalStr() {
    if (savedArrivalGlobal) return savedArrivalGlobal;
    let d = new Date(Date.now() + 3600 * 1000);
    d.setMilliseconds(0);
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
                  <label style="cursor:pointer; color:#b71c1c;"><input type="checkbox" id="twHideReservations" ${savedHideReservations?'checked':''}> Убрать бронь</label>
                  <label style="cursor:pointer; color:#7d0f0f;"><input type="checkbox" id="twNobleSearch" ${savedNobleSearch?'checked':''}> Поиск атак дворянином</label>
                  <label style="cursor:pointer; font-weight:bold; color:#5b3511;"><input type="checkbox" id="twFetchCmds" ${savedFetchCmds?'checked':''}> Приказы</label>
                  <label style="cursor:pointer; color:#2e7d32;"><input type="checkbox" id="twShowAttacks" ${savedAttacks?'checked':''}> 🟢 Атаки</label>
                  <label style="cursor:pointer; color:#1565c0;"><input type="checkbox" id="twShowSupports" ${savedSupports?'checked':''}> 🔵 Подкреп</label>
                  <label style="cursor:pointer; color:#b71c1c;"><input type="checkbox" id="twShowReturns" ${savedReturns?'checked':''}> 🟠 Возвраты</label>
              </div>
              <button id="twClearInputsBtn" style="background:#d9534f; color:#fff; border:1px solid #b52b27; padding:2px 8px; cursor:pointer; font-size:10px; font-weight:bold;">🗑️ Очистить выбор</button>
          </div>

          <div style="background:#e9f5e9; border:1px solid #81c784; padding:5px 10px; border-radius:4px; display:flex; gap:8px; align-items:center; flex-wrap:wrap; flex-shrink:0;">
              <label style="cursor:pointer; color:#1b5e20; font-weight:bold;">
                  <input type="checkbox" id="twRatioEnabled" ${savedRatioEnabled?'checked':''}> Фильтр соотношений
              </label>
              <select id="twRatioMode" style="padding:2px 6px; font-size:11px; font-weight:bold;">
                  <option value="casual" ${savedRatioMode === 'casual' ? 'selected' : ''}>Казуал (±% от очков)</option>
                  <option value="auto" ${savedRatioMode === 'auto' ? 'selected' : ''}>Авто из настроек мира</option>
                  <option value="20_1" ${savedRatioMode === '20_1' ? 'selected' : ''}>20 к 1 (Стандарт)</option>
                  <option value="custom_ratio" ${savedRatioMode === 'custom_ratio' ? 'selected' : ''}>Свой коэфф. (X к 1)</option>
                  <option value="off" ${savedRatioMode === 'off' ? 'selected' : ''}>Без лимита</option>
              </select>
              <select id="twRatioDir" style="padding:2px 6px; font-size:11px;">
                  <option value="both" ${savedRatioDir === 'both' ? 'selected' : ''}>Симметрично (Casual)</option>
                  <option value="one_way" ${savedRatioDir === 'one_way' ? 'selected' : ''}>В одну сторону (свой → враг)</option>
              </select>
              <div id="twCustomRatioBox" style="display:${savedRatioMode === 'custom_ratio' ? 'flex' : 'none'}; align-items:center; gap:4px;">
                  <input type="text" id="twCustomRatio" value="${savedCustomRatio}" style="width:48px; padding:2px; text-align:center;">
                  <span>к 1</span>
              </div>
              <div id="twCasualPctBox" style="display:${savedRatioMode === 'casual' ? 'flex' : 'none'}; align-items:center; gap:4px;">
                  <span>±</span>
                  <input type="text" id="twCasualPct" value="${savedCasualPct}" style="width:48px; padding:2px; text-align:center;">
                  <span>%</span>
              </div>
              <label style="cursor:pointer; color:#1b5e20; font-size:10px;">
                  <input type="checkbox" id="twShowUnpaired" ${savedShowUnpaired?'checked':''}> Показывать «нет пары»
              </label>
              <span style="font-size:10px; color:#2e7d32;">
                  Защита новичка: <input type="number" id="twBpThreshold" value="${savedBpThreshold}" min="0" step="100" style="width:60px; padding:1px 3px; text-align:center;">
              </span>
              <button id="twApplyRatioBtn" style="background:#2e7d32; color:#fff; border:1px solid #1b5e20; padding:2px 8px; cursor:pointer; font-size:10px; font-weight:bold; border-radius:3px;">Применить к списку</button>
              <span id="twRatioInfo" style="font-size:10px; color:#1b5e20;"></span>
          </div>

          <div id="twWorldConfigBar" style="background:#fff8e1; border:1px solid #e0c070; padding:4px 8px; border-radius:4px; font-size:10px; color:#5b3511; flex-shrink:0;">
              Настройки мира: <i>загрузятся при сканировании</i>. Подбор пар идёт по всем игрокам племени/списка, как в сканере Казуала.
          </div>

          <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; background:#f1e3c8; border:1px solid #c8b18a; padding:6px 10px; border-radius:4px; flex-shrink:0;">
              <label style="cursor:pointer; color:#7d0f0f; font-weight:bold;"><input type="checkbox" id="twUseTribeTroops" ${savedUseTribeTroops?'checked':''}> Авто-подтяжка войск (members_defense)</label>
              <div style="border-left:1px solid #bfa57b; height:16px; margin:0 2px;"></div>
              <label style="cursor:pointer; color:#5b3511; font-weight:bold;"><input type="checkbox" id="twFilterOff" ${savedFilterOff?'checked':''}> Искать офф</label>
              <div style="display:flex; align-items:center; gap:4px;">
                  <span style="font-size:10px;">Мин. топоров:</span>
                  <input type="number" id="twMinAxes" value="${savedMinAxes}" style="width:60px; padding:2px; text-align:center;" min="0">
              </div>
              <div style="border-left:1px solid #bfa57b; height:16px; margin:0 2px;"></div>
              <label style="cursor:pointer; color:#5b3511; font-weight:bold;"><input type="checkbox" id="twFilterNoble" ${savedFilterNoble?'checked':''}> Искать дворов</label>
              <div style="display:flex; align-items:center; gap:4px;">
                  <span style="font-size:10px;">Мин. дворов:</span>
                  <input type="number" id="twMinNobles" value="${savedMinNobles}" style="width:40px; padding:2px; text-align:center;" min="1" max="10">
              </div>
          </div>

          <div style="display:flex; gap:8px; flex-shrink:0;">
              <div style="flex:1;">
                  <label><b>Враги (ники или племена через запятую):</b></label><br>
                  <input type="text" id="twEnemyInput" value="${escapeHtml(savedEnemy)}" style="width:100%; padding:3px;" placeholder="например: BadGuy, [GO]">
              </div>
              <div style="flex:1;">
                  <label><b>Свои (ники или племена через запятую):</b></label><br>
                  <input type="text" id="twOwnInput" value="${escapeHtml(savedOwn)}" style="width:100%; padding:3px;" placeholder="например: SOUL, [BK]">
              </div>
          </div>

          <div style="display:flex; gap:8px; flex-shrink:0;">
              <div style="flex:1;">
                  <label><b>Топ ближайших своих (строк в плане):</b></label><br>
                  <input type="number" id="twTopLimit" value="${savedTop}" min="1" max="20" style="width:100%; padding:3px;">
              </div>
              <div style="flex:1;">
                  <label><b>Макс. расстояние (клеток):</b></label><br>
                  <input type="number" id="twMaxDist" value="${escapeHtml(savedMaxDist)}" placeholder="без лимита" style="width:100%; padding:3px;">
              </div>
          </div>

          <div style="background:#efe4ca; border:1px solid #b59867; padding:5px 10px; border-radius:4px; display:flex; gap:8px; align-items:center; flex-wrap:wrap; flex-shrink:0;">
              <b style="color:#5b3511;">⏱️ Общий приход:</b>
              <input type="text" id="twGlobalArrivalInput" value="${escapeHtml(getDefaultArrivalStr())}" placeholder="ДД.ММ.ГГГГ ЧЧ:ММ:СС.mmm" style="width:185px; padding:2px 5px; font-family:monospace; font-size:11px;">
              <span style="font-size:10px;">Скорость:</span>
              <select id="twSpeedUnitSelect" style="padding:2px; font-size:11px;">
                  <option value="auto" ${savedSpeedUnit==='auto'?'selected':''}>Авто (двор/таран)</option>
                  <option value="snob" ${savedSpeedUnit==='snob'?'selected':''}>Двор (35м/п)</option>
                  <option value="ram" ${savedSpeedUnit==='ram'?'selected':''}>Таран (30м/п)</option>
                  <option value="axe" ${savedSpeedUnit==='axe'?'selected':''}>Топор (18м/п)</option>
                  <option value="light" ${savedSpeedUnit==='light'?'selected':''}>ЛК (10м/п)</option>
              </select>
              <span style="font-size:10px;">Рандом мс:</span>
              <input type="number" id="twMsMin" value="${savedMsMin}" min="0" max="999" style="width:48px; padding:2px; text-align:center;">
              <span>..</span>
              <input type="number" id="twMsMax" value="${savedMsMax}" min="0" max="999" style="width:48px; padding:2px; text-align:center;">
              <button id="twApplyGlobalArrivalBtn" style="background:#5b3511; color:#fff; border:1px solid #3a2007; padding:2px 8px; cursor:pointer; font-size:10px; font-weight:bold; border-radius:3px;">🎲 Применить ко всем</button>
          </div>

          <div style="display:flex; gap:6px; align-items:center; flex-shrink:0;">
              <label title="Выбрать только все деревни врага (без своих и без плана)" style="display:flex; align-items:center; gap:4px; background:#fff8e8; border:1px solid #7d0f0f; padding:5px 8px; border-radius:3px; cursor:pointer; font-weight:bold; color:#7d0f0f; white-space:nowrap; user-select:none;">
                  <input type="checkbox" id="twSelectEnemiesOnlyChk" style="margin:0; cursor:pointer;"> Все враги
              </label>
              <button id="twStartScanBtn" style="flex:2; background:#7d0f0f; color:#fff; border:1px solid #4a0606; padding:6px; cursor:pointer; font-weight:bold;">🚀 Запустить сканирование</button>
              <button id="twCollectEnemyCoordsBtn" style="flex:2; background:#1565c0; color:#fff; border:1px solid #0d47a1; padding:6px; cursor:pointer; font-weight:bold; display:none;">📍 Собрать координаты</button>
              <button id="twMakePlanBtn" style="flex:2; background:#b26a00; color:#fff; border:1px solid #6b3e00; padding:6px; cursor:pointer; font-weight:bold; display:none;">📋 Составить план</button>
              <button id="twCopyTableBtn" style="flex:2; background:#2e7d32; color:#fff; border:1px solid #1b4e1f; padding:6px; cursor:pointer; font-weight:bold; display:none;">📋 Копировать в Таблицы</button>
          </div>

          <div id="twScanResults" style="background:#fff; border:1px solid #7d510f; padding:8px; flex-grow:1; overflow-y:auto; border-radius:4px;">
              Настройте цели и нажмите запуск сканирования.
          </div>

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
              <textarea id="twEnemyCoordsText" style="flex-grow:1; width:100%; box-sizing:border-box; resize:none; background:#fff; border:1px solid #90caf9; padding:6px; font-family:monospace; font-size:11px;" placeholder="Здесь появятся выбранные координаты врага..."></textarea>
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

  $('#twRatioMode').on('change', function() {
    let val = $(this).val();
    $('#twCustomRatioBox').css('display', val === 'custom_ratio' ? 'flex' : 'none');
    $('#twCasualPctBox').css('display', val === 'casual' ? 'flex' : 'none');
    if (val === 'casual') $('#twRatioDir').val('both');
    saveStateToStorage();
    renderScanResults();
  });

  function buildVillageBbLink(coord) { return `[village]${coord}[/village]`; }
  function getAttackUnitBb(nobleCount) { return (parseInt(nobleCount, 10) || 0) > 0 ? '[unit]snob[/unit]' : '[unit]ram[/unit]'; }
  function getAttackCount(nobleCount) { let n = parseInt(nobleCount, 10) || 0; return n > 0 ? n : 1; }

  function getTravelMs(dist, nobles, unitMode) {
    let mode = unitMode || $('#twSpeedUnitSelect').val() || 'auto';
    if (mode === 'auto') mode = (parseInt(nobles, 10) || 0) > 0 ? 'snob' : 'ram';
    return Math.round((parseFloat(dist) || 0) * (UNIT_SPEEDS_MIN_PER_FIELD[mode] || 30) * 60 * 1000);
  }

  function computeLaunchAndDuration(dist, nobles, arrivalStr, unitMode) {
    let travelMs = getTravelMs(dist, nobles, unitMode);
    let arrDate = parseArrivalDate(arrivalStr);
    if (!arrDate) return { launchStr: '-', durationStr: formatDurationMs(travelMs), arrivalStr: arrivalStr || '-' };
    return {
      launchStr: formatArrivalDate(new Date(arrDate.getTime() - travelMs)),
      durationStr: formatDurationMs(travelMs),
      arrivalStr: formatArrivalDate(arrDate)
    };
  }

  function buildPlanTableCode(rowsDataArray) {
    let tableCode = "[table]\n[**]Враг[||]Тип атаки[||]Кол-во[||]куда[||]Игрок[||]откуда[||]выход[||]в пути[||]приход[||]ссылка[/**]\n";
    rowsDataArray.forEach(item => {
      let timing = computeLaunchAndDuration(item.dist, item.noble, item.arrival);
      tableCode += `[*][player]${item.enemy}[/player][|]${getAttackUnitBb(item.noble)}[|]${getAttackCount(item.noble)}[|]${buildVillageBbLink(item.toCoord)}[|][player]${item.owner}[/player][|][village]${item.fromCoord}[/village][|]${timing.launchStr}[|]${timing.durationStr}[|]${timing.arrivalStr}[|][url=${item.rallyUrl}]Rally point[/url]\n`;
    });
    return tableCode + "[/table]";
  }

  // Рассылка письма игроку с обёрткой [spoiler=Ник][code][table]...[/table][/code][/spoiler]
  window.twSendLetterToPlayer = function(ownerName, rowsDataArray) {
    let cleanNick = String(ownerName || '').trim();
    let templateText = "Привет! Вот твои цели на добор:";
    let tableCode = buildPlanTableCode(rowsDataArray || []);
    let fullWrappedContent = `${templateText}\n\n[spoiler=${cleanNick}]\n[code]\n${tableCode}\n[/code]\n[/spoiler]`;
    let mailSubject = "добор";

    let mailWin = window.open(window.location.origin + '/game.php?screen=mail&mode=new', '_blank');
    if (!mailWin) {
      alert("Браузер заблокировал открытие вкладки! Разрешите всплывающие окна.");
      return;
    }

    let timer = setInterval(() => {
      if (!mailWin || mailWin.closed) { clearInterval(timer); return; }
      try {
        let doc = mailWin.document;
        let to = doc.querySelector('input[name="to"]');
        let sub = doc.querySelector('input[name="subject"]');
        let txt = doc.querySelector('textarea[name="text"]');
        if (to && sub && txt) {
          to.value = cleanNick;
          sub.value = mailSubject;
          txt.value = fullWrappedContent;
          [to, sub, txt].forEach(el => el.dispatchEvent(new Event('input', { bubbles: true })));
          clearInterval(timer);
        }
      } catch (e) {}
    }, 500);
  };

  function getSourceCoordFromRow($row) {
    let vcoord = ($row.attr('data-vcoord') || '').trim();
    if (vcoord) return vcoord;
    let m = ($row.text() || '').match(/\d{1,3}\|\d{1,3}/);
    return m ? m[0] : '';
  }

  function syncSelectedSourceCoords(explicitSet) {
    let selectedSet = explicitSet instanceof Set ? new Set(explicitSet) : new Set();
    if (!(explicitSet instanceof Set)) {
      $('#twScanResults .own-village-chk:checked').each(function() {
        let coord = getSourceCoordFromRow($(this).closest('[data-vcoord]'));
        if (coord) selectedSet.add(coord);
      });
    }
    window.twSelectedSourceCoords = selectedSet;
    $('#twScanResults > div[data-target-coord]').each(function() {
      $(this).find('.own-village-chk').each(function() {
        let $chk = $(this);
        let $row = $chk.closest('[data-vcoord]');
        let coord = getSourceCoordFromRow($row);
        if (!coord) return;
        let isCheckedHere = $chk.is(':checked');
        let isTakenInAnotherBlock = selectedSet.has(coord) && !isCheckedHere;
        if (isTakenInAnotherBlock) {
          $chk.prop('checked', false);
          $row.hide();
        } else if (!$row.attr('data-ratio-hidden')) {
          $row.show();
        }
      });
    });
  }

  function saveStateToStorage() {
    localStorage.setItem(`tw_scanner_enemy_${game_data.world}`, $('#twEnemyInput').val());
    localStorage.setItem(`tw_scanner_own_${game_data.world}`, $('#twOwnInput').val());
    localStorage.setItem(`tw_scanner_top_${game_data.world}`, $('#twTopLimit').val());
    localStorage.setItem(`tw_scanner_maxdist_${game_data.world}`, $('#twMaxDist').val());
    localStorage.setItem(`tw_scanner_fetchcmds_${game_data.world}`, $('#twFetchCmds').is(':checked'));
    localStorage.setItem(`tw_scanner_attacks_${game_data.world}`, $('#twShowAttacks').is(':checked'));
    localStorage.setItem(`tw_scanner_supports_${game_data.world}`, $('#twShowSupports').is(':checked'));
    localStorage.setItem(`tw_scanner_returns_${game_data.world}`, $('#twShowReturns').is(':checked'));
    localStorage.setItem(`tw_scanner_hidereservations_${game_data.world}`, $('#twHideReservations').is(':checked'));
    localStorage.setItem(`tw_scanner_noblesearch_${game_data.world}`, $('#twNobleSearch').is(':checked'));
    localStorage.setItem(`tw_scanner_usetribetroops_${game_data.world}`, $('#twUseTribeTroops').is(':checked'));
    localStorage.setItem(`tw_scanner_filteroff_${game_data.world}`, $('#twFilterOff').is(':checked'));
    localStorage.setItem(`tw_scanner_minaxes_${game_data.world}`, $('#twMinAxes').val());
    localStorage.setItem(`tw_scanner_filternoble_${game_data.world}`, $('#twFilterNoble').is(':checked'));
    localStorage.setItem(`tw_scanner_minnobles_${game_data.world}`, $('#twMinNobles').val());

    localStorage.setItem(`tw_scanner_ratio_en_${game_data.world}`, $('#twRatioEnabled').is(':checked'));
    localStorage.setItem(`tw_scanner_ratiomode_${game_data.world}`, $('#twRatioMode').val());
    localStorage.setItem(`tw_scanner_ratiodir_${game_data.world}`, $('#twRatioDir').val());
    localStorage.setItem(`tw_scanner_customratio_${game_data.world}`, $('#twCustomRatio').val());
    localStorage.setItem(`tw_scanner_casualpct_${game_data.world}`, $('#twCasualPct').val());
    localStorage.setItem(`tw_scanner_bpthreshold_${game_data.world}`, $('#twBpThreshold').val());
    localStorage.setItem(`tw_scanner_showunpaired_${game_data.world}`, $('#twShowUnpaired').is(':checked'));

    localStorage.setItem(`tw_scanner_arrival_global_${game_data.world}`, $('#twGlobalArrivalInput').val());
    localStorage.setItem(`tw_scanner_ms_min_${game_data.world}`, $('#twMsMin').val());
    localStorage.setItem(`tw_scanner_ms_max_${game_data.world}`, $('#twMsMax').val());
    localStorage.setItem(`tw_scanner_speed_unit_${game_data.world}`, $('#twSpeedUnitSelect').val());
  }

  $('#twAdvancedScannerWin input, #twAdvancedScannerWin select').on('input change', function() {
    saveStateToStorage();
    let id = $(this).attr('id');
    if (['twHideReservations', 'twNobleSearch', 'twRatioEnabled', 'twRatioMode', 'twRatioDir', 'twCustomRatio', 'twCasualPct', 'twBpThreshold', 'twShowUnpaired'].includes(id)) {
      renderScanResults();
    }
  });

  $('#twApplyRatioBtn').click(function() {
    $('#twRatioEnabled').prop('checked', true);
    saveStateToStorage();
    renderScanResults();
  });

  $('#twApplyGlobalArrivalBtn').click(function() {
    saveStateToStorage();
    let baseDate = parseArrivalDate($('#twGlobalArrivalInput').val());
    if (!baseDate) {
      alert('Введите корректную дату и время в формате ДД.ММ.ГГГГ ЧЧ:ММ:СС.mmm');
      return;
    }
    let minMs = $('#twMsMin').val();
    let maxMs = $('#twMsMax').val();
    $('#twScanResults .nearby-arrival-input').each(function() {
      let d = new Date(baseDate.getTime());
      d.setMilliseconds(randomMs(minMs, maxMs));
      $(this).val(formatArrivalDate(d));
    });
  });

  $('#twScanResults').on('change', '.own-village-chk', function() { syncSelectedSourceCoords(); });

  $('#twSelectAllCheckbox').change(function() {
    let isChecked = $(this).is(':checked');
    $('#twScanResults').find('.enemy-village-chk, .own-village-chk:visible').prop('checked', isChecked);
    $('#twSelectEnemiesOnlyChk').prop('checked', isChecked);
    syncSelectedSourceCoords();
  });

  $('#twSelectEnemiesOnlyChk').change(function() {
    let isChecked = $(this).is(':checked');
    $('#twScanResults').find('.enemy-village-chk').prop('checked', isChecked);
    if (!isChecked) $('#twSelectAllCheckbox').prop('checked', false);
    syncSelectedSourceCoords();
  });

  $('#twClearInputsBtn').click(function() {
    window.twSelectedSourceCoords = new Set();
    window.twPlanMailPayloads = {};
    $('#twEnemyInput, #twOwnInput, #twMaxDist').val('');
    $('#twTopLimit').val('3');
    $('#twRatioEnabled').prop('checked', true);
    $('#twRatioMode').val('casual');
    $('#twRatioDir').val('both');
    $('#twCustomRatio').val('20');
    $('#twCasualPct').val('20');
    $('#twBpThreshold').val('1500');
    $('#twShowUnpaired').prop('checked', false);
    $('#twScanResults').html('Настройки очищены.');
    $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn, #twPlanOutputContainer, #twEnemyCoordsContainer').hide();
  });

  function getMatchedOwnPlayersForEnemy(enemyItem, mode, dir, customRatio, casualPct, maxDist, ov) {
    if (ov === 'block') return [];
    if (mode === 'off' || ov === 'allow') {
      return (window.twOwnPlayersList || []).slice();
    }
    let ownPlayers = Array.isArray(window.twOwnPlayersList) ? window.twOwnPlayersList : [];
    let matched = [];
    for (let op of ownPlayers) {
      if (!canAttackByRatio(op.points, enemyItem.enemyPoints, mode, customRatio, casualPct, dir, window.twWorldConfig)) continue;
      let minDist = Infinity;
      let villages = enemyItem.ownVillagesByPlayer?.[op.id] || [];
      for (let v of villages) {
        let d = Math.sqrt(Math.pow(enemyItem.x - v.x, 2) + Math.pow(enemyItem.y - v.y, 2));
        if (maxDist !== null && d > maxDist) continue;
        if (d < minDist) minDist = d;
      }
      if (maxDist === null || minDist < Infinity) {
        matched.push({ id: op.id, name: op.name, points: op.points, minDist: minDist === Infinity ? null : minDist });
      }
    }
    matched.sort((a, b) => (a.minDist ?? 999999) - (b.minDist ?? 999999));
    return matched;
  }

  function evaluateItemRatio(item) {
    let mode = $('#twRatioMode').val();
    let dir = $('#twRatioDir').val();
    let customRatio = $('#twCustomRatio').val();
    let casualPct = $('#twCasualPct').val();
    let maxDistVal = $('#twMaxDist').val().trim();
    let maxDist = maxDistVal !== '' ? parseFloat(maxDistVal) : null;
    let overrides = loadOverrides();
    let pKey = normalizeNameKey(item.enemyPlayer);
    let ov = overrides[pKey] || null;

    let matchedPlayers = getMatchedOwnPlayersForEnemy(item, mode, dir, customRatio, casualPct, maxDist, ov);
    let winRange = getAttackWindowRange(item.enemyPoints || 0, mode, customRatio, casualPct, window.twWorldConfig);
    let ok = true;
    let reason = '';
    if (ov === 'block') {
      ok = false;
      reason = 'блок/рестарт вручную';
    } else if (mode !== 'off' && ov !== 'allow') {
      ok = matchedPlayers.length > 0;
      if (!ok) reason = `нет пары (${formatPoints(winRange.min)}–${formatPoints(winRange.max)})`;
    }

    return {
      ok: $('#twRatioEnabled').is(':checked') ? (ok || $('#twShowUnpaired').is(':checked')) : true,
      rawOk: ok,
      reason,
      override: ov,
      matchedPlayers,
      matchedCount: matchedPlayers.length,
      rangeText: mode === 'off' ? '∞' : `${formatPoints(winRange.min)}–${formatPoints(winRange.max)}`
    };
  }

  function renderScanResults() {
    let $resBox = $('#twScanResults');
    if (!window.scannedEnemyData || window.scannedEnemyData.length === 0) {
      $resBox.html('Нет данных сканирования.');
      return;
    }

    let previousSelectedCoords = new Set();
    $('#twScanResults .own-village-chk:checked').each(function() {
      let coord = getSourceCoordFromRow($(this).closest('[data-vcoord]'));
      if (coord) previousSelectedCoords.add(coord);
    });
    if (previousSelectedCoords.size === 0 && window.twSelectedSourceCoords.size > 0) {
      previousSelectedCoords = new Set(window.twSelectedSourceCoords);
    }

    let hideReservations = $('#twHideReservations').is(':checked');
    let nobleSearch = $('#twNobleSearch').is(':checked');
    let bpThreshold = Math.max(0, parseInt($('#twBpThreshold').val(), 10) || 0);
    let ratioEnabled = $('#twRatioEnabled').is(':checked');
    let mode = $('#twRatioMode').val();
    let dir = $('#twRatioDir').val();
    let customRatio = $('#twCustomRatio').val();
    let casualPct = $('#twCasualPct').val();
    let overrides = loadOverrides();

    let uniqueEnemies = new Map();
    window.scannedEnemyData.forEach(item => {
      let ev = evaluateItemRatio(item);
      if (!uniqueEnemies.has(item.enemyPlayerId)) uniqueEnemies.set(item.enemyPlayerId, ev.rawOk);
    });
    let enemiesWithPair = Array.from(uniqueEnemies.values()).filter(Boolean).length;
    let enemiesWithoutPair = uniqueEnemies.size - enemiesWithPair;

    let filtered = window.scannedEnemyData.filter(item => {
      if (hideReservations && item.isReserved) return false;
      if (!nobleSearch && item.hasNobles) return false;
      let ev = evaluateItemRatio(item);
      if (ratioEnabled && !ev.ok) return false;
      return true;
    });

    $('#twRatioInfo').text(
      ratioEnabled
        ? `Врагов: ${uniqueEnemies.size} (с парой: ${enemiesWithPair}, без пары: ${enemiesWithoutPair}) | Деревень: ${filtered.length}/${window.scannedEnemyData.length}`
        : ''
    );

    let outputHtml = `<div style="background:#fff8e8;border:1px solid #d8c29d;padding:5px 8px;border-radius:4px;margin-bottom:8px;">
      <b>📊 Деревень врага: ${window.scannedEnemyData.length} (показано: ${filtered.length})</b> —
      Игроков врага: <b>${uniqueEnemies.size}</b>, с парой: <b style="color:#1b5e20;">${enemiesWithPair}</b>, без пары: <b style="color:#b71c1c;">${enemiesWithoutPair}</b>
    </div>`;

    if (filtered.length === 0) {
      outputHtml += `<i>Нет целей для отображения по заданным фильтрам.</i>`;
    } else {
      filtered.forEach(item => {
        let ev = evaluateItemRatio(item);
        let pKey = escapeHtml(normalizeNameKey(item.enemyPlayer));
        let ov = overrides[normalizeNameKey(item.enemyPlayer)] || null;

        let bpBadge = (bpThreshold > 0 && item.enemyPoints > 0 && item.enemyPoints <= bpThreshold)
          ? ' <span style="background:#fff3cd;color:#7a4f01;border:1px solid #e0b84c;border-radius:3px;padding:1px 4px;font-size:9px;">⚠️ защита новичка</span>'
          : '';
        let ovBadge = ev.override === 'allow'
          ? ' <span style="background:#e8f5e9;color:#1b5e20;border:1px solid #81c784;border-radius:3px;padding:1px 4px;font-size:9px;">✅ разрешено</span>'
          : (ev.override === 'block'
            ? ' <span style="background:#fdecea;color:#7d0f0f;border:1px solid #ef9a9a;border-radius:3px;padding:1px 4px;font-size:9px;">🔒 блок</span>'
            : '');
        let reasonBadge = (!ev.rawOk && ev.reason)
          ? ` <span style="color:#b71c1c;font-size:9px;">(${escapeHtml(ev.reason)})</span>`
          : '';

        let pairsChips = ev.matchedPlayers.length
          ? ev.matchedPlayers.slice(0, 12).map(p =>
              `<span style="background:#e8f5e9;border:1px solid #a5d6a7;border-radius:3px;padding:0 4px;font-size:9px;">${escapeHtml(p.name)} (${formatPoints(p.points)}${p.minDist !== null ? `, ${p.minDist.toFixed(1)}п` : ''})</span>`
            ).join(' ')
          : `<span style="color:#b71c1c;font-size:9px;">нет подходящих своих игроков</span>`;

        let ratioBar = `
          <div style="display:flex;flex-direction:column;gap:3px;margin:3px 0;font-size:10px;background:#f7f2e4;padding:4px 6px;border-radius:3px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span>🎯 Окно врага: <b>${ev.rangeText}</b> (игроков-пар: <b>${ev.matchedCount}</b>)${bpBadge}${ovBadge}${reasonBadge}</span>
              <span style="display:flex;gap:3px;">
                <button class="twOverrideBtn" data-player="${pKey}" data-mode="allow" style="cursor:pointer;font-size:9px;padding:0 4px;">✅</button>
                <button class="twOverrideBtn" data-player="${pKey}" data-mode="block" style="cursor:pointer;font-size:9px;padding:0 4px;">🔒</button>
                <button class="twOverrideBtn" data-player="${pKey}" data-mode="clear" style="cursor:pointer;font-size:9px;padding:0 4px;">↩️</button>
              </span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:3px;">⚔️ Пары: ${pairsChips}</div>
          </div>`;

        let $temp = $('<div>' + item.htmlBlock + '</div>');
        $temp.find('[data-vcoord]').each(function() {
          let $row = $(this);
          let ownPts = parseNum($row.attr('data-owner-points'), 0);
          let okRow = true;
          if (ratioEnabled && mode !== 'off') {
            if (ov === 'block') okRow = false;
            else if (ov === 'allow') okRow = true;
            else okRow = canAttackByRatio(ownPts, item.enemyPoints, mode, customRatio, casualPct, dir, window.twWorldConfig);
          }
          if (!okRow) {
            $row.attr('data-ratio-hidden', '1').hide();
            $row.find('.own-village-chk').prop('checked', false);
          } else {
            $row.removeAttr('data-ratio-hidden').show();
          }
        });

        let blockWithBar = $temp.html().replace('<span class="tw-res-status-box">', ratioBar + '<span class="tw-res-status-box">');
        outputHtml += blockWithBar;
      });
    }

    $resBox.html(outputHtml);
    $resBox.find('.twOverrideBtn').off('click').on('click', function() {
      const pKey = $(this).attr('data-player');
      const modeBtn = $(this).attr('data-mode');
      const map = loadOverrides();
      if (modeBtn === 'clear') delete map[pKey];
      else map[pKey] = modeBtn;
      saveOverrides(map);
      renderScanResults();
    });

    $('#twSelectAllCheckbox, #twSelectEnemiesOnlyChk').prop('checked', false);
    syncSelectedSourceCoords(previousSelectedCoords);
    bindNativeVillageContext();
  }

  async function fetchTribeTroopsData(ownPlayerIdsMap) {
    let troopsCache = {};
    if (!$('#twUseTribeTroops').is(':checked')) return troopsCache;
    try {
      let server = window.location.protocol + "//" + window.location.host + "/";
      let sitterParam = typeof window.sitter_id !== 'undefined' && window.sitter_id ? `t=${window.sitter_id}&` : '';
      let mainDefPage = await $.get(server + "game.php?" + sitterParam + "screen=ally&mode=members_defense");
      let $parsedMain = $($.parseHTML(mainDefPage));
      let unitoption = {};
      $parsedMain.find("[name='player_id'] option:enabled").each(function(){
        unitoption[$(this).text().trim().toLowerCase()] = $(this).val();
      });
      let targetPlayerIds = Object.keys(ownPlayerIdsMap).filter(k => unitoption[k]).map(k => ({ id: unitoption[k], name: k }));
      for (let i = 0; i < targetPlayerIds.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 250));
        try {
          let data = await $.get(server + "game.php?" + sitterParam + "screen=ally&mode=members_defense&player_id=" + targetPlayerIds[i].id);
          let el = document.createElement('html');
          el.innerHTML = data;
          let w100Elem = el.getElementsByClassName("w100")[0];
          if (w100Elem && w100Elem.parentNode) {
            let table = w100Elem.parentNode.getElementsByTagName("table")[0];
            if (table && table.rows) {
              let colMap = { spear: 2, sword: 3, axe: 4, light: 7, heavy: 9, ram: 10, snob: 14 };
              let headerCells = table.rows[0] ? table.rows[0].cells : [];
              for (let h = 0; h < headerCells.length; h++) {
                let img = headerCells[h].querySelector('img');
                if (img && img.src) {
                  if (img.src.includes('spear')) colMap.spear = h;
                  if (img.src.includes('sword')) colMap.sword = h;
                  if (img.src.includes('axe')) colMap.axe = h;
                  if (img.src.includes('light')) colMap.light = h;
                  if (img.src.includes('heavy')) colMap.heavy = h;
                  if (img.src.includes('ram')) colMap.ram = h;
                  if (img.src.includes('snob')) colMap.snob = h;
                }
              }
              for (let j = 1; j < table.rows.length; ++j) {
                let cells = table.rows[j].cells;
                if (!cells || cells.length < 5) continue;
                let matchCoord = cells[0].innerText.match(/\d+\|\d+/);
                if (!matchCoord) continue;
                let spear = parseInt(cells[colMap.spear]?.innerText.replace(/\./g, '') || 0, 10) || 0;
                let sword = parseInt(cells[colMap.sword]?.innerText.replace(/\./g, '') || 0, 10) || 0;
                let axes = parseInt(cells[colMap.axe]?.innerText.replace(/\./g, '') || 0, 10) || 0;
                let light = parseInt(cells[colMap.light]?.innerText.replace(/\./g, '') || 0, 10) || 0;
                let heavy = parseInt(cells[colMap.heavy]?.innerText.replace(/\./g, '') || 0, 10) || 0;
                let ram = parseInt(cells[colMap.ram]?.innerText.replace(/\./g, '') || 0, 10) || 0;
                let nobles = parseInt(cells[colMap.snob]?.innerText.replace(/\./g, '') || 0, 10) || 0;
                let attackPower = axes + (light * 4) + (ram * 5);
                let defensePower = spear + sword + (heavy * 6);
                troopsCache[matchCoord[0]] = { axes, nobles, type: attackPower > defensePower ? 'офф' : 'дефф' };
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
    window.twSelectedSourceCoords = new Set();
    saveStateToStorage();

    let enemyInput = $('#twEnemyInput').val().trim();
    let ownInput = $('#twOwnInput').val().trim();
    let topLimit = parseInt($('#twTopLimit').val(), 10) || 3;
    let maxDistVal = $('#twMaxDist').val().trim();
    let maxDist = maxDistVal !== "" ? parseFloat(maxDistVal) : null;
    let fetchCommandsFlag = $('#twFetchCmds').is(':checked');
    let showAttacks = $('#twShowAttacks').is(':checked');
    let showSupports = $('#twShowSupports').is(':checked');
    let showReturns = $('#twShowReturns').is(':checked');
    let filterOffEnabled = $('#twFilterOff').is(':checked');
    let minAxesVal = parseInt($('#twMinAxes').val(), 10) || 4000;
    let filterNobleEnabled = $('#twFilterNoble').is(':checked');
    let minNoblesVal = parseInt($('#twMinNobles').val(), 10) || 1;

    if (!enemyInput || !ownInput) {
      alert('Заполните поле врагов и поле своих!');
      return;
    }

    let enemyQueries = enemyInput.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    let ownQueries = ownInput.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    let $resBox = $('#twScanResults');
    $resBox.html('🔄 Загрузка настроек мира и данных карты...');
    $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn, #twPlanOutputContainer, #twEnemyCoordsContainer').hide();
    window.scannedEnemyData = [];

    let mapBase = location.origin + '/map/';
    let sitterParam = typeof window.sitter_id !== 'undefined' && window.sitter_id ? `t=${window.sitter_id}&` : '';
    let villageParam = game_data.village ? `village=${game_data.village}&` : '';
    let baseGameUrl = `game.php?${sitterParam}${villageParam}`;

    $.when(
      $.get(mapBase + 'player.txt').catch(() => ({responseText: ''})),
      $.get(mapBase + 'village.txt').catch(() => ({responseText: ''})),
      $.get(mapBase + 'ally.txt').catch(() => ({responseText: ''})),
      $.get(baseGameUrl + 'screen=ally&mode=reservations').catch(() => ({responseText: ''})),
      $.ajax({ url: location.origin + '/interface.php?func=get_config', dataType: 'text' }).catch(() => '')
    ).done(async function(playerRes, villageRes, allyRes, resRes, cfgRes){
      let pText = (Array.isArray(playerRes) ? playerRes[0] : playerRes) || '';
      let vText = (Array.isArray(villageRes) ? villageRes[0] : villageRes) || '';
      let aText = (Array.isArray(allyRes) ? allyRes[0] : allyRes) || '';
      let resHtml = (Array.isArray(resRes) ? resRes[0] : resRes) || '';
      let cfgXml = (Array.isArray(cfgRes) ? cfgRes[0] : cfgRes) || '';
      window.twWorldConfig = parseWorldConfigXml(cfgXml);

      $('#twWorldConfigBar').html(
        `Настройки мира (<b>${escapeHtml(game_data.world)}</b>): соотношение <b>${window.twWorldConfig.ratio}:1</b>` +
        (window.twWorldConfig.ratioDays ? `, дней: <b>${window.twWorldConfig.ratioDays}</b>` : '') +
        (window.twWorldConfig.speed ? `, скорость: <b>${window.twWorldConfig.speed}</b>` : '') +
        (window.twWorldConfig.unitSpeed ? `, войск: <b>${window.twWorldConfig.unitSpeed}</b>` : '')
      );

      let reservationsMap = {};
      $(resHtml).find('tr[id^="reservation_"]').each(function(){
        let tds = $(this).find('td');
        if (tds.length >= 5) {
          let coordMatch = tds.eq(0).find('a').first().text().match(coordinateRegex);
          if (coordMatch) reservationsMap[coordMatch[0]] = { claimant: tds.eq(3).text().trim(), expires: tds.eq(4).text().trim() };
        }
      });

      let allyTagToId = {};
      aText.split('\n').forEach(line => {
        let parts = line.split(',');
        if (parts.length >= 3) {
          let allyId = parts[0].trim();
          let rawTag = decodeURIComponent(parts[2].replace(/\+/g, ' ')).trim().toLowerCase();
          allyTagToId[rawTag.replace(/^\[|\]$/g, '')] = allyId;
          allyTagToId[rawTag] = allyId;
        }
      });

      let enemyAllies = new Set(), enemyNames = new Set(), ownAllies = new Set(), ownNames = new Set(), ownPlayerIdsMap = {};
      enemyQueries.forEach(q => { let c = q.replace(/^\[|\]$/g, ''); if (allyTagToId[c]) enemyAllies.add(allyTagToId[c]); else enemyNames.add(q); });
      ownQueries.forEach(q => { let c = q.replace(/^\[|\]$/g, ''); if (allyTagToId[c]) ownAllies.add(allyTagToId[c]); else { ownNames.add(q); ownPlayerIdsMap[q] = true; } });

      let enemyPlayerIds = new Set(), ownPlayerIds = new Set(), playersMap = {};
      window.twPlayerPointsMap = {};
      window.twOwnPlayersList = [];
      let maxOwnPts = 0;

      pText.split('\n').forEach(line => {
        let parts = line.split(',');
        if (parts.length >= 5) {
          let pId = parts[0].trim();
          let pName = decodeURIComponent(parts[1].replace(/\+/g, ' '));
          let pAllyId = parts[2].trim();
          let pPoints = parseInt(parts[4], 10) || 0;
          playersMap[pId] = { name: pName, allyId: pAllyId, points: pPoints };
          window.twPlayerPointsMap[pId] = pPoints;
          let lower = pName.toLowerCase();
          if (enemyAllies.has(pAllyId) || enemyNames.has(lower)) enemyPlayerIds.add(pId);
          if (ownAllies.has(pAllyId) || ownNames.has(lower)) {
            ownPlayerIds.add(pId);
            ownPlayerIdsMap[lower] = true;
            window.twOwnPlayersList.push({ id: pId, name: pName, points: pPoints });
            if (pPoints > maxOwnPts) maxOwnPts = pPoints;
          }
        }
      });
      window.twMaxOwnPoints = maxOwnPts;

      if (!enemyPlayerIds.size || !ownPlayerIds.size) {
        $resBox.html('<span style="color:red;">❌ Враги или свои не найдены!</span>');
        return;
      }

      let tribeTroopsCache = await fetchTribeTroopsData(ownPlayerIdsMap);
      let enemyVillages = [], ownVillagesList = [], ownVillagesByPlayer = {};

      vText.split('\n').forEach(line => {
        let parts = line.split(',');
        if (parts.length >= 5) {
          let vId = parts[0].trim();
          let vName = decodeURIComponent(parts[1].replace(/\+/g, ' '));
          let x = parseInt(parts[2], 10), y = parseInt(parts[3], 10);
          let pId = parts[4].trim();
          let coord = x + '|' + y;
          if (enemyPlayerIds.has(pId)) enemyVillages.push({ id: vId, name: vName, x, y, playerId: pId, coord });
          if (ownPlayerIds.has(pId)) {
            let ti = tribeTroopsCache[coord] || { axes: 0, nobles: 0, type: 'офф' };
            let vObj = { id: vId, name: vName, x, y, playerId: pId, coord, axes: ti.axes, nobles: ti.nobles, troopType: ti.type };
            ownVillagesList.push(vObj);
            (ownVillagesByPlayer[pId] = ownVillagesByPlayer[pId] || []).push(vObj);
          }
        }
      });

      let baseArrivalDate = parseArrivalDate($('#twGlobalArrivalInput').val()) || new Date(Date.now() + 3600 * 1000);
      let minMs = $('#twMsMin').val(), maxMs = $('#twMsMax').val();

      for (let ev of enemyVillages) {
        let enemyOwnerObj = playersMap[ev.playerId] || { name: 'Неизвестно', points: 0 };
        let resInfo = reservationsMap[ev.coord];
        let villageInfoUrl = `${game_data.link_base_pure}info_village&id=${ev.id}`;
        let resText = resInfo ? ` <b style="color:red;">[🔒 Бронь: ${resInfo.claimant} до ${resInfo.expires}]</b>` : '';

        let blockHtml = `<div style="border-bottom:1px solid #c1a264; padding:6px 0; margin-bottom:6px;" data-target-coord="${ev.coord}" data-target-id="${ev.id}" data-target-name="${escapeHtml(ev.name)}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <div style="display:flex; align-items:center; gap:4px; font-weight:bold; color:#7d0f0f;" data-enemy-name="${escapeHtml(enemyOwnerObj.name)}" data-village-name="${escapeHtml(ev.name)}" data-village-coord="${ev.coord}" data-village-id="${ev.id}">
              <input type="checkbox" class="enemy-village-chk" style="vertical-align:-2px; margin-right:2px;">
              <span>🎯 [Враг: ${escapeHtml(enemyOwnerObj.name)} (${formatPoints(enemyOwnerObj.points)} оч.)] Деревня:</span>
              <span class="village_anchor" data-player="${ev.playerId}" data-id="${ev.id}"><a href="${villageInfoUrl}" target="_blank" data-id="${ev.id}" data-coord="${ev.coord}" style="color:#7d0f0f;text-decoration:underline;cursor:pointer;">${escapeHtml(ev.name)} (${ev.coord})</a></span>
            </div>
            <div style="display:flex; gap:4px; align-items:center; flex-shrink:0;">
              <a href="${villageInfoUrl}" target="_blank" style="background:#8c6723;color:#fff;padding:2px 6px;border-radius:3px;text-decoration:none;font-size:10px;font-weight:bold;" title="Открыть смотр деревни">🔍 Смотр</a>
            </div>
          </div>
          <span class="tw-res-status-box">${resText}</span><br>`;

        let distances = ownVillagesList.map(tv => ({
          tv,
          dist: Math.sqrt(Math.pow(ev.x - tv.x, 2) + Math.pow(ev.y - tv.y, 2)),
          owner: (playersMap[tv.playerId] || { name: 'Неизвестно' }).name,
          ownPoints: (playersMap[tv.playerId] || { points: 0 }).points
        }));
        if (maxDist !== null) distances = distances.filter(d => d.dist <= maxDist);
        if (filterOffEnabled) distances = distances.filter(d => d.tv.troopType === 'офф' && d.tv.axes >= minAxesVal);
        if (filterNobleEnabled) distances = distances.filter(d => d.tv.nobles >= minNoblesVal);
        distances.sort((a, b) => a.dist - b.dist);

        let topList = distances.slice(0, topLimit);
        if (topList.length === 0) {
          blockHtml += `&nbsp;&nbsp;<i>Нет своих деревень по заданным фильтрам войск.</i><br>`;
        } else {
          topList.forEach((item, idx) => {
            let rowArrival = new Date(baseArrivalDate.getTime());
            rowArrival.setMilliseconds(randomMs(minMs, maxMs));
            let [tx, ty] = ev.coord.split('|');
            let rallyUrl = `${window.location.origin}/game.php?village=${item.tv.id}&screen=place&x=${tx}&y=${ty}`;
            blockHtml += `<div style="display:flex;justify-content:space-between;align-items:center;margin:2px 0 2px 15px;background:#fffcf2;padding:3px 6px;border:1px solid #ebd9b5;border-radius:3px;gap:6px;" data-rally-url="${escapeHtml(rallyUrl)}" data-vcoord="${item.tv.coord}" data-dist="${item.dist.toFixed(4)}" data-owner-points="${item.ownPoints}">
              <label style="cursor:pointer;flex-grow:1;" data-owner="${escapeHtml(item.owner)}"><input type="checkbox" class="own-village-chk" style="vertical-align:-2px;margin-right:3px;"> ${idx+1}. ${escapeHtml(item.tv.name)} (${item.tv.coord}) — <b>${item.dist.toFixed(1)} п.</b> [Игрок: ${escapeHtml(item.owner)} (${formatPoints(item.ownPoints)} оч.)] <span style="color:#7d0f0f;">(Тип: <b>${item.tv.troopType.toUpperCase()}</b> | Топоры: ${item.tv.axes}, Дворы: ${item.tv.nobles})</span></label>
              <div style="display:flex;gap:5px;align-items:center;font-size:10px;flex-shrink:0;">
                <input type="text" class="nearby-arrival-input" value="${formatArrivalDate(rowArrival)}" title="Дата и время прихода" style="width:155px;font-family:monospace;font-size:10px;padding:1px 4px;">
                <span>Офф: <input type="number" class="nearby-off-input" value="${item.tv.axes}" min="0" style="width:45px;text-align:center;padding:1px;"></span>
                <span>Двор: <input type="number" class="nearby-noble-input" value="${item.tv.nobles}" min="0" style="width:35px;text-align:center;padding:1px;"></span>
              </div>
            </div>`;
          });
        }

        let hasNoblesFlag = false;
        if (fetchCommandsFlag) {
          try {
            let infoHtml = await twLib.get({url: villageInfoUrl});
            let commandsTable = $(infoHtml).find('.commands-container');
            if (commandsTable.length && commandsTable.find('tr.command-row').length > 0) {
              commandsTable.find('tr th:first').attr('width', '40%').next().attr('width', '20%');
              commandsTable.find('tr:first th:last').after('<th>Дв.</th><th>Офф</th><th>Дефф</th>');
              commandsTable.find('tr.command-row').each(function(){
                let $r = $(this), txt = $r.text();
                let isSupport = $r.find('img[src*="support"]').length > 0 || txt.includes('Подкрепление');
                let isReturn = $r.find('img[src*="return_"], img[src*="back"], img[src*="farm"]').length > 0 || txt.includes('возвращается') || txt.includes('return');
                let isNoble = $r.find('img[src*="unit/snob"], img[src*="snob"]').length > 0;
                if (isNoble) hasNoblesFlag = true;
                if ((isReturn && !showReturns) || (isSupport && !showSupports) || (!isSupport && !isReturn && !showAttacks)) {
                  $r.remove();
                  return;
                }
                $r.append(`
                  <td style="position:relative;padding-bottom:4px;"><input class="nobleAmount" style="width:32px;text-align:center;" type="number" value="${isNoble ? 1 : 0}" min="0"></td>
                  <td style="position:relative;padding-bottom:4px;"><input class="offAmount" style="width:40px;text-align:center;" type="number" value="0" min="0"></td>
                  <td style="position:relative;padding-bottom:4px;"><input class="defAmount" style="width:40px;text-align:center;" type="number" value="0" min="0"></td>
                `);
              });
              if (commandsTable.find('tr.command-row').length > 0) {
                blockHtml += `<div style="margin-top:6px;background:#fffde8;border:1px solid #d8c29d;padding:6px;"><b>Активные приказы и менеджер войск:</b><table class="vis" style="width:100%;margin-top:4px;background:#fff;border-collapse:collapse;">${commandsTable.html()}</table></div>`;
              }
            }
          } catch (e) {}
        }

        blockHtml += `</div>`;
        window.scannedEnemyData.push({
          coord: ev.coord,
          x: ev.x,
          y: ev.y,
          enemyPlayerId: ev.playerId,
          enemyPlayer: enemyOwnerObj.name,
          enemyPoints: enemyOwnerObj.points || 0,
          enemyName: ev.name,
          villageId: ev.id,
          reservation: resInfo ? `Забронирован: ${resInfo.claimant} (до ${resInfo.expires})` : 'Свободна',
          isReserved: !!resInfo,
          hasNobles: hasNoblesFlag,
          ownVillagesByPlayer,
          htmlBlock: blockHtml
        });
      }

      renderScanResults();
      if (window.scannedEnemyData.length > 0) {
        $('#twCollectEnemyCoordsBtn, #twMakePlanBtn, #twCopyTableBtn').show();
      }
    });
  });

  $('#twMakePlanBtn').click(function(){
    let playersMap = {}, selectedCount = 0;
    $('#twScanResults > div').each(function(){
      let $block = $(this);
      if (!$block.find('.enemy-village-chk').first().is(':checked')) return;
      let $hdr = $block.find('[data-enemy-name]').first();
      let enemyPlayer = $hdr.attr('data-enemy-name') || '';
      let villageCoord = $hdr.attr('data-village-coord') || $block.attr('data-target-coord') || '';
      let villageName = $hdr.attr('data-village-name') || $block.attr('data-target-name') || '';
      let villageId = $hdr.attr('data-village-id') || $block.attr('data-target-id') || '';

      $block.find('.own-village-chk:checked').each(function(){
        let c = $(this).closest('[data-vcoord]');
        let owner = c.find('label').attr('data-owner') || 'Неизвестно';
        (playersMap[owner] = playersMap[owner] || []).push({
          toCoord: villageCoord,
          toName: villageName,
          toVillageId: villageId,
          enemy: enemyPlayer,
          owner,
          fromCoord: c.attr('data-vcoord') || '',
          dist: parseFloat(c.attr('data-dist')) || 0,
          off: c.find('.nearby-off-input').val() || 0,
          noble: c.find('.nearby-noble-input').val() || 0,
          arrival: c.find('.nearby-arrival-input').val() || $('#twGlobalArrivalInput').val() || '',
          rallyUrl: c.attr('data-rally-url') || ''
        });
        selectedCount++;
      });
    });

    if (!selectedCount) return alert('Не выбрано ни одной деревни (проверьте галочки врагов и своих)!');

    window.twPlanMailPayloads = {};
    let plain = [], boxes = '';

    Object.keys(playersMap).sort().forEach((owner, idx) => {
      let rows = playersMap[owner];
      let payloadKey = `p_${idx}`;
      window.twPlanMailPayloads[payloadKey] = { owner: owner, rows: rows };

      let fullWrappedBlock = `[spoiler=${owner}]\n[code]\n${buildPlanTableCode(rows)}\n[/code]\n[/spoiler]`;
      plain.push(`План для игрока: ${owner}`);
      plain.push(`Привет! Вот твои цели для атак:`);
      plain.push(fullWrappedBlock);
      plain.push('');

      boxes += `<div style="border:1px solid #7d510f;background:#fffcf2;margin-bottom:8px;border-radius:4px;padding:6px;">
        <div style="background:#e3c696;padding:4px 6px;font-weight:bold;color:#5b3511;border-bottom:1px solid #d8c29d;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;">
          <span>👤 План для игрока: ${escapeHtml(owner)} (целей: ${rows.length})</span>
          <button class="twSendMailBtn" data-payload-key="${payloadKey}" style="background:#7d0f0f;color:#fff;border:1px solid #4a0606;padding:2px 8px;cursor:pointer;font-weight:bold;border-radius:3px;font-size:10px;">✉️ Отправить письмо</button>
        </div>
        <pre style="margin:4px 0 0;white-space:pre-wrap;font-family:monospace;font-size:11px;line-height:1.4;">${escapeHtml(fullWrappedBlock)}</pre>
      </div>`;
    });

    $('#twPlanOutputText').val(plain.join('\n'));
    $('#twPlanBoxesArea').html(boxes);
    $('#twPlanBoxesArea .twSendMailBtn').off('click').on('click', function() {
      let key = $(this).attr('data-payload-key');
      let data = window.twPlanMailPayloads[key];
      if (data) window.twSendLetterToPlayer(data.owner, data.rows);
    });

    $('#twPlanOutputContainer').css('display', 'flex');
    alert('✅ Готово! План упакован в спойлеры и коды.');
  });

  $('#twCopyPlanBtn').click(() => copyToClipboard($('#twPlanOutputText').val(), '✅ План скопирован в буфер обмена!'));
  $('#twClearPlanBtn').click(() => {
    window.twPlanMailPayloads = {};
    $('#twPlanOutputText').val('');
    $('#twPlanBoxesArea').html('');
    $('#twPlanOutputContainer').hide();
  });

  $('#twCollectEnemyCoordsBtn').click(function() {
    let coords = [];
    $('#twScanResults > div').each(function() {
      if ($(this).find('.enemy-village-chk').first().is(':checked')) {
        let c = $(this).attr('data-target-coord');
        if (c && !coords.includes(c)) coords.push(c);
      }
    });
    if (!coords.length) return alert('Не выбрана ни одна деревня врага!');
    $('#twEnemyCoordsCount').text(coords.length);
    $('#twEnemyCoordsText').val(coords.join(' '));
    $('#twEnemyCoordsContainer').css('display', 'flex');
  });

  $('#twCopyEnemyCoordsBtn').click(() => copyToClipboard($('#twEnemyCoordsText').val().trim(), '✅ Координаты врага скопированы в буфер обмена!'));
  $('#twClearEnemyCoordsBtn').click(() => {
    $('#twEnemyCoordsText').val('');
    $('#twEnemyCoordsCount').text('0');
    $('#twEnemyCoordsContainer').hide();
  });

  $('#twCopyTableBtn').click(function(){
    let tsv = ["Ник врага\tКоординаты врага\tНазвание врага\tСтатус брони\tКоординаты свои\tНазвание свое\tРасстояние\tИгрок\tОфф\tДвор\tПриход"];
    $('#twScanResults > div').each(function(){
      let $b = $(this);
      if (!$b.find('.enemy-village-chk').first().is(':checked')) return;
      let ed = window.scannedEnemyData.find(d => d.coord === $b.attr('data-target-coord'));
      if (!ed) return;
      $b.find('.own-village-chk:checked').each(function(){
        let c = $(this).closest('[data-vcoord]'), lbl = c.find('label').text();
        let fc = (lbl.match(coordinateRegex) || [''])[0];
        let fn = lbl.split('(')[0].trim().replace(/^\d+\.\s*/, '');
        let ow = (lbl.match(/\[Игрок:\s*([^\]]+)\]/) || ['','Неизвестно'])[1];
        let ds = (lbl.match(/—\s*([\d.,]+)\s*п\./) || ['',''])[1];
        tsv.push(`${ed.enemyPlayer}\t${ed.coord}\t${ed.enemyName}\t${ed.reservation}\t${fc}\t${fn}\t${ds}\t${ow}\t${c.find('.nearby-off-input').val()||0}\t${c.find('.nearby-noble-input').val()||0}\t${c.find('.nearby-arrival-input').val()||''}`);
      });
    });
    if (tsv.length <= 1) return alert('Вы не выбрали ни одной строки!');
    copyToClipboard(tsv.join('\n'), `✅ Скопировано строк: ${tsv.length - 1}`);
  });
})();
