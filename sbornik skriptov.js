// ==UserScript==
// @name         TW Custom Tactical Hub (30 Links, 2 Columns)
// @namespace    https://www.innogames.com/
// @version      2.3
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
        else if (i === 3) defaultLinks['script3'] = "https://raw.githack.com/jura75/tw-snipe-planner/main/tw-snipe-planner.js";
        else if (i === 4) defaultLinks['script4'] = "https://raw.githack.com/jura75/tw-custom-hub-panel/main/tw-custom-hub-panel.js";
        else if (i === 5) defaultLinks['script5'] = "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/AvtoMassPisem.js";
        else if (i === 6) defaultLinks['script6'] = "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Massfeyk.js";
        else if (i === 7) defaultLinks['script7'] = "https://raw.githubusercontent.com/jura75/Srez-Otmenoy/refs/heads/main/Srez-Otmenoy.js";
        else defaultLinks['script' + i] = "";
    }

    // Загружаем сохранённые данные из памяти и подставляем ссылку для #7, если она ещё не задана
    let scriptLinks = JSON.parse(localStorage.getItem('twHubLinks30') || JSON.stringify(defaultLinks));
    if (!scriptLinks['script7']) {
        scriptLinks['script7'] = defaultLinks['script7'];
        localStorage.setItem('twHubLinks30', JSON.stringify(scriptLinks));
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
            <span>Статус: Панель активна (v2.3)</span>
            <span>v2.3</span>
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
