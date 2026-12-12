// ==UserScript==
// @name         TW Custom Tactical Hub (30 Links, 2 Columns)
// @namespace    https://www.innogames.com/
// @version      2.7
// @match        https://*.tribalwars.net/game.php*
// @match        https://*.voynamisli.ru/game.php*
// @match        https://*.plemiona.pl/game.php*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    let existing = document.getElementById('tw-custom-hub-panel');
    if (existing) {
        existing.remove();
        return;
    }

    let defaultLinks = {};
    for (let i = 1; i <= 30; i++) {
        if (i === 1) defaultLinks['script1'] = "https://raw.githack.com/jura75/Mega-Skanner-Plan-Builder/main/Mega-Skanner-Plan-Builder.js";
        else if (i === 2) defaultLinks['script2'] = "https://raw.githack.com/jura75/Skaner-KAZUAL-20-1/main/Skaner-KAZUAL-20-1.js";
        else if (i === 3) defaultLinks['script3'] = "https://raw.githubusercontent.com/jura75/tw-snipe-planner/main/tw-snipe-planner.js";
        else if (i === 4) defaultLinks['script4'] = "https://raw.githubusercontent.com/jura75/tw-custom-hub-panel/main/tw-custom-hub-panel.js";
        else if (i === 5) defaultLinks['script5'] = "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/AvtoMassPisem.js";
        else if (i === 6) defaultLinks['script6'] = "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Massfeyk.js";
        else if (i === 10) defaultLinks['script10'] = "https://raw.githubusercontent.com/jura75/Sbornik_Skriptov/refs/heads/main/Feyk-Parovoz.js";
        else defaultLinks['script' + i] = "";
    }

    let scriptLinks = JSON.parse(localStorage.getItem('twHubLinks30') || JSON.stringify(defaultLinks));

    function runEmbeddedSrezOtmenoy() {
        if (typeof game_data === 'undefined' || game_data.screen !== 'place') {
            alert("Ошибка: Скрипт нужно запускать на площади!");
            return;
        }

        const STORAGE_LAUNCH_MS = "tw_sniper_launch_ms";
        const STORAGE_SEND_TARGET_DT = "tw_sniper_send_target_dt";
        const STORAGE_ENEMY_ARRIVAL_DT = "tw_sniper_enemy_arrival_dt";
        const STORAGE_HOUR_OFFSET = "tw_sniper_hour_offset";
        const STORAGE_STAGE1_ARMED = "tw_sniper_stage1_armed";

        function pad2(n) {
            return String(n).padStart(2, "0");
        }

        function pad3(n) {
            return String(n).padStart(3, "0");
        }

        function getDomServerBaseMs() {
            let baseMs = null;
            if (typeof Timing !== "undefined" && typeof Timing.getCurrentServerTime === "function") {
                const tVal = Number(Timing.getCurrentServerTime());
                if (!isNaN(tVal) && tVal > 0) baseMs = tVal;
            }

            const timeEl = document.getElementById("serverTime");
            const dateEl = document.getElementById("serverDate");
            if (timeEl && timeEl.textContent) {
                const tm = timeEl.textContent.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})(?:[.:](\d{1,3}))?$/);
                if (tm) {
                    const hh = parseInt(tm[1], 10);
                    const mm = parseInt(tm[2], 10);
                    const ss = parseInt(tm[3], 10);
                    const ms = tm[4] ? parseInt(tm[4].padEnd(3, "0").slice(0, 3), 10) : null;

                    let day, month, year;
                    const dm = (dateEl && dateEl.textContent ? dateEl.textContent.trim() : "").match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
                    if (dm) {
                        day = parseInt(dm[1], 10);
                        month = parseInt(dm[2], 10) - 1;
                        year = parseInt(dm[3], 10);
                        if (year < 100) year += 2000;
                    } else {
                        const ref = new Date(baseMs || Date.now());
                        day = ref.getDate();
                        month = ref.getMonth();
                        year = ref.getFullYear();
                    }

                    const curMs = (ms !== null) ? ms : (baseMs ? new Date(baseMs).getMilliseconds() : new Date().getMilliseconds());
                    return new Date(year, month, day, hh, mm, ss, curMs).getTime();
                }
            }

            if (baseMs !== null) return baseMs;
            if (typeof Timing !== "undefined" && typeof Timing.server_time_diff !== "undefined") {
                return Date.now() + Number(Timing.server_time_diff);
            }
            return Date.now();
        }

        let serverAnchorMs = getDomServerBaseMs();
        let realAnchorMs = Date.now();
        let hourOffset = parseInt(localStorage.getItem(STORAGE_HOUR_OFFSET) || "0", 10) || 0;
        let launchTimestamp = parseInt(localStorage.getItem(STORAGE_LAUNCH_MS) || "0", 10) || 0;
        let stage1Armed = localStorage.getItem(STORAGE_STAGE1_ARMED) === "true";
        let stage1Submitted = false;

        let selectedRow = null;
        let autoCancelTriggered = false;

        const urlParams = new URLSearchParams(window.location.search);
        const isConfirmPage = urlParams.get("try") === "confirm";

        function syncServerClockAnchor() {
            serverAnchorMs = getDomServerBaseMs();
            realAnchorMs = Date.now();
        }

        function getServerNowMs() {
            const elapsed = Date.now() - realAnchorMs;
            return serverAnchorMs + elapsed + (hourOffset * 3600000);
        }

        function formatDateTimeMs(ms) {
            const d = new Date(ms);
            return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}.${pad3(d.getMilliseconds())}`;
        }

        function getDefaultSendStr() {
            const base = new Date(getServerNowMs() + 10000);
            return `${pad2(base.getDate())}.${pad2(base.getMonth() + 1)}.${base.getFullYear()} ${pad2(base.getHours())}:${pad2(base.getMinutes())}:${pad2(base.getSeconds())}.500`;
        }

        function getDefaultEnemyStr() {
            const base = new Date(getServerNowMs() + 120000);
            return `${pad2(base.getDate())}.${pad2(base.getMonth() + 1)}.${base.getFullYear()} ${pad2(base.getHours())}:${pad2(base.getMinutes())}:${pad2(base.getSeconds())}.150`;
        }

        function parseDateTimeMs(str) {
            if (!str) return NaN;
            const m = str.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?$/);
            if (!m) return NaN;
            const day = parseInt(m[1], 10);
            const month = parseInt(m[2], 10) - 1;
            const year = parseInt(m[3], 10);
            const hour = parseInt(m[4], 10);
            const minute = parseInt(m[5], 10);
            const second = parseInt(m[6], 10);
            const millis = m[7] ? parseInt(m[7].padEnd(3, "0").slice(0, 3), 10) : 0;
            return new Date(year, month, day, hour, minute, second, millis).getTime();
        }

        function findConfirmSubmitButton() {
            return document.getElementById("troop_confirm_submit") ||
                document.getElementById("troop_confirm_go") ||
                document.querySelector(".btn-attack") ||
                document.querySelector(".btn-support") ||
                document.querySelector("button[type='submit']") ||
                document.querySelector("input[type='submit']");
        }

        function executeConfirmSubmit() {
            if (stage1Submitted) return;
            stage1Submitted = true;
            stage1Armed = false;
            localStorage.setItem(STORAGE_STAGE1_ARMED, "false");

            syncServerClockAnchor();
            const exactSendMs = getServerNowMs();
            launchTimestamp = exactSendMs;
            localStorage.setItem(STORAGE_LAUNCH_MS, String(exactSendMs));

            const btn = findConfirmSubmitButton();
            const form = document.getElementById("command-data-form") || (btn ? btn.closest("form") : null) || document.querySelector("form");

            if (btn) {
                try { btn.removeAttribute("disabled"); } catch (e) {}
                try { btn.click(); } catch (e) {}
            }
            if (form) {
                setTimeout(function() {
                    try {
                        if (typeof form.requestSubmit === "function") form.requestSubmit();
                        else form.submit();
                    } catch (e) {}
                }, 40);
            }
        }

        function getCancelLinkForRow(row) {
            if (!row) return null;
            const link = row.querySelector("a[href*='action=cancel'], .command-cancel a");
            if (link) return link;
            const nextRow = row.nextElementSibling;
            if (nextRow) {
                return nextRow.querySelector("a[href*='action=cancel'], .command-cancel a");
            }
            return null;
        }

        function clearRowHighlight(row) {
            if (!row) return;
            row.style.backgroundColor = "";
            row.style.boxShadow = "";
            Array.from(row.children).forEach(td => {
                td.style.backgroundColor = "";
            });
        }

        function highlightRowYellow(row) {
            if (!row) return;
            row.style.backgroundColor = "#fff3a8";
            row.style.boxShadow = "inset 0 0 0 2px #e0a800";
            Array.from(row.children).forEach(td => {
                td.style.backgroundColor = "#fff3a8";
            });
        }

        function triggerCancelClick(row) {
            if (autoCancelTriggered) return;
            const link = getCancelLinkForRow(row) || document.querySelector("a[href*='action=cancel']");
            if (!link) return;
            autoCancelTriggered = true;
            link.style.outline = "3px solid #28a745";
            link.style.backgroundColor = "#28a745";
            link.style.color = "#fff";
            link.click();
        }

        function bindCommandRows() {
            const cancelLinks = Array.from(document.querySelectorAll("a[href*='action=cancel']"));
            const rowsSet = new Set();

            cancelLinks.forEach(link => {
                const tr = link.closest("tr");
                if (tr) rowsSet.add(tr);
            });

            document.querySelectorAll("tr.command-row, table.vis tr").forEach(tr => {
                const hasTime = /\b\d{1,3}:\d{2}:\d{2}\b/.test(tr.textContent || "");
                const hasCancel = !!tr.querySelector("a[href*='action=cancel']") || !!(tr.nextElementSibling && tr.nextElementSibling.querySelector("a[href*='action=cancel']"));
                if (hasTime && hasCancel) rowsSet.add(tr);
            });

            rowsSet.forEach(row => {
                if (row.dataset.twSniperBound === "1") return;
                row.dataset.twSniperBound = "1";

                const cells = Array.from(row.children);
                const targets = cells.filter(td => !td.querySelector("a[href*='action=cancel']"));

                targets.forEach(cell => {
                    cell.style.cursor = "pointer";
                    cell.title = "Нажмите, чтобы выбрать этот приказ для отмены";
                    cell.addEventListener("click", function(e) {
                        if (e.target.closest("a[href*='action=cancel']")) return;

                        if (selectedRow && selectedRow !== row) {
                            clearRowHighlight(selectedRow);
                        }
                        selectedRow = row;
                        highlightRowYellow(selectedRow);
                        autoCancelTriggered = false;

                        const link = getCancelLinkForRow(selectedRow);
                        if (link) {
                            link.style.outline = "3px solid red";
                            link.style.padding = "2px";
                        }
                    });
                });
            });
        }

        const savedSendDt = localStorage.getItem(STORAGE_SEND_TARGET_DT) || getDefaultSendStr();
        const savedEnemyDt = localStorage.getItem(STORAGE_ENEMY_ARRIVAL_DT) || getDefaultEnemyStr();

        const oldPanel = document.getElementById("tw-two-stage-sniper");
        if (oldPanel) oldPanel.remove();

        const p = document.createElement("div");
        p.id = "tw-two-stage-sniper";
        p.style.cssText = "position:fixed;top:85px;left:25px;z-index:999999;background:#f4ebd0;padding:12px;border:3px solid #804000;border-radius:8px;font-family:Arial,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,0.4);color:#333;width:355px;";

        p.innerHTML = `
            <h4 style="margin:0 0 8px 0;color:#804000;text-align:center;font-size:14px;font-weight:bold;">
                Срез отменой (2 этапа) — ${isConfirmPage ? "ЭТАП 1: Отправка" : "ЭТАП 2: Площадь / Отмена"}
            </h4>

            <div style="font-size:10px;font-weight:bold;color:#653200;margin-bottom:2px;">
                1. Текущие дата и время сервера:
            </div>
            <div id="tw-st-clock" style="font-size:13px;font-weight:bold;text-align:center;margin-bottom:6px;background:#fff;padding:5px;border:1px solid #dfcca6;border-radius:4px;font-family:monospace;">
                00.00.0000 00:00:00.000
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:8px;background:#e8d5b0;padding:4px 6px;border-radius:4px;border:1px solid #c7b28f;">
                <span style="font-size:10px;font-weight:bold;color:#653200;">Коррекция часа сервера:</span>
                <div style="display:flex;align-items:center;gap:3px;">
                    <button id="tw-st-hr-minus" type="button" style="background:#804000;color:#fff;border:none;width:24px;height:20px;font-weight:bold;border-radius:3px;cursor:pointer;">-1ч</button>
                    <input type="number" id="tw-st-hr-input" value="${hourOffset}" min="-23" max="23" step="1" style="width:42px;font-size:11px;font-weight:bold;text-align:center;padding:1px;border:1px solid #804000;border-radius:3px;background:#fff;">
                    <button id="tw-st-hr-plus" type="button" style="background:#804000;color:#fff;border:none;width:24px;height:20px;font-weight:bold;border-radius:3px;cursor:pointer;">+1ч</button>
                    <button id="tw-st-hr-sync" type="button" style="background:#28a745;color:#fff;border:none;padding:2px 5px;font-size:10px;font-weight:bold;border-radius:3px;cursor:pointer;">Сброс ч</button>
                </div>
            </div>

            <div style="margin-bottom:7px;">
                <label for="tw-st-send" style="font-size:10px;font-weight:bold;display:block;color:#653200;">
                    2. Время отправки нашей атаки (ДД.ММ.ГГГГ ЧЧ:ММ:СС.мс):
                </label>
                <input type="text" id="tw-st-send" value="${savedSendDt}" style="width:100%;font-size:12px;padding:4px;margin-top:2px;box-sizing:border-box;text-align:center;font-family:monospace;font-weight:bold;color:#004085;background:#fff;border:1px solid #dfcca6;border-radius:4px;">
            </div>

            <div style="margin-bottom:7px;">
                <label for="tw-st-enemy" style="font-size:10px;font-weight:bold;display:block;color:#653200;">
                    3. Время прихода атаки врага в нашу деревню (ДД.ММ.ГГГГ ЧЧ:ММ:СС.мс):
                </label>
                <input type="text" id="tw-st-enemy" value="${savedEnemyDt}" style="width:100%;font-size:12px;padding:4px;margin-top:2px;box-sizing:border-box;text-align:center;font-family:monospace;font-weight:bold;color:#dc3545;background:#fff;border:1px solid #dfcca6;border-radius:4px;">
            </div>

            <div style="margin-bottom:8px;font-size:11px;background:#fff;padding:6px;border:1px solid #dfcca6;text-align:center;border-radius:4px;">
                <div style="font-size:10px;font-weight:bold;color:#653200;margin-bottom:2px;">
                    4. Расчётное время отмены приказа:
                </div>
                <b id="tw-st-cancel-time" style="font-size:12px;font-family:monospace;color:#28a745;">---</b>
                <div id="tw-st-launch-info" style="font-size:10px;color:#555;margin-top:3px;font-family:monospace;"></div>
            </div>

            <div style="font-size:10px;font-weight:bold;color:#653200;margin-bottom:2px;text-align:center;" id="tw-st-timer-label">
                ${isConfirmPage ? "5. Отсчёт до автоотправки атаки:" : "5. Отсчёт до автоотмены приказа (крестик):"}
            </div>
            <div id="tw-st-countdown" style="font-size:20px;font-weight:bold;text-align:center;color:#004085;font-family:monospace;background:#e2e3e5;padding:6px;border-radius:4px;">
                ---
            </div>

            ${isConfirmPage ? `
                <button id="tw-st-start-btn" type="button" style="width:100%;margin-top:7px;padding:6px;font-size:12px;font-weight:bold;background:${stage1Armed ? "#b22222" : "#28a745"};color:#fff;border:none;border-radius:4px;cursor:pointer;">
                    ${stage1Armed ? "СТОП (ожидание отправки)" : "СТАРТ (отправить атаку по времени из окна 2)"}
                </button>
            ` : `
                <div id="tw-st-row-hint" style="margin-top:6px;font-size:10px;text-align:center;color:#653200;font-weight:bold;">
                    Кликните по нужному приказу внизу — он станет жёлтым
                </div>
            `}

            <button id="tw-st-clear" type="button" style="width:100%;margin-top:6px;padding:4px;font-size:11px;font-weight:bold;background:#6c757d;color:#fff;border:none;border-radius:3px;cursor:pointer;">
                Сбросить данные
            </button>
        `;

        document.body.appendChild(p);

        const clockEl = document.getElementById("tw-st-clock");
        const sendInput = document.getElementById("tw-st-send");
        const enemyInput = document.getElementById("tw-st-enemy");
        const cancelTimeEl = document.getElementById("tw-st-cancel-time");
        const launchInfoEl = document.getElementById("tw-st-launch-info");
        const countdownEl = document.getElementById("tw-st-countdown");
        const hrInput = document.getElementById("tw-st-hr-input");

        function setHourOffset(val) {
            const parsed = parseInt(val, 10);
            hourOffset = isNaN(parsed) ? 0 : Math.max(-23, Math.min(23, parsed));
            hrInput.value = String(hourOffset);
            localStorage.setItem(STORAGE_HOUR_OFFSET, String(hourOffset));
        }

        document.getElementById("tw-st-hr-minus").onclick = function() { setHourOffset(hourOffset - 1); };
        document.getElementById("tw-st-hr-plus").onclick = function() { setHourOffset(hourOffset + 1); };
        document.getElementById("tw-st-hr-sync").onclick = function() { syncServerClockAnchor(); setHourOffset(0); };
        hrInput.onchange = function() { setHourOffset(hrInput.value); };

        sendInput.addEventListener("input", function() {
            localStorage.setItem(STORAGE_SEND_TARGET_DT, sendInput.value.trim());
        });
        enemyInput.addEventListener("input", function() {
            autoCancelTriggered = false;
            localStorage.setItem(STORAGE_ENEMY_ARRIVAL_DT, enemyInput.value.trim());
        });

        const startBtn = document.getElementById("tw-st-start-btn");
        if (startBtn) {
            startBtn.onclick = function() {
                const sendMs = parseDateTimeMs(sendInput.value);
                const enemyMs = parseDateTimeMs(enemyInput.value);
                if (isNaN(sendMs)) {
                    alert("Неверный формат времени отправки (окно 2)! Используйте ДД.ММ.ГГГГ ЧЧ:ММ:СС.мс");
                    return;
                }
                if (isNaN(enemyMs)) {
                    alert("Неверный формат времени прихода атаки врага (окно 3)! Используйте ДД.ММ.ГГГГ ЧЧ:ММ:СС.мс");
                    return;
                }
                localStorage.setItem(STORAGE_SEND_TARGET_DT, sendInput.value.trim());
                localStorage.setItem(STORAGE_ENEMY_ARRIVAL_DT, enemyInput.value.trim());

                stage1Armed = !stage1Armed;
                localStorage.setItem(STORAGE_STAGE1_ARMED, String(stage1Armed));
                startBtn.innerText = stage1Armed ? "СТОП (ожидание отправки)" : "СТАРТ (отправить атаку по времени из окна 2)";
                startBtn.style.background = stage1Armed ? "#b22222" : "#28a745";
            };
        }

        document.getElementById("tw-st-clear").onclick = function() {
            localStorage.removeItem(STORAGE_LAUNCH_MS);
            localStorage.removeItem(STORAGE_SEND_TARGET_DT);
            localStorage.removeItem(STORAGE_ENEMY_ARRIVAL_DT);
            localStorage.setItem(STORAGE_STAGE1_ARMED, "false");
            launchTimestamp = 0;
            stage1Armed = false;
            autoCancelTriggered = false;
            if (selectedRow) {
                clearRowHighlight(selectedRow);
                selectedRow = null;
            }
            syncServerClockAnchor();
            sendInput.value = getDefaultSendStr();
            enemyInput.value = getDefaultEnemyStr();
            if (startBtn) {
                startBtn.innerText = "СТАРТ (отправить атаку по времени из окна 2)";
                startBtn.style.background = "#28a745";
            }
            cancelTimeEl.innerText = "---";
            launchInfoEl.innerText = "";
            countdownEl.innerText = "---";
            countdownEl.style.color = "#004085";
            countdownEl.style.background = "#e2e3e5";
        };

        if (!isConfirmPage) {
            bindCommandRows();
        }

        setInterval(function() {
            syncServerClockAnchor();
            if (!isConfirmPage) bindCommandRows();
        }, 1000);

        function update() {
            if (!document.getElementById("tw-two-stage-sniper")) return;

            const nowMs = getServerNowMs();
            clockEl.innerText = formatDateTimeMs(nowMs);

            const parsedSendMs = parseDateTimeMs(sendInput.value);
            const parsedEnemyMs = parseDateTimeMs(enemyInput.value);

            const refLaunchMs = isConfirmPage
                ? parsedSendMs
                : (launchTimestamp > 0 ? launchTimestamp : parsedSendMs);

            if (!isNaN(refLaunchMs) && !isNaN(parsedEnemyMs) && parsedEnemyMs > refLaunchMs) {
                const targetCancelMs = Math.round(refLaunchMs + ((parsedEnemyMs - refLaunchMs) / 2));
                cancelTimeEl.innerText = formatDateTimeMs(targetCancelMs);
                cancelTimeEl.style.color = "#1e7e34";
                launchInfoEl.innerText = `Выход приказа: ${formatDateTimeMs(refLaunchMs)}`;
            } else {
                cancelTimeEl.innerText = "---";
                cancelTimeEl.style.color = "#653200";
                launchInfoEl.innerText = launchTimestamp > 0 ? `Зафиксирован выход: ${formatDateTimeMs(launchTimestamp)}` : "";
            }

            if (isConfirmPage) {
                if (stage1Armed && !isNaN(parsedSendMs)) {
                    const diffSend = parsedSendMs - nowMs;
                    if (diffSend > 0) {
                        countdownEl.innerText = `${(diffSend / 1000).toFixed(3)} сек`;
                        countdownEl.style.color = "#004085";
                        countdownEl.style.background = "#e2e3e5";
                    } else {
                        countdownEl.innerText = "ОТПРАВКА!";
                        countdownEl.style.color = "#fff";
                        countdownEl.style.background = "#28a745";
                        executeConfirmSubmit();
                    }
                } else {
                    countdownEl.innerText = "---";
                    countdownEl.style.color = "#004085";
                    countdownEl.style.background = "#e2e3e5";
                }
            } else {
                if (selectedRow && !isNaN(refLaunchMs) && !isNaN(parsedEnemyMs) && parsedEnemyMs > refLaunchMs) {
                    const targetCancelMs = Math.round(refLaunchMs + ((parsedEnemyMs - refLaunchMs) / 2));
                    const diffCancel = targetCancelMs - nowMs;

                    if (diffCancel > 0) {
                        countdownEl.innerText = `${(diffCancel / 1000).toFixed(3)} сек`;
                        countdownEl.style.color = "#004085";
                        countdownEl.style.background = "#e2e3e5";
                    } else if (diffCancel <= 0 && diffCancel > -2000) {
                        countdownEl.innerText = "ОТМЕНА!";
                        countdownEl.style.color = "#fff";
                        countdownEl.style.background = "#28a745";
                        triggerCancelClick(selectedRow);
                    } else {
                        countdownEl.innerText = "ВРЕМЯ ВЫШЛО";
                        countdownEl.style.color = "#721c24";
                        countdownEl.style.background = "#f8d7da";
                    }
                } else {
                    countdownEl.innerText = selectedRow ? "Проверьте даты/время" : "Ждёт выбор строки";
                    countdownEl.style.color = "#004085";
                    countdownEl.style.background = "#e2e3e5";
                }
            }

            window.requestAnimationFrame(update);
        }

        update();
    }

    function runEmbeddedDsCoordinates() {
        var win = window;

        win.ScriptAPI = win.ScriptAPI || {};
        win.ScriptAPI.lib = win.ScriptAPI.lib || {
            launchOnScreen: function (screen, onError, noConflict) {
                if (typeof game_data === 'undefined' || game_data.screen != screen) {
                    if (onError == null) return false;
                    if (onError.substring(0, 1) == "/") window.location.href = onError;
                    else if (typeof UI !== 'undefined' && typeof UI.ErrorMessage === 'function') UI.ErrorMessage(onError, 5000);
                    else alert(onError);
                    return false;
                }
                if (win.ScriptAPI.preventLaunch === true) {
                    if (typeof UI !== 'undefined' && typeof UI.ErrorMessage === 'function') UI.ErrorMessage('Скрипт уже запущен', 5000);
                    else alert('Скрипт уже запущен');
                    return false;
                }
                win.DSSelectVillages.enableScript();
                win.ScriptAPI.preventLaunch = (noConflict !== false) ? true : false;
                return true;
            }
        };

        win.DSSelectVillages = {
            currentLang: 'ru',

            showWithCoords: true,

            showWithCounter: true,

            showWithNewLine: true,

            breakAfter: -1,

            enabled: false,

            villages: [],

            villagesId: [],

            lang: {
                ru: {
                    UI: {
                        selectedVillages: "Выбранные деревни:",
                        enableShowWithCoords: "Показать с BB-кодами",
                        enableShowWithCounter: "Показать со счётчиком",
                        enableShowWithNewLine: "С новой строки"
                    }
                },
                de: {
                    UI: {
                        selectedVillages: "Ausgewählte Dörfer:",
                        enableShowWithCoords: "Mit BBCodes anzeigen",
                        enableShowWithCounter: "Mit Zähler anzeigen",
                        enableShowWithNewLine: "Neue Zeile"
                    }
                },
                fr: {
                    UI: {
                        selectedVillages: "Selectionner des Villages",
                        enableShowWithCoords: "BBcodes",
                        enableShowWithCounter: "Liste",
                        enableShowWithNewLine: "Nouvelle ligne"
                    }
                }
            },

            enableScript: function () {
                this.enabled = true;
                this.showWithCoords = win.showWithCoords !== undefined ? win.showWithCoords : this.showWithCoords;
                this.showWithCounter = win.showWithCounter !== undefined ? win.showWithCounter : this.showWithCounter;
                this.breakAfter = win.breakAfter !== undefined ? win.breakAfter : this.breakAfter;
                win.TWMap.mapHandler.integratedSpawnSector = win.TWMap.mapHandler.spawnSector;
                win.TWMap.mapHandler.spawnSector = this.spawnSector;

                this.oldClickFunction = win.TWMap.mapHandler.onClick;
                win.TWMap.mapHandler.onClick = this.clickFunction;
                win.TWMap.reload();

                this.showUi();
            },

            spawnSector: function (data, sector) {
                win.TWMap.mapHandler.integratedSpawnSector(data, sector);
                for (var i = 0; i < win.DSSelectVillages.villagesId.length; i++) {
                    var villageId = win.DSSelectVillages.villagesId[i];
                    if (villageId === null) {
                        continue;
                    }
                    var v = $('#map_village_' + villageId);
                    $('<div class="DSSelectVillagesOverlay" id="DSSelectVillages_overlay_' + villageId + '" style="width:52px; height:37px; position: absolute; z-index: 50; left:' + $(v).css('left') + '; top: ' + $(v).css('top') + ';"></div>').appendTo(v.parent());
                    $('#DSSelectVillages_overlay_' + villageId).css('outline', 'rgba(51, 255, 0, 0.7) solid 2px').css('background-color', 'rgba(155, 252, 10, 0.14)');
                }
            },

            markVillageAsSelected: function (id) {
                $('#DSSelectVillages_overlay_' + id).css('outline', 'rgba(51, 255, 0, 0.7) solid 2px').css('background-color', 'rgba(155, 252, 10, 0.14)');
            },

            demarkVillageAsSelected: function (id) {
                $('#DSSelectVillages_overlay_' + id).css('outline', '').css('background-color', '');
            },

            disableScript: function () {
                this.enabled = false;
                this.villages = [];
                this.villagesId = [];
                win.TWMap.mapHandler.onClick = this.oldClickFunction;
                win.TWMap.mapHandler.spawnSector = win.TWMap.mapHandler.integratedSpawnSector;
                win.TWMap.reload();
                $('#bb_main_div').remove();
            },

            showUi: function () {
                var uiLang = this.lang[this.currentLang] ? this.lang[this.currentLang].UI : this.lang.ru.UI;

                $('#map_config').prepend(
                    '<table id="bb_main_div" class="vis" style="border-spacing:0px;border-collapse:collapse;margin-top:15px;" width="100%"><tbody>'
                    + '<tr><th colspan="3">' + uiLang.selectedVillages + '</th></tr>'
                    + '<tr>'
                    + '   <td><input type="checkbox" id="bbcode"></td>'
                    + '   <td><label for="bbcode">' + uiLang.enableShowWithCoords + '</label></td>'
                    + '</tr>'
                    + '<tr>'
                    + '   <td><input type="checkbox" id="zaehlen"></td>'
                    + '   <td><label for="zaehlen">' + uiLang.enableShowWithCounter + '</label></td>'
                    + '</tr>'
                    + '<tr>'
                    + '   <td><input type="checkbox" id="new-line"></td>'
                    + '   <td><label for="new-line">' + uiLang.enableShowWithNewLine + '</label></td>'
                    + '</tr>'
                    + '<tr><td></td>'
                    + '   <td><textarea id="output" rows="5" style="width:95%;" readonly></textarea></td>'
                    + '</tr>'
                    + '</tbody></table>'
                );

                var chkbxBBcode = $('#bbcode');
                var chkbxcounter = $('#zaehlen');
                var chkbxShowWithNewLine = $('#new-line');

                chkbxBBcode.prop('checked', this.showWithCoords);
                chkbxcounter.prop('checked', this.showWithCounter);
                chkbxShowWithNewLine.prop('checked', this.showWithNewLine);

                chkbxBBcode.change(function () {
                    win.DSSelectVillages.showWithCoords = this.checked;
                    win.DSSelectVillages.outputCoords();
                });
                chkbxcounter.change(function () {
                    win.DSSelectVillages.showWithCounter = this.checked;
                    win.DSSelectVillages.outputCoords();
                });
                chkbxShowWithNewLine.change(function () {
                    win.DSSelectVillages.showWithNewLine = this.checked;
                    win.DSSelectVillages.outputCoords();
                });
            },

            outputCoords: function () {
                var coordsOutput = "";
                for (var i = 0; i < this.villages.length; i++) {
                    if (this.villages[i] === null) {
                        continue;
                    }
                    var realCount = 0;
                    for (var j = 0; j <= i; j++) {
                        if (this.villages[j] != null) {
                            realCount++;
                        }
                    }
                    coordsOutput += (this.showWithCounter ? realCount + ". " : "")
                        + (this.showWithCoords ? "[coord]" : "")
                        + this.villages[i]
                        + (this.showWithCoords ? "[/coord]" : "")
                        + (this.showWithNewLine ? "\n" : " ");
                    if (this.breakAfter != -1 && realCount % this.breakAfter == 0) {
                        coordsOutput += "\n";
                    }
                }
                $('#output').val(coordsOutput);
                $("#output").select();
            },

            handleVillage: function (x, y) {
                var coord = x + "|" + y;
                var index = this.villages.indexOf(coord);
                var village = win.TWMap.villages[(x) * 1000 + y];
                if (!village) {
                    return;
                }
                if (index === -1) {
                    this.villages.push(coord);
                    this.villagesId.push(village.id);
                    this.markVillageAsSelected(village.id);
                    win.TWMap.reload();
                } else {
                    this.villages[index] = null;
                    var indexId = this.villagesId.indexOf(village.id);
                    this.villagesId[indexId] = null;
                    this.demarkVillageAsSelected(village.id);
                }
                this.outputCoords();
            },

            clickFunction: function (x, y, event) {
                win.DSSelectVillages.handleVillage(x, y);
                return false;
            },

            oldClickFunction: null
        };

        win.ScriptAPI.lib.launchOnScreen('map', "Этот скрипт нужно запускать с карты");
    }

    function runEmbeddedCoordExtractor() {
        var scriptName = "Извлекатель координат";
        var scriptTag = "fmCoord";
        var forumLink = "https://forum.tribalwars.net/index.php?threads/coordinates-extractor.286949/";
        var storageKey = "twCoordExtractorBaseGroups_v1";

        function escapeHtml(str) {
            return String(str || "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }

        function loadGroups() {
            try {
                const raw = localStorage.getItem(storageKey);
                const parsed = raw ? JSON.parse(raw) : [];
                return Array.isArray(parsed) ? parsed : [];
            } catch (e) {
                return [];
            }
        }

        function saveGroups(groups) {
            try {
                localStorage.setItem(storageKey, JSON.stringify(groups));
            } catch (e) {}
        }

        function notifyError(msg) {
            if (typeof UI !== 'undefined' && typeof UI.ErrorMessage === 'function') {
                UI.ErrorMessage(msg, 4000);
            } else {
                alert(msg);
            }
        }

        function focusSelect() {
            this.focus();
            this.select();
        }

        function getSeparator() {
            const rawSep = $(`#${scriptTag}_separator`).val();
            return rawSep === undefined ? " " : rawSep.replace(/\\n/g, "\n").replace(/\\t/g, "\t");
        }

        function pageExtract() {
            const sep = getSeparator();
            const pageText = $("body").text() || "";
            const coords = pageText.match(/\d+\|\d+/g);
            if (!coords || coords.length === 0) {
                $(`#${scriptTag}_coordsText`).val("");
                return;
            }
            if (coords.length > 1) {
                coords.shift();
            }
            $(`#${scriptTag}_coordsText`).val(coords.join(sep));
        }

        function textExtract() {
            const text = $(`#${scriptTag}_coordsText`).val() || "";
            const sep = getSeparator();
            $(`#${scriptTag}_coordsText`).val((text.match(/\d+\|\d+/g) || []).join(sep));
        }

        function renderBaseGroups() {
            const container = $(`#${scriptTag}_baseList`);
            if (!container.length) return;

            const groups = loadGroups();
            $(`#${scriptTag}_baseCount`).text(groups.length);

            if (!groups.length) {
                container.html('<div class="fm_base_empty">База пуста. Сними координаты со страницы, укажи название группы (например, «1» или ник игрока) и нажми «Сохранить в базу».</div>');
                return;
            }

            let html = "";
            groups.forEach((grp, idx) => {
                const coordMatches = String(grp.coords || "").match(/\d+\|\d+/g) || [];
                html += `
                <div class="fm_base_item" data-idx="${idx}">
                    <div class="fm_base_head">
                        <span class="fm_base_title">📁 ${escapeHtml(grp.name)} (${coordMatches.length})</span>
                        <span class="fm_base_actions">
                            <button type="button" class="btn fm_copy_group" data-idx="${idx}">Копировать</button>
                            <button type="button" class="btn fm_del_group" data-idx="${idx}">✕</button>
                        </span>
                    </div>
                    <textarea rows="2" readonly class="fm_base_area">${escapeHtml(grp.coords)}</textarea>
                </div>`;
            });

            container.html(html);

            container.find(".fm_base_area").off("click").on("click", focusSelect);

            container.find(".fm_copy_group").off("click").on("click", function() {
                const idx = parseInt($(this).attr("data-idx"), 10);
                const list = loadGroups();
                if (!list[idx]) return;
                const area = container.find(`.fm_base_item[data-idx="${idx}"] .fm_base_area`)[0];
                if (area) {
                    area.focus();
                    area.select();
                    try { document.execCommand("copy"); } catch (e) {}
                }
            });

            container.find(".fm_del_group").off("click").on("click", function() {
                const idx = parseInt($(this).attr("data-idx"), 10);
                const list = loadGroups();
                list.splice(idx, 1);
                saveGroups(list);
                renderBaseGroups();
            });
        }

        function saveCurrentToBase() {
            const sep = getSeparator();
            const rawText = $(`#${scriptTag}_coordsText`).val() || "";
            const extracted = rawText.match(/\d+\|\d+/g) || [];

            if (!extracted.length) {
                notifyError("Нет координат для сохранения в базу!");
                return;
            }

            const existingGroups = loadGroups();
            const rawName = ($(`#${scriptTag}_groupName`).val() || "").trim();
            const groupName = rawName || String(existingGroups.length + 1);
            const coordsStr = extracted.join(sep);

            const foundIndex = existingGroups.findIndex(g => String(g.name).toLowerCase() === groupName.toLowerCase());
            if (foundIndex !== -1) {
                existingGroups[foundIndex].coords = coordsStr;
            } else {
                existingGroups.push({
                    name: groupName,
                    coords: coordsStr
                });
            }

            saveGroups(existingGroups);
            $(`#${scriptTag}_groupName`).val(String(existingGroups.length + 1));
            renderBaseGroups();
        }

        function clearAllBase() {
            localStorage.removeItem(storageKey);
            $(`#${scriptTag}_groupName`).val("1");
            renderBaseGroups();
        }

        function closePopup() {
            $(`#${scriptTag}_popup_container`).remove();
        }

        function addAuthor(containerSelector) {
            let authorHTML = `
            <div style="border: 1px solid #804000; padding: 5px; margin-top: 6px;">
                <b>Скрипт:</b> <a href="${forumLink}" target="_blank">${scriptName}</a>
                <br>
                <b>Автор:</b> <a href="https://forum.tribalwars.net/index.php?members/the-quacks.124200/" target="_blank">fmthemaster aka The Quacks</a>
            </div>`;
            $(containerSelector).append(authorHTML);
        }

        function setHTML() {
            const nextDefaultGroup = String(loadGroups().length + 1);
            let html = `
            <div id="${scriptTag}_popup_container" class="fm_popup_container">
                <div class="fm_popup_content" id="${scriptTag}_popup_contentContainer">
                    <a class="popup_box_close tooltip-delayed" id="${scriptTag}_popup_cross" href="javascript:void(0)"></a>
                    <div id="${scriptTag}_popup_content">
                        <h3 class="fm_centered">${scriptName}</h3>
                        <textarea id="${scriptTag}_coordsText" placeholder="Сюда попадут координаты со страницы или вставьте вручную..." rows="3"></textarea>
                        <p>
                            <input class="btn" id="${scriptTag}_extractFromPage" type="button" value="Взять со страницы">
                            <input class="btn" id="${scriptTag}_extractFromText" type="button" value="Очистить в текст">
                        </p>
                        <div class="fm_save_row">
                            <label for="${scriptTag}_groupName">Группа / ник:</label>
                            <input id="${scriptTag}_groupName" value="${escapeHtml(nextDefaultGroup)}" placeholder="1 или ник игрока">
                            <input class="btn" id="${scriptTag}_saveToBase" type="button" value="Сохранить в базу">
                        </div>
                        <p class="fm_sep_row">
                            Разделитель: <input id="${scriptTag}_separator" value=" " style="width:32px">
                        </p>

                        <div class="fm_base_box">
                            <div class="fm_base_header">
                                <span><b>Вкладка «База»</b> (<span id="${scriptTag}_baseCount">0</span>)</span>
                                <button type="button" class="btn fm_clear_base" id="${scriptTag}_clearBase">Очистить базу</button>
                            </div>
                            <div id="${scriptTag}_baseList" class="fm_base_scroll"></div>
                        </div>
                    </div>
                </div>
            </div>
            <style>
                #${scriptTag}_popup_content textarea {
                    width:95%;
                }
                #${scriptTag}_popup_content p {
                    text-align: center;
                    margin: 6px 0;
                }
                #${scriptTag}_popup_content {
                    overflow-y:auto;
                    max-height:72vh;
                    padding: 0 6px 6px 6px;
                }
                .fm_save_row {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 4px;
                    margin: 6px 0;
                    flex-wrap: wrap;
                    font-size: 11px;
                }
                .fm_save_row input[type="text"],
                #${scriptTag}_groupName {
                    width: 95px;
                    padding: 2px 4px;
                }
                .fm_base_box {
                    margin-top: 8px;
                    border: 1px solid #804000;
                    background: rgba(255, 248, 225, 0.9);
                    border-radius: 3px;
                    padding: 5px;
                }
                .fm_base_header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #c7b28f;
                    padding-bottom: 4px;
                    margin-bottom: 5px;
                    font-size: 11px;
                }
                .fm_clear_base {
                    font-size: 10px !important;
                    padding: 1px 6px !important;
                }
                .fm_base_scroll {
                    max-height: 150px;
                    overflow-y: auto;
                    padding-right: 2px;
                }
                .fm_base_empty {
                    font-size: 10px;
                    color: #555;
                    text-align: center;
                    padding: 8px 4px;
                }
                .fm_base_item {
                    border: 1px solid #c7b28f;
                    background: #fff;
                    border-radius: 3px;
                    padding: 4px;
                    margin-bottom: 5px;
                }
                .fm_base_head {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 3px;
                    gap: 4px;
                }
                .fm_base_title {
                    font-size: 11px;
                    font-weight: bold;
                    color: #653200;
                    word-break: break-word;
                }
                .fm_base_actions {
                    display: flex;
                    gap: 3px;
                    flex-shrink: 0;
                }
                .fm_copy_group, .fm_del_group {
                    font-size: 10px !important;
                    padding: 1px 5px !important;
                }
                .fm_base_area {
                    width: 97% !important;
                    font-size: 10px;
                }
                .fm_popup_container {
                    border: 19px solid #804000;
                    -moz-border-image: url("/graphic/popup/border.png") 9 19 19 19 repeat;
                    -webkit-border-image: url("/graphic/popup/border.png") 9 19 19 19 repeat;
                    -o-border-image: url("/graphic/popup/border.png") 19 19 19 19 repeat;
                    border-image: url("/graphic/popup/border.png") 19 19 19 19 repeat;
                    display: block;
                    position: fixed;
                    top: 8%;
                    left: 65%;
                    z-index: 14000;
                }
                .fm_popup_content {
                    min-width: 320px;
                    min-height: 120px;
                    height:100%;
                    background-image: url('/graphic/popup/content_background.png');
                }
                .fm_centered {
                    text-align: center;
                    margin: 6px 0;
                }
                @media only screen and (max-width: 1000px) {
                    .fm_popup_container {
                        top: 8%;
                        left: 5%;
                    }
                }
                @media only screen and (max-width: 300px) {
                    .fm_popup_content {
                        width: 90vw;
                        left: 5%;
                    }
                }
            </style>`;
            $("body").append(html);
            if (typeof $.fn !== 'undefined' && typeof $.fn.draggable === 'function') {
                $(`#${scriptTag}_popup_container`).draggable();
            }
            $(`#${scriptTag}_popup_cross`).click(closePopup);
            $(`#${scriptTag}_coordsText`).click(focusSelect);
            $(`#${scriptTag}_groupName`).click(focusSelect);
            $(`#${scriptTag}_separator`).click(focusSelect);
            $(`#${scriptTag}_extractFromPage`).click(pageExtract);
            $(`#${scriptTag}_extractFromText`).click(textExtract);
            $(`#${scriptTag}_saveToBase`).click(saveCurrentToBase);
            $(`#${scriptTag}_clearBase`).click(clearAllBase);
            renderBaseGroups();
            addAuthor(`#${scriptTag}_popup_contentContainer`);
        }

        if ($(`#${scriptTag}_popup_container`).length) {
            notifyError("Скрипт уже запущен, обновите страницу перед повторным вызовом");
            return;
        }
        setHTML();
    }

    let panel = document.createElement('div');
    panel.id = 'tw-custom-hub-panel';
    panel.style.cssText = `
        position: fixed; top: 50px; left: 50%; transform: translateX(-50%);
        width: 620px; height: 500px; min-width: 400px; min-height: 300px;
        background: #2b1d0c; border: 3px solid #7d510f;
        box-shadow: 0 6px 20px rgba(0,0,0,0.8); z-index: 99999;
        font-family: Verdana, Arial, sans-serif; color: #f4e4bc;
        border-radius: 4px; resize: both; overflow: hidden; display: flex; flex-direction: column;
    `;

    let buttonsHTML = '';
    let inputsHTML = '';

    for (let i = 1; i <= 30; i++) {
        let name = (i === 1) ? "Сканер-Планировщик"
            : (i === 2) ? "Казуал / 20:1 Сканер"
            : (i === 3) ? "Мульти-Планер"
            : (i === 4) ? "Верстак"
            : (i === 5) ? "Масс-Рассылка-Писем"
            : (i === 6) ? "ФейкПисьма"
            : (i === 7) ? "Срез-Отменой"
            : (i === 8) ? "ДС-Координаты"
            : (i === 9) ? "Извлекатель координат"
            : (i === 10) ? "Фейк Паровоз"
            : `Скрипт ${i}`;

        buttonsHTML += `
            <button class="tw-hub-btn" data-target="script${i}" style="background: #3b2812; border: 1px solid #7d510f; color: #f4e4bc; padding: 6px 8px; text-align: left; font-size: 10px; font-weight: bold; cursor: pointer; border-radius: 3px; display: flex; align-items: center; justify-content: space-between; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                <span style="overflow: hidden; text-overflow: ellipsis;">⚡ ${name}</span>
                <span style="font-size: 8px; background: #5a3b0c; padding: 2px 4px; border-radius: 2px; color: #ffd700; flex-shrink: 0; margin-left: 4px;">#${i}</span>
            </button>
        `;

        inputsHTML += `
            <div style="display: flex; flex-direction: column; gap: 2px;">
                <label style="font-size: 8px; color: #bfa578;">Ссылка для #${i}:</label>
                <input type="text" id="tw-link-input-script${i}" value="${scriptLinks['script' + i] || ''}" style="width: 100%; font-size: 9px; padding: 3px; background: #120a04; color: #f4e4bc; border: 1px solid #7d510f; box-sizing: border-box; border-radius: 2px;">
            </div>
        `;
    }

    panel.innerHTML = `
        <div id="tw-hub-header" style="background: #1a1006; padding: 8px 12px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #7d510f; cursor: move; user-select: none; flex-shrink: 0;">
            <b style="font-size: 12px; color: #f4e4bc;">🛠️ Тактический Хаб Обезбашки (30 Скриптов)</b>
            <span id="tw-hub-close" style="cursor: pointer; color: #a63a3a; font-weight: bold; font-size: 14px; padding: 0 4px;" title="Закрыть">✕</span>
        </div>

        <div style="padding: 10px; display: flex; flex-direction: column; gap: 8px; overflow-y: auto; flex-grow: 1;">
            <div style="font-size: 10px; color: #c8b188; border-bottom: 1px dashed #5a3b0c; padding-bottom: 4px;">
                💡 Кликни на кнопку для запуска скрипта. Все 30 слотов распределены в две колонки.
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                ${buttonsHTML}
            </div>

            <details style="background: #1f1408; border: 1px solid #5a3b0c; border-radius: 3px; padding: 6px; margin-top: 6px;">
                <summary style="font-size: 10px; font-weight: bold; color: #ffd700; cursor: pointer; user-select: none;">⚙️ Редактор всех 30 ссылок (Открыть/Закрыть)</summary>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 8px;">
                    ${inputsHTML}
                </div>

                <button id="tw-save-links" style="margin-top: 10px; background: #4a3b2c; color: #fff; border: 1px solid #7d510f; font-size: 10px; padding: 6px 12px; cursor: pointer; border-radius: 2px; font-weight: bold; display: block; width: 100%;">💾 Сохранить все 30 ссылок</button>
            </details>
        </div>

        <div style="background: #1a1006; padding: 5px 12px; font-size: 9px; color: #a98a5c; border-top: 1px solid #7d510f; display: flex; justify-content: space-between; flex-shrink: 0;">
            <span>Статус: Панель активна (v2.7)</span>
            <span>v2.7</span>
        </div>
    `;

    document.body.appendChild(panel);

    let isDragging = false, startX, startY, initialLeft, initialTop;
    let header = document.getElementById('tw-hub-header');

    header.onmousedown = function(e) {
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        let rect = panel.getBoundingClientRect();
        initialLeft = rect.left;
        initialTop = rect.top;
        panel.style.transform = 'none';
        panel.style.left = initialLeft + 'px';
        panel.style.top = initialTop + 'px';
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        e.preventDefault();
    };

    function onMouseMove(e) {
        if (!isDragging) return;
        let dx = e.clientX - startX;
        let dy = e.clientY - startY;
        panel.style.left = (initialLeft + dx) + 'px';
        panel.style.top = (initialTop + dy) + 'px';
    }

    function onMouseUp() {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    }

    document.getElementById('tw-hub-close').onclick = () => panel.remove();

    document.getElementById('tw-save-links').onclick = () => {
        for (let i = 1; i <= 30; i++) {
            let inputEl = document.getElementById('tw-link-input-script' + i);
            if (inputEl) {
                scriptLinks['script' + i] = inputEl.value.trim();
            }
        }
        localStorage.setItem('twHubLinks30', JSON.stringify(scriptLinks));
        alert('Все 30 ссылок успешно сохранены в память браузера!');
    };

    panel.querySelectorAll('.tw-hub-btn').forEach(btn => {
        btn.onmouseover = () => { btn.style.background = '#5a3b0c'; };
        btn.onmouseout = () => { btn.style.background = '#3b2812'; };

        btn.onclick = function() {
            let targetKey = this.getAttribute('data-target');

            if (targetKey === 'script7') {
                panel.remove();
                runEmbeddedSrezOtmenoy();
                return;
            }

            if (targetKey === 'script8') {
                panel.remove();
                runEmbeddedDsCoordinates();
                return;
            }

            if (targetKey === 'script9') {
                panel.remove();
                runEmbeddedCoordExtractor();
                return;
            }

            let urlToLoad = scriptLinks[targetKey];

            if (!urlToLoad) {
                alert(`Ошибка: для кнопки ${targetKey} не прописана ссылка в редакторе! Откройте спойлер внизу панели и добавьте ссылку.`);
                return;
            }

            let d = document, s = d.createElement('script');
            s.src = urlToLoad + (urlToLoad.includes('?') ? '&' : '?') + 'v=' + Math.random();
            d.head.appendChild(s);

            panel.remove();
        };
    });
})();
