// ==UserScript==
// @name         Монитор плана атак
// @version      4.7
// @description  По кнопке сверяет план с приказами, открытыми вам. Только чтение: ничего не отправляет.
// @match        https://*.voynaplemyon.com/game.php*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';
    if (typeof game_data === 'undefined') return;

    const DELAY = 300;       // пауза между запросами, мс
    const REPLACE = 3 * 3600000; // замена цели: приход не дальше этого от планового
    const GRACE = 60000;     // сколько ждать после времени отправки, прежде чем писать «не вышел»
    const MONTHS = { янв: 0, фев: 1, мар: 2, апр: 3, мая: 4, май: 4, июн: 5, июл: 6, авг: 7, сен: 8, окт: 9, ноя: 10, дек: 11 };
    const KEY = 'tw_monitor_' + game_data.world;
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
    const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
    const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const sitter = Number(game_data.player.sitter) > 0 ? 't=' + game_data.player.id + '&' : '';

    // Все времена серверные, переводятся в число без учёта часового пояса.
    function parseTime(text) {
        let m = String(text).match(/(\d{2})\.(\d{2})\.(\d{2,4})\s+(?:в\s+)?(\d{1,2}):(\d{2}):(\d{2})/);
        if (m) return Date.UTC(m[3].length === 2 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1], +m[4], +m[5], +m[6]);
        m = String(text).match(/([а-яё]{3})[а-яё]*\.?\s+(\d{1,2}),?\s+(\d{4})\s+(?:в\s+)?(\d{1,2}):(\d{2}):(\d{2})/i);
        if (m && MONTHS[m[1].toLowerCase()] !== undefined) return Date.UTC(+m[3], MONTHS[m[1].toLowerCase()], +m[2], +m[4], +m[5], +m[6]);
        return null;
    }
    const fmt = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return p(d.getUTCDate()) + '.' + p(d.getUTCMonth() + 1) + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds()); };

    function serverNow() {
        const d = (document.getElementById('serverDate')?.textContent || '').split('/');
        const t = (document.getElementById('serverTime')?.textContent || '').split(':');
        if (d.length === 3 && t.length === 3) return Date.UTC(+d[2], d[1] - 1, +d[0], +t[0], +t[1], +t[2]);
        const n = new Date();
        return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours(), n.getMinutes(), n.getSeconds());
    }

    // Строки BB-таблицы: ник, тип, откуда, куда, время отправки, время прихода.
    function parsePlan(text) {
        const rows = [];
        text.split(/\r?\n/).forEach((line, n) => {
            const c = line.match(/\d{3}\|\d{3}/g);
            if (!c || c.length < 2) return;
            const times = (line.match(/\d{2}\.\d{2}\.\d{4}\s+\d{1,2}:\d{2}:\d{2}/g) || []).map(parseTime);
            if (times.length < 2) return;
            const cells = line.split(/\[\|+\]/);
            const nick = cells.length > 2 ? cells[1] : (line.match(/\[(?!\/?(?:coord|b|i|unit|url|color|player|\*)\b)([^\]\/=|*]+)\]/) || [])[1];
            rows.push({ n, id: (cells[0].match(/\d+\s*$/) || [rows.length + 1])[0], nick: nick || '?', type: cells[2] || '', from: c[0], to: c[1], send: times[0], arrive: times[1], key: [c[0], c[1], times[1]].join('>'),
                unit: (line.match(/\[unit\]([a-z]+)\[\/unit\]/) || [])[1] || '',
                url: (line.match(/\[url=(https:\/\/[a-z0-9.-]*voynaplemyon\.com\/[^\]\s]*)\]/i) || [])[1] || '' });
        });
        return rows;
    }

    async function getDoc(url) {
        await sleep(DELAY);
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        if (doc.querySelector('#bot_check, .bot-protection-row, #botprotection_quest')) throw new Error('игра требует проверку на бота: пройдите её сами и не запускайте проверку часто');
        return doc;
    }

    let villageIds = null;
    let playerNames = {};
    const decodeName = v => { try { return decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { return v; } };
    async function getVillageIds() {
        if (villageIds) return villageIds;
        const res = await fetch('/map/village.txt');
        if (!res.ok) throw new Error('village.txt: HTTP ' + res.status);
        const players = await fetch('/map/player.txt');
        if (!players.ok) throw new Error('player.txt: HTTP ' + players.status);
        (await players.text()).split('\n').forEach(l => { const p = l.split(','); if (p[1]) playerNames[p[0]] = decodeName(p[1]); });
        villageIds = {};
        (await res.text()).split('\n').forEach(l => { const p = l.split(','); if (p.length > 3) villageIds[p[2] + '|' + p[3]] = { id: p[0], name: decodeName(p[1]), owner: p[4] }; });
        return villageIds;
    }

    // Откуда, куда и время прихода берутся со страницы самого приказа.
    async function readCommand(href) {
        const doc = await getDoc(href);
        const root = doc.querySelector('#content_value') || doc.body;
        const coords = [...root.querySelectorAll('a[href*="screen=info_village"]')].map(a => (a.textContent.match(/\d{3}\|\d{3}/g) || []).pop()).filter(Boolean);
        let arrive = null;
        for (const tr of root.querySelectorAll('tr')) {
            if (/Прибытие|Время прибытия/i.test(tr.cells[0]?.textContent || '')) { arrive = parseTime(tr.textContent); if (arrive) break; }
        }
        return coords.length >= 2 && arrive ? { from: coords[0], to: coords[1], arrive } : null;
    }

    let report = '';
    async function check(planText, tolerance, progress) {
        const plan = parsePlan(planText);
        if (!plan.length) throw new Error('в тексте не найдено ни одной строки плана');
        const state = load();
        state.seen = state.seen || {};     // подтверждённые атаки (после прихода приказ исчезает)
        state.cache = state.cache || {};   // разобранные приказы
        const now = serverNow();
        const ids = await getVillageIds();
        const live = {}, failed = new Set(), broken = new Set(), diag = {};
        let visible = 0, unreadable = 0;
        const planned = plan.filter(r => r.arrive > now).map(r => r.to);
        const extra = (panel.querySelector('#mon_extra').value.match(/\d{3}\|\d{3}/g) || []);
        if (panel.querySelector('#mon_enemy').checked) {
            const enemies = new Set(plan.map(r => ids[r.to]?.owner).filter(o => o && o !== '0'));
            Object.keys(ids).forEach(c => { if (enemies.has(ids[c].owner)) extra.push(c); });
        }
        const targets = [...new Set(planned.concat(extra))];
        if (targets.length > 100 && !confirm('Будет проверено деревень: ' + targets.length + ' (не меньше ' + Math.ceil(targets.length / 120) + ' мин). Большое число запросов повышает риск проверки на бота. Продолжить?')) throw new Error('проверка отменена');
        let stopped = '';

        for (let i = 0; i < targets.length && !stopped; i++) {
            progress('Цель ' + (i + 1) + ' из ' + targets.length + '...');
            const to = targets[i];
            if (!ids[to]) { failed.add(to); continue; }
            try {
            const doc = await getDoc('/game.php?' + sitter + 'screen=info_village&id=' + ids[to].id);
            const commands = new Map();
            doc.querySelectorAll('a[href*="screen=info_command"]').forEach(a => {
                const href = a.getAttribute('href'), id = href.match(/[?&]id=(\d+)/)?.[1];
                if (id) commands.set(id, href);
            });
            const link = doc.querySelector('a[href*="screen=info_command"]');
            const block = doc.querySelector('.commands-container, #commands_outgoings, #commands_table') || link?.closest('table') || doc.querySelector('#content_value');
            // из фрагмента вырезается защитный токен h=
            diag[to] = { links: commands.size, html: (block?.outerHTML || '').replace(/([?&;]h=)\w+/g, '$1***').replace(/\s+/g, ' ').slice(0, 5000) };
            live[to] = [];
            for (const [id, href] of commands) {
                if (!state.cache[id]) {
                    const info = await readCommand(href);
                    if (!info) { unreadable++; broken.add(to); continue; }
                    state.cache[id] = info;
                }
                visible++;
                live[to].push({ id, ...state.cache[id] });
            }
            } catch (err) {
                stopped = err.message;
                delete live[to];
            }
        }

        // Сначала разбираются приказы, пришедшие точно по плану, затем остальные: по наименьшей разнице.
        const used = new Set(), found = {};
        const free = r => (live[r.to] || []).filter(c => c.from === r.from && !used.has(c.id));
        const claim = (r, first) => {
            const group = free(r).filter(c => Math.abs(c.arrive - first.arrive) <= tolerance);
            group.forEach(c => used.add(c.id));
            found[r.key] = { count: group.length, diff: first.arrive - r.arrive };
        };
        plan.forEach(r => {
            const exact = free(r).find(c => Math.abs(c.arrive - r.arrive) <= tolerance);
            if (!found[r.key] && exact) claim(r, exact);
        });
        plan.flatMap(r => free(r).map(c => ({ r, c }))).sort((a, b) => Math.abs(a.c.arrive - a.r.arrive) - Math.abs(b.c.arrive - b.r.arrive))
            .forEach(({ r, c }) => { if (!found[r.key] && !used.has(c.id)) claim(r, c); });
        plan.forEach(r => {
            if (!found[r.key]) return;
            const extra = free(r);
            extra.forEach(c => used.add(c.id));
            found[r.key].count += extra.length;
        });

        // Игроки, чьи приказы вам точно видны: только для них «не виден» означает «не вышел».
        // Замена цели: деревня из плана отправила атаку на другую из проверенных целей.
        Object.values(live).flat()
            .flatMap(c => plan.filter(r => r.from === c.from && r.to !== c.to && Math.abs(c.arrive - r.arrive) <= REPLACE).map(r => ({ r, c })))
            .sort((a, b) => Math.abs(a.c.arrive - a.r.arrive) - Math.abs(b.c.arrive - b.r.arrive))
            .forEach(({ r, c }) => {
                if (found[r.key] || used.has(c.id) || (state.seen[r.key] && r.arrive <= now)) return;
                const group = Object.values(live).flat().filter(x => !used.has(x.id) && x.from === c.from && x.to === c.to && Math.abs(x.arrive - c.arrive) <= tolerance);
                group.forEach(x => used.add(x.id));
                found[r.key] = { count: group.length, diff: c.arrive - r.arrive, to: c.to };
            });

        const lost = plan.filter(r => r.send <= now && r.arrive > now && !found[r.key]);
        const lines = ['Отчёт монитора 4.7, ' + fmt(now), 'целей проверено: ' + targets.length + ', ссылок на приказы: ' + Object.values(diag).reduce((n, d) => n + d.links, 0) + ', прочитано: ' + visible + ', не разобрано: ' + unreadable + ', совпало с планом: ' + used.size];
        [...new Set(lost.map(r => r.to))].slice(0, 15).forEach(to => {
            const d = diag[to] || { links: 0 };
            lines.push('', 'Цель ' + to + ': ссылок на приказы ' + d.links);
            (live[to] || []).forEach(c => lines.push('  приказ из ' + c.from + ' на ' + c.to + ', приход ' + fmt(c.arrive)));
            lost.filter(r => r.to === to).forEach(r => lines.push('  в плане без приказа: из ' + r.from + ', приход ' + fmt(r.arrive)));
        });
        const sample = lost.map(r => diag[r.to]).find(d => d && d.html);
        if (sample) lines.push('', '--- фрагмент страницы цели ---', sample.html);
        report = lines.join('\n');

        state.open = state.open || {};
        const commandsFrom = new Set(Object.values(live).flat().map(c => c.from));
        plan.forEach(r => { if (found[r.key] || state.seen[r.key] || commandsFrom.has(r.from)) state.open[r.nick] = true; });

        const problems = {};
        let wait = 0;
        plan.forEach(r => {
            if (found[r.key]) { state.seen[r.key] = found[r.key]; return; }
            const past = r.arrive <= now, was = state.seen[r.key];
            if (was && was.to && !live[was.to]) return; // замена подтверждена раньше, её цель сейчас не проверялась
            if (stopped) {
                if (r.send <= now && !was) problems[r.key] = { text: '❓ проверка прервана, не всё проверено' };
            } else if (past) {
                if (!was && r.send <= now) problems[r.key] = { text: '❓ уже должен был прийти, проверить нечем' };
            } else if (failed.has(r.to)) {
                if (r.send <= now && !was) problems[r.key] = { text: '❓ не найдена деревня-цель' };
            } else if (broken.has(r.to)) {
                if (r.send <= now && !was) problems[r.key] = { text: '❓ на цели есть приказ, который не удалось прочитать' };
            } else if (now - r.send >= GRACE) {
                problems[r.key] = { text: was ? '❌ НЕ ВЫШЕЛ: приказ был и пропал (отменён)'
                    : state.open[r.nick] ? '❌ НЕ ВЫШЕЛ'
                    : '❓ не видно: у игрока не найдено ни одного приказа (не открыл доступ или не слал)' };
                delete state.seen[r.key];
            } else {
                if (live[r.to]) delete state.seen[r.key];
                wait++;
            }
        });
        state.problems = problems;
        state.checked = now;
        save(state);
        return { total: plan.length, wait, visible, unreadable, stopped, checked: targets.length };
    }

    // «Вышел» и точность времени показываются раздельно.
    const tolMs = () => (parseFloat(panel.querySelector('#mon_tol').value) || 30) * 1000;
    function okNote(ok) {
        const sec = Math.round(Math.abs(ok.diff) / 1000), p = n => String(n).padStart(2, '0');
        const gap = Math.floor(sec / 3600) + ':' + p(Math.floor(sec / 60) % 60) + ':' + p(sec % 60);
        const timing = Math.abs(ok.diff) <= tolMs() ? '✅ ВЫШЕЛ вовремя' : '⚠️ ВЫШЕЛ, приход ' + (ok.diff > 0 ? 'ПОЗЖЕ' : 'РАНЬШЕ') + ' плана на ' + gap;
        return (ok.to ? '🔁 ЗАМЕНА ЦЕЛИ на ' + ok.to + '. ' : '') + timing + ' (приказов: ' + ok.count + ')';
    }

    // Отрисовка только по сохранённым данным и часам сервера, без запросов к игре.
    function view(planText) {
        const state = load(), seen = state.seen || {}, problems = state.problems || {}, now = serverNow();
        const rows = parsePlan(planText).sort((a, b) => a.send - b.send);
        const hidden = new Set(), sent = [], missed = [];
        let due = 0;
        rows.forEach(r => {
            const ok = seen[r.key];
            if (ok) {
                hidden.add(r.n);
                sent.push({ r, note: okNote(ok), off: Math.abs(ok.diff) > tolMs(), newTo: ok.to });
            } else if (problems[r.key]) {
                hidden.add(r.n);
                missed.push({ r, note: problems[r.key].text });
            } else if (now - r.send >= GRACE) {
                hidden.add(r.n);
                due++;
                missed.push({ r, note: '⏳ время выхода прошло, ещё не проверено' });
            }
        });
        const left = planText.split(/\r?\n/).filter((line, n) => !hidden.has(n)).join('\n');
        const rest = parsePlan(planText).filter(r => !hidden.has(r.n));
        return { left, rest, sent, missed, due, total: rows.length };
    }

    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;top:50px;left:20px;width:1200px;height:85vh;max-width:98vw;box-sizing:border-box;overflow:auto;resize:both;min-width:420px;min-height:160px;z-index:999999;background:#f4ebd0;border:3px solid #804000;border-radius:8px;padding:8px;font:12px Arial;color:#333;display:none';
    const box = (title, id, color, extra) => '<div style="margin-top:8px"><b style="color:' + color + '">' + title + ' (<span id="mon_n' + id + '">0</span>)</b> ' + extra +
        '<div id="mon_' + id + '" style="height:220px;min-height:50px;overflow:auto;resize:vertical;background:#fff5da;border:1px solid #c1a264"></div></div>';
    panel.innerHTML = '<style>.mon_t{width:100%;border-collapse:separate;border-spacing:2px;font-size:11px}.mon_t th{background:#c1a264;text-align:left;padding:3px;position:sticky;top:0}.mon_t td{background:#f4e4bc;padding:3px;vertical-align:top}.mon_t a{color:#603000;font-weight:bold;text-decoration:none}</style>' +
        '<div id="mon_head" style="cursor:move;user-select:none;touch-action:none;background:#c1a264;padding:4px 6px;margin-bottom:4px"><b>✥ Монитор плана атак</b> <button data-a="close" style="float:right">✕</button> <button data-a="layout" style="float:right;margin-right:6px">Сбросить размеры</button></div>' +
        'Допуск по времени прихода, с: <input id="mon_tol" value="30" style="width:45px"> ' +
        '<button data-a="check" style="font-weight:bold">Проверить</button> <button data-a="reset">Забыть подтверждённые</button> <button data-a="report">Отчёт для проверки</button> <span id="mon_status"></span>' +
        '<div style="margin-top:6px"><b>1. Сырой план (<span id="mon_nplan">0</span>)</b><textarea id="mon_plan" style="width:100%;box-sizing:border-box;height:80px;font:11px monospace"></textarea></div>' +
        '<div style="margin-top:4px">Замены, цели вне плана: <input id="mon_extra" placeholder="512|505 ..." style="width:40%"> <label><input type="checkbox" id="mon_enemy"> искать по всем деревням противников из плана (долго)</label></div>' +
        box('2. Ещё предстоит отправить', 'left', '#804000', '<button data-a="copy">Копировать BB-кодами</button> <button data-a="copysit">Копировать со ссылками присмотра</button>') +
        box('3. Вышли', 'sent', '#137333', '') +
        box('4. Не вышли / не видно', 'miss', '#b22222', '') +
        box('5. Цели по игрокам: игроков', 'join', '#1a4f8b', '<button data-a="copyall">Копировать все BB-кодами</button> <label><input type="checkbox" id="mon_only"> только где 2 атаки и больше</label>');
    const open = document.createElement('button');
    open.textContent = '📡 Монитор атак';
    open.style.cssText = 'position:fixed;top:30px;left:220px;z-index:999999;background:#f4ebd0;border:2px solid #804000;font-weight:bold;cursor:pointer';
    open.onclick = () => { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; };
    document.body.append(open, panel);
    const $ = id => panel.querySelector('#mon_' + id);
    $('plan').value = load().plan || '';
    $('extra').value = load().extra || '';
    $('enemy').checked = !!load().enemy;
    const keep = () => save({ ...load(), extra: $('extra').value, enemy: $('enemy').checked });
    $('extra').addEventListener('input', keep);
    $('enemy').addEventListener('change', keep);

    const link = (query, html, title) => '<a href="/game.php?' + sitter + query + '" target="_blank" title="' + title + '">' + html + '</a>';
    function village(coords) {
        const [x, y] = coords.split('|').map(Number);
        const v = villageIds && villageIds[coords];
        const label = esc((v ? v.name + ' ' : '') + '(' + coords + ') K' + Math.floor(y / 100) + Math.floor(x / 100));
        return (v ? link('screen=info_village&id=' + v.id, label, 'Страница деревни') : '<b>' + label + '</b>') + ' ' +
            link('screen=map&x=' + x + '&y=' + y, '🗺️', 'Показать на карте');
    }
    const when = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return p(d.getUTCDate()) + '.' + p(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear() + '<br>' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds()); };
    const icon = u => u ? '<img src="' + esc((window.image_base || '/graphic/') + 'unit/unit_' + u + '.png') + '" alt="' + u + '" title="' + u + '">' : '';
    function links(r) {
        const sit = sitterUrl(r);
        return (r.url ? '<a href="' + esc(r.url) + '" target="_blank">Rally point</a>' : '') + (sit ? '<br><a href="' + esc(sit) + '" target="_blank">Присмотр</a>' : '');
    }
    function table(items, withNote) {
        if (!items.length) return '<div style="padding:6px">пусто</div>';
        const head = ['ID', 'Ник', 'Тип атаки', 'вид', 'откуда', 'куда', 'время отправки', 'время прихода', 'ссылка'].concat(withNote ? ['статус'] : []);
        return '<table class="mon_t"><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr>' + items.map(({ r, note, newTo }) => '<tr><td>' + [
            r.id, esc(r.nick), esc(r.type), icon(r.unit), village(r.from), village(r.to), '<b>' + when(r.send) + '</b>', when(r.arrive),
            links(r)
        ].concat(withNote ? [esc(note) + (newTo ? '<br>' + village(newTo) : '')] : []).join('</td><td>') + '</td></tr>').join('') + '</table>';
    }

    // Владелец цели → его деревни → кто атакует, в порядке прихода.
    function ownerName(coords) {
        const v = villageIds && villageIds[coords];
        if (!v) return 'Неизвестный владелец';
        return v.owner === '0' ? 'Варварские деревни' : playerNames[v.owner] || 'Неизвестный владелец';
    }
    function groups() {
        const villages = new Map();
        parsePlan($('plan').value).forEach(r => { if (!villages.has(r.to)) villages.set(r.to, []); villages.get(r.to).push(r); });
        const owners = new Map();
        villages.forEach((rows, to) => {
            if ($('only').checked && rows.length < 2) return;
            rows.sort((a, b) => a.arrive - b.arrive || a.send - b.send);
            const name = ownerName(to);
            if (!owners.has(name)) owners.set(name, []);
            owners.get(name).push({ to, rows });
        });
        return [...owners.entries()].map(([name, list]) => ({ name, list: list.sort((a, b) => a.to.localeCompare(b.to)), count: list.reduce((n, v) => n + v.rows.length, 0) }))
            .sort((a, b) => a.name.localeCompare(b.name));
    }
    const stamp = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return p(d.getUTCDate()) + '.' + p(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear() + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':' + p(d.getUTCSeconds()); };
    const isPlayer = name => name !== 'Неизвестный владелец' && name !== 'Варварские деревни';
    const groupBB = g => '[b]Игрок:[/b] ' + (isPlayer(g.name) ? '[player]' + g.name + '[/player]' : g.name) + ' (деревень: ' + g.list.length + ', атак: ' + g.count + ')\n[table]\n[**]Деревня[||]Кто атакует[||]Тип атаки[||]вид[||]откуда[||]время отправки[||]время прихода[/**]\n' +
        g.list.map(v => v.rows.map((r, i) => '[*]' + (i ? '' : '[coord]' + v.to + '[/coord]') + '[|][player]' + r.nick + '[/player][|]' + r.type + '[|]' + (r.unit ? '[unit]' + r.unit + '[/unit]' : '') + '[|][coord]' + r.from + '[/coord][|][b]' + stamp(r.send) + '[/b][|]' + stamp(r.arrive)).join('\n')).join('\n') + '\n[/table]';
    function joint(list) {
        if (!list.length) return '<div style="padding:6px">пусто</div>';
        const state = load(), seen = state.seen || {}, problems = state.problems || {};
        const mark = r => seen[r.key] ? esc(okNote(seen[r.key])) : problems[r.key] ? esc(problems[r.key].text) : '';
        const head = ['Деревня', 'Кто атакует', 'Тип атаки', 'откуда', 'время отправки', 'время прихода', 'ссылка', 'статус'];
        return list.map(g => '<div style="background:#804000;color:#fff;padding:4px 6px;margin-top:6px"><b>Игрок: ' + esc(g.name) + '</b> — деревень: ' + g.list.length + ', атак: ' + g.count +
            ' <button data-a="copyt" data-to="' + esc(g.name) + '">Копировать</button></div>' +
            '<table class="mon_t" style="table-layout:fixed"><tr>' + head.map(h => '<th style="position:static">' + h + '</th>').join('') + '</tr>' +
            g.list.map(v => v.rows.map((r, i) => '<tr>' + (i ? '' : '<td rowspan="' + v.rows.length + '">' + village(v.to) + '<br>атак: ' + v.rows.length + '</td>') + '<td>' +
                ['<b>' + esc(r.nick) + '</b>', icon(r.unit) + ' ' + esc(r.type), village(r.from), '<b>' + when(r.send) + '</b>', when(r.arrive),
                    links(r), mark(r)].join('</td><td>') + '</td></tr>').join('')).join('') +
            '</table>').join('');
    }
    // Ссылка на площадь деревни-источника с t=ID хозяина: открывается у того, кто за ним присматривает.
    function sitterUrl(r) {
        const v = villageIds && villageIds[r.from], [x, y] = r.to.split('|');
        return v && v.owner !== '0' ? location.origin + '/game.php?village=' + v.id + '&screen=place&x=' + x + '&y=' + y + '&t=' + v.owner : '';
    }
    // Добавляет колонку «присмотр» в готовый план, не меняя самих атак.
    function withSitterLinks(text) {
        const rows = new Map(parsePlan($('plan').value).map(r => [r.key, r]));
        return text.split('\n').map(line => {
            if (line.includes(']Присмотр[/url]')) return line;
            if (line.includes('[/**]')) return line.includes('присмотр') ? line : line.replace('[/**]', '[||]присмотр[/**]');
            const r = parsePlan(line)[0];
            const url = r && rows.has(r.key) && sitterUrl(r);
            if (!url) return line;
            const cell = '[|][url=' + url + ']Присмотр[/url]';
            return line.includes('[/*]') ? line.replace('[/*]', cell + '[/*]') : line.replace(/\r?$/, cell);
        }).join('\n');
    }
    function copy(text, message) {
        const done = () => { $('status').textContent = message; };
        const manual = () => prompt('Скопируйте (Ctrl+C):', text);
        navigator.clipboard ? navigator.clipboard.writeText(text).then(done, manual) : manual();
    }

    // Окно переписывается только при изменениях, чтобы не сбивать прокрутку.
    const drawn = {};
    const put = (id, html) => { if (drawn[id] !== html) { drawn[id] = html; $(id).innerHTML = html; } };
    let rest = '';
    function render() {
        const v = view($('plan').value);
        rest = v.left;
        put('left', table(v.rest.map(r => ({ r })), false));
        put('sent', table(v.sent, true));
        put('miss', table(v.missed, true));
        const list = groups();
        put('join', joint(list));
        $('njoin').textContent = list.length;
        $('nplan').textContent = v.total;
        $('nleft').textContent = v.rest.length;
        $('nsent').textContent = v.sent.length + ', не по времени: ' + v.sent.filter(i => i.off).length + ', замен: ' + v.sent.filter(i => i.newTo).length;
        $('nmiss').textContent = v.missed.length;
        const label = '📡 Монитор атак' + (v.due ? ' (пора проверить: ' + v.due + ')' : '');
        if (open.textContent !== label) open.textContent = label;
    }
    // Названия деревень: один раз из открытых данных мира, при открытии окна.
    open.addEventListener('click', () => { getVillageIds().then(render).catch(e => { $('status').textContent = 'Ошибка: ' + e.message; }); });
    $('plan').addEventListener('input', () => { save({ ...load(), plan: $('plan').value }); render(); });
    $('only').addEventListener('change', render);
    $('tol').addEventListener('input', render);
    render();
    setInterval(render, 1000);

    // Положение и размеры запоминаются отдельно от данных проверки.
    const LAYOUT = 'tw_monitor_layout';
    const areas = ['plan', 'left', 'sent', 'miss', 'join'];
    const defaults = panel.style.cssText;
    const heights = {};
    areas.forEach(id => { heights[id] = $(id).style.height; });
    // Окно не должно уезжать так, чтобы заголовок стал недоступен.
    function place(x, y) {
        panel.style.left = Math.max(0, Math.min(x, window.innerWidth - 120)) + 'px';
        panel.style.top = Math.max(0, Math.min(y, window.innerHeight - 40)) + 'px';
    }
    function saveLayout() {
        if (panel.style.display === 'none') return;
        const layout = { x: panel.offsetLeft, y: panel.offsetTop, w: panel.offsetWidth, h: panel.offsetHeight, areas: {} };
        areas.forEach(id => { layout.areas[id] = $(id).offsetHeight; });
        try { localStorage.setItem(LAYOUT, JSON.stringify(layout)); } catch (e) {}
    }
    try {
        const l = JSON.parse(localStorage.getItem(LAYOUT));
        if (l) {
            panel.style.width = l.w + 'px';
            panel.style.height = l.h + 'px';
            place(l.x, l.y);
            areas.forEach(id => { if (l.areas[id]) $(id).style.height = l.areas[id] + 'px'; });
        }
    } catch (e) {}

    const head = $('head');
    let drag = null;
    head.addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        drag = { x: e.clientX - panel.offsetLeft, y: e.clientY - panel.offsetTop };
        head.setPointerCapture(e.pointerId);
    });
    head.addEventListener('pointermove', e => { if (drag) place(e.clientX - drag.x, e.clientY - drag.y); });
    head.addEventListener('pointerup', () => { drag = null; });
    document.addEventListener('pointerup', saveLayout);

    let busy = false;
    panel.addEventListener('click', async e => {
        const action = e.target.dataset.a;
        if (action === 'close') panel.style.display = 'none';
        if (action === 'layout') {
            panel.style.cssText = defaults;
            panel.style.display = 'block';
            areas.forEach(id => { $(id).style.height = heights[id]; });
            try { localStorage.removeItem(LAYOUT); } catch (err) {}
        }
        if (action === 'reset' && confirm('Забыть подтверждённые атаки?')) { save({ plan: $('plan').value }); render(); }
        if (action === 'copy') copy(rest, 'Остаток плана скопирован');
        if (action === 'copysit') {
            try { await getVillageIds(); copy(withSitterLinks(rest), 'План со ссылками присмотра скопирован'); }
            catch (err) { $('status').textContent = 'Ошибка: ' + err.message; }
        }
        if (action === 'report') report ? copy(report, 'Отчёт скопирован') : ($('status').textContent = 'Сначала нажмите «Проверить»');
        if (action === 'copyall') copy(groups().map(groupBB).join('\n\n'), 'Все игроки скопированы');
        if (action === 'copyt') {
            const group = groups().find(g => g.name === e.target.dataset.to);
            if (group) copy(groupBB(group), 'Скопированы цели игрока ' + group.name);
        }
        if (action !== 'check' || busy) return;
        busy = true;
        e.target.disabled = true;
        try {
            save({ ...load(), plan: $('plan').value });
            const r = await check($('plan').value, (parseFloat($('tol').value) || 30) * 1000, t => { $('status').textContent = t; });
            render();
            $('status').textContent = (r.stopped ? 'ПРЕРВАНО: ' + r.stopped + '. ' : 'Проверено ') + fmt(serverNow()) + ': деревень ' + r.checked + ', строк ' + r.total + ', ещё рано ' + r.wait + ', приказов прочитано ' + r.visible + ' (отчёт — кнопкой «Отчёт для проверки»)' + (r.unreadable ? ', не разобрано ' + r.unreadable : '');
        } catch (err) {
            $('status').textContent = 'Ошибка: ' + err.message;
        }
        busy = false;
        e.target.disabled = false;
    });
})();
