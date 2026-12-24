// ==UserScript==
// @name         TW Custom Tactical Hub (40 Dropdown Slots, 2 Columns)
// @namespace    https://www.innogames.com/
// @version      2.9
// @match        https://*.voynaplemyon.com/game.php*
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

    const STORAGE_KEY_VARIANTS = 'twHubVariants40_v1';
    const STORAGE_KEY_SELECTED = 'twHubSelected40_v1';

    // ЕДИНЫЙ СПИСОК ДЛЯ РЕДАКТИРОВАНИЯ:
    // У каждого слота (1..40) свой выпадающий список вариантов:
    // { label: "Название в списке", url: "https://...", embedded: "fakeTrain" | "srez" | "dsCoords" | "coordExtractor" | null }
    const defaultSlotVariants = {
        1: [
            { label: "🔎Сканер-Планировщик", url: "https://raw.githack.com/jura75/Mega-Skanner-Plan-Builder/main/Mega-Skanner-Plan-Builder.js" },
            { label: "Казуал / 20:1 Сканер", url: "https://raw.githack.com/jura75/Skaner-KAZUAL-20-1/main/Skaner-KAZUAL-20-1.js" },
            { label: "Сканер+План20%", url: "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Skaner%2BPlaner20%25.js" },
        ],
        2: [
            { label: "(🗡️Планер_Среза_Задефа)", url: "https://raw.githack.com/jura75/tw-tactical-hub/refs/heads/main/tw-tactical-hub.js" },
            { label: "(вариант 2)", url: "" }
        ],
        3: [
            { label: "⚔️Мульти-Планер", url: "https://raw.githack.com/jura75/tw-snipe-planner/main/tw-snipe-planner.js" },
            { label: "Мульти-Планер (вариант 2)", url: "" }
        ],
        4: [
            { label: "Верстак", url: "https://raw.githack.com/jura75/tw-custom-hub-panel/main/tw-custom-hub-panel.js" },
            { label: "Верстак (вариант 2)", url: "" }
        ],
        5: [
            { label: "Масс-Рассылка-Писем", url: "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/AvtoMassPisem.js" },
            { label: "ФейкПисьма", url: "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Massfeyk.js" },
            { label: "Масс-Рассылка (вариант 3)", url: "" }
        ],
        6: [
            { label: "(вариант 1)", url: "" }
            { label: "(вариант 2)", url: "" }
        ],
        7: [
            { label: "Срез-Отменой (встроенный)", url: "", embedded: "srez" },
            { label: "Срез-Отменой (вариант 2)", url: "" }
        ],
        8: [
            { label: "ДС-Координаты (встроенный)", url: "", embedded: "dsCoords" },
            { label: "ДС-Координаты (вариант 2)", url: "" }
        ],
        9: [
            { label: "Извлекатель координат (встроенный)", url: "", embedded: "coordExtractor" },
            { label: "Координаты с карты — вариант 2", url: "" },
            { label: "Координаты с карты — вариант 3", url: "" },
            { label: "Координаты с карты — вариант 4", url: "" }
        ],
        10: [
            { label: "Фейк Паровоз (встроенный)", url: "", embedded: "fakeTrain" },
            { label: "Фейк Паровоз (вариант 2)", url: "" }
        ],
        11: [
            { label: "(вариант 1)", url: "" }
            { label: "(вариант 2)", url: "" }
        ],
        12: [
            { label: "📝 Заметки-Отчётов", url: "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Zametki-Otchetov.js" },
            { label: "Заметки-Отчётов (вариант 2)", url: "" }
        ],
        13: [
            { label: "Хаб", url: "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Xab.js" },
            { label: "Хаб (вариант 2)", url: "" }
        ],
        14: [
            { label: "⌚️ Сбор_Войска_Племя", url: "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Sbor_Voyska_Plemya.js" },
            { label: "Сбор_Войска_Племя (вариант 2)", url: "" }
        ],
        15: [
            { label: "⚔️ Анализ_Входящих_Атак", url: "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Analiz_vxodyashix-Atak.js" },
            { label: "Анализ_Входящих_Атак (вариант 2)", url: "" }
        ]
    };

    function buildDefaultVariantsMap() {
        const map = {};
        for (let i = 1; i <= 40; i++) {
            const preset = defaultSlotVariants[i];
            map[i] = preset && preset.length
                ? preset.map(v => ({ label: v.label, url: v.url || "", embedded: v.embedded || null }))
                : [
                    { label: `Скрипт ${i}`, url: "", embedded: null },
                    { label: `Скрипт ${i} (вариант 2)`, url: "", embedded: null }
                ];
        }
        return map;
    }

    function loadVariants() {
        const defaults = buildDefaultVariantsMap();
        try {
            const raw = localStorage.getItem(STORAGE_KEY_VARIANTS);
            if (!raw) return defaults;
            const parsed = JSON.parse(raw);
            for (let i = 1; i <= 40; i++) {
                if (Array.isArray(parsed[i]) && parsed[i].length > 0) {
                    defaults[i] = parsed[i].map(v => ({
                        label: v.label || `Вариант ${i}`,
                        url: v.url || "",
                        embedded: v.embedded || null
                    }));
                }
            }
        } catch (e) {}
        return defaults;
    }

    function loadSelected() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_SELECTED) || '{}');
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (e) {
            return {};
        }
    }

    let slotVariants = loadVariants();
    let selectedIndices = loadSelected();

    function escapeAttr(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    function runEmbeddedByKey(key) {
        if (key === 'srez') return runEmbeddedSrezOtmenoy();
        if (key === 'dsCoords') return runEmbeddedDsCoordinates();
        if (key === 'coordExtractor') return runEmbeddedCoordExtractor();
        if (key === 'fakeTrain') return runEmbeddedFakeTrain();
    }

    function runEmbeddedFakeTrain() {
        if (typeof window.DEBUG !== 'boolean') window.DEBUG = false;

        window.scriptConfig = {
            scriptData: {
                prefix: 'evolvedFakeTrain',
                name: 'Фейк Паровоз',
                version: 'v1.1.4-ru',
                author: 'RedAlert',
                authorUrl: 'https://twscripts.dev/',
                helpLink: 'https://forum.tribalwars.net/index.php?threads/evolved-fake-train.287900/',
            },
            translations: {
                ru_RU: {
                    'Evolved Fake Train': 'Фейк Паровоз',
                    'Help': 'Помощь',
                    'This script can only be run on command confirmation screen!':
                        'Этот скрипт можно запускать только на экране подтверждения приказа!',
                    'Fixed units': 'Фиксированные войска',
                    'Dynamically calculated amounts': 'Динамический расчёт остатков',
                    'Set all dynamic units': 'Распределить все динамические',
                    'Clone First': 'Клонировать первую',
                    'Clone count': 'Сколько раз:',
                    'Reset': 'Сброс',
                },
                en_DK: {
                    'Evolved Fake Train': 'Фейк Паровоз',
                    'Help': 'Помощь',
                    'This script can only be run on command confirmation screen!':
                        'Этот скрипт можно запускать только на экране подтверждения приказа!',
                    'Fixed units': 'Фиксированные войска',
                    'Dynamically calculated amounts': 'Динамический расчёт остатков',
                    'Set all dynamic units': 'Распределить все динамические',
                    'Clone First': 'Клонировать первую',
                    'Clone count': 'Сколько раз:',
                    'Reset': 'Сброс',
                },
            },
            allowedMarkets: [],
            allowedScreens: ['place'],
            allowedModes: [],
            isDebug: window.DEBUG,
            enableCountApi: false,
        };

        const $ = window.jQuery || window.$;
        const gd = window.game_data || {};

        window.twSDK = {
            scriptData: {},
            translations: {},
            allowedMarkets: [],
            allowedScreens: [],
            allowedModes: [],
            enableCountApi: false,
            isDebug: false,
            isMobile: $ ? $('#mobileHeader').length > 0 : false,
            delayBetweenRequests: 200,
            market: gd.market,
            units: gd.units,
            village: gd.village,
            buildings: gd.village ? gd.village.buildings : undefined,
            sitterId: gd.player && gd.player.sitter > 0 ? `&t=${gd.player.id}` : '',
            coordsRegex: /\d{1,3}\|\d{1,3}/g,
            worldInfoInterface: '/interface.php?func=get_config',
            unitInfoInterface: '/interface.php?func=get_unit_info',
            buildingInfoInterface: '/interface.php?func=get_building_info',
            worldDataVillages: '/map/village.txt',
            worldDataPlayers: '/map/player.txt',
            worldDataTribes: '/map/ally.txt',
            worldDataConquests: '/map/conquer_extended.txt',
            _initDebug: function () {},
            addGlobalStyle: function () {
                return `
                    .ra-table-container { overflow-y: auto; overflow-x: hidden; height: auto; max-height: 400px; }
                    .ra-table th { font-size: 14px; }
                    .ra-table th, .ra-table td { padding: 5px; text-align: center; }
                    .ra-table tr:nth-of-type(2n) td { background-color: #f0e2be; }
                    .ra-table tr:nth-of-type(2n+1) td { background-color: #fff5da; }
                    .ra-pa5 { padding: 5px !important; }
                    .ra-mt15 { margin-top: 15px !important; }
                    .ra-mb10 { margin-bottom: 10px !important; }
                    .ra-mb15 { margin-bottom: 15px !important; }
                    .ra-tal { text-align: left !important; }
                    .ra-tac { text-align: center !important; }
                    .ra-tar { text-align: right !important; }
                `;
            },
            checkValidLocation: function (type) {
                switch (type) {
                    case 'screen': return this.allowedScreens.includes(this.getParameterByName('screen'));
                    case 'mode': return this.allowedModes.includes(this.getParameterByName('mode'));
                    default: return false;
                }
            },
            getParameterByName: function (name, url = window.location.href) {
                return new URL(url).searchParams.get(name);
            },
            renderFixedWidget: function (body, id, mainClass, customStyle, width, customName = this.scriptData.name) {
                const globalStyle = this.addGlobalStyle();
                const content = `
                    <div class="${mainClass} ra-fixed-widget" id="${id}">
                        <div class="${mainClass}-header"><h3>${this.tt(customName)}</h3></div>
                        <div class="${mainClass}-body">${body}</div>
                        <div class="${mainClass}-footer">
                            <small><strong>${this.tt(customName)} ${this.scriptData.version}</strong> -
                            <a href="${this.scriptData.authorUrl}" target="_blank" rel="noreferrer noopener">${this.scriptData.author}</a> -
                            <a href="${this.scriptData.helpLink}" target="_blank" rel="noreferrer noopener">${this.tt('Help')}</a></small>
                        </div>
                        <a class="popup_box_close custom-close-button" href="#">&nbsp;</a>
                    </div>
                    <style>
                        .${mainClass} { position: fixed; top: 10vw; right: 10vw; z-index: 99999; border: 2px solid #7d510f; border-radius: 10px; padding: 10px; width: ${width ?? '360px'}; overflow-y: auto; background: #e3d5b3 url('/graphic/index/main_bg.jpg') scroll right top repeat; }
                        .${mainClass} * { box-sizing: border-box; }
                        ${globalStyle}
                        .custom-close-button { right: 0; top: 0; }
                        ${customStyle || ''}
                    </style>
                `;
                if ($(`#${id}`).length < 1) {
                    if (typeof mobiledevice !== 'undefined' && mobiledevice) $('#content_value').prepend(content);
                    else {
                        $('#contentContainer').prepend(content);
                        if (typeof $.fn.draggable === 'function') {
                            $(`#${id}`).draggable({ cancel: '.ra-table, input, textarea, button, select, option' });
                        }
                        $(`#${id} .custom-close-button`).on('click', function (e) { e.preventDefault(); $(`#${id}`).remove(); });
                    }
                } else {
                    $(`.${mainClass}-body`).html(body);
                }
            },
            scriptInfo: function (scriptData = this.scriptData) { return `[${scriptData.name} ${scriptData.version}]`; },
            tt: function (string) {
                const loc = gd.locale;
                if (this.translations[loc]?.[string] !== undefined) return this.translations[loc][string];
                if (this.translations['en_DK']?.[string] !== undefined) return this.translations['en_DK'][string];
                return string;
            },
            init: async function (cfg) { Object.assign(this, cfg); },
        };

        (async function () {
            await twSDK.init(window.scriptConfig);
            const isValidScreen = twSDK.checkValidLocation('screen');
            const gameMode = twSDK.getParameterByName('try');
            const STORAGE_KEY_CLONE_COUNT = 'evolvedFakeTrain_cloneCount';
            let isCloningInProgress = false;

            if (isValidScreen && gameMode === 'confirm') {
                buildUI();
                onClickSetUnitAmounts();
                onClickSetDynamicallyCalculatedUnits();
                onClickSetAllDynamicallyCalculatedUnits();
                onChangeCloneCount();
                onClickCloneFirst();
                onClickResetUnitAmounts();
                autoCloneOnOpen();
            } else if (typeof UI !== 'undefined' && typeof UI.ErrorMessage === 'function') {
                UI.ErrorMessage(twSDK.tt('This script can only be run on command confirmation screen!'));
            }

            function normalizeCloneCount(rawValue, fallback = 1) {
                const parsed = parseInt(rawValue, 10);
                if (isNaN(parsed)) return fallback;
                return Math.max(0, Math.min(parsed, 50));
            }
            function loadSavedCloneCount() {
                try {
                    const saved = localStorage.getItem(STORAGE_KEY_CLONE_COUNT);
                    return saved === null ? 1 : normalizeCloneCount(saved, 1);
                } catch (err) { return 1; }
            }
            function saveCloneCount(count) {
                try { localStorage.setItem(STORAGE_KEY_CLONE_COUNT, String(count)); } catch (err) {}
            }
            function buildUI() {
                const unitsToggle = buildUnitsToggle();
                const savedCount = loadSavedCloneCount();
                const content = `
                    <div class="ra-mb15 ra-controls-row">
                        <a href="javascript:void(0);" class="btn" id="raResetUnitAmountsBtn"><span>${twSDK.tt('Reset')}</span></a>
                        <a href="javascript:void(0);" class="btn" id="raSetAllDynamicUnitsBtn"><span>${twSDK.tt('Set all dynamic units')}</span></a>
                        <a href="javascript:void(0);" class="btn" id="raCloneFirstBtn"><span>${twSDK.tt('Clone First')}</span></a>
                        <label class="ra-clone-count-label" for="raCloneCountInput">
                            <span>${twSDK.tt('Clone count')}</span>
                            <input type="number" id="raCloneCountInput" class="ra-clone-count-input" min="0" max="50" step="1" value="${savedCount}" />
                        </label>
                    </div>
                    <div class="ra-mb15">
                        <label class="ra-label">${twSDK.tt('Fixed units')}</label>
                        <div class="ra-dflex">
                            <a href="javascript:void(0);" class="btn ra-btn-set-units" data-units-amounts='{"ram": 1, "spy": 1}'><span>1 <img src="/graphic/unit/tiny/ram.webp"></span><span>1 <img src="/graphic/unit/tiny/spy.webp"></span></a>
                            <a href="javascript:void(0);" class="btn ra-btn-set-units" data-units-amounts='{"catapult": 1, "spy": 1}'><span>1 <img src="/graphic/unit/tiny/catapult.webp"></span><span>1 <img src="/graphic/unit/tiny/spy.webp"></span></a>
                            <a href="javascript:void(0);" class="btn ra-btn-set-units" data-units-amounts='{"spy": 1, "catapult": 20}'><span>1 <img src="/graphic/unit/tiny/spy.webp"></span><span>20 <img src="/graphic/unit/tiny/catapult.webp"></span></a>
                            <a href="javascript:void(0);" class="btn ra-btn-set-units" data-units-amounts='{"spy": 20, "ram": 1}'><span>20 <img src="/graphic/unit/tiny/spy.webp"></span><span>1 <img src="/graphic/unit/tiny/ram.webp"></span></a>
                        </div>
                    </div>
                    <div class="ra-mb15"><label class="ra-label">${twSDK.tt('Dynamically calculated amounts')}</label><div class="ra-dflex">${unitsToggle}</div></div>
                `;
                const customStyle = `
                    .ra-controls-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
                    .ra-clone-count-label { display: inline-flex !important; align-items: center; gap: 4px; margin: 0 !important; font-weight: 600; }
                    .ra-clone-count-input { width: 52px; padding: 2px 4px; text-align: center; }
                    .ra-dflex { display: flex; flex-flow: row wrap; align-items: flex-start; }
                    .ra-btn-set-units { font-size: 15px; width: 60px; height: auto !important; }
                    .ra-btn-set-units span { margin: 4px; display: block; }
                    .ra-btn-set-all-units { margin-bottom: 5px; }
                    .ra-label { font-weight: bold; display: block; margin-bottom: 8px; }
                    .ra-evolved-fake-train-body .btn-confirm-yes { padding: 3px; }
                `;
                twSDK.renderFixedWidget(content, 'raEvolvedFakeTrain', 'ra-evolved-fake-train', customStyle);
            }
            function onClickSetUnitAmounts() {
                $('.ra-btn-set-units').on('click', function (e) {
                    e.preventDefault(); addTroopConfigurator(); toggleCurrentActiveButtonState(this);
                    const currentChosenUnits = JSON.parse($(this).attr('data-units-amounts'));
                    for (let unit in currentChosenUnits) $(`.units-row input[type="number"][data-unit="${unit}"]`).val(currentChosenUnits[unit]);
                    Place.confirmScreen.updateUnitsSum(); Place.confirmScreen.checkForUnprotectedSnobs(); Place.confirmScreen.checkAndShowCatapultTargetSelection();
                });
            }
            function onClickSetDynamicallyCalculatedUnits() {
                $('.ra-btn-set-all-units').on('click', function (e) { e.preventDefault(); addTroopConfigurator(); toggleCurrentActiveButtonState(this); unitAutoBalancer([$(this).data('unit')]); });
            }
            function onClickSetAllDynamicallyCalculatedUnits() {
                $('#raSetAllDynamicUnitsBtn').on('click', function (e) { e.preventDefault(); addTroopConfigurator(); toggleCurrentActiveButtonState(this); unitAutoBalancer(['axe', 'light', 'marcher', 'spy', 'ram', 'catapult']); });
            }
            function onClickResetUnitAmounts() {
                $('#raResetUnitAmountsBtn').on('click', function (e) {
                    e.preventDefault(); toggleCurrentActiveButtonState(this);
                    (gd.units || []).forEach((unit) => $(`.units-row input[type="number"][data-unit="${unit}"]`).val(''));
                    $('#place_confirm_units img.float_right').trigger('click'); Place.confirmScreen.updateUnitsSum();
                });
            }
            function getCloneRepeatCount() {
                const normalized = normalizeCloneCount($('#raCloneCountInput').val(), loadSavedCloneCount());
                $('#raCloneCountInput').val(normalized); saveCloneCount(normalized); return normalized;
            }
            function onChangeCloneCount() {
                $('#raCloneCountInput').on('input change', function () { saveCloneCount(normalizeCloneCount($(this).val(), 1)); });
            }
            function applyUnitsToRows(unitsMap) {
                for (let unit in unitsMap) $(`.units-row input[type="number"][data-unit="${unit}"]`).val(unitsMap[unit]);
            }
            function executeCloneWaves(repeatCount, buttonEl) {
                if (isCloningInProgress || repeatCount <= 0 || typeof Place === 'undefined' || !Place.confirmScreen?.getSendUnits) return;
                const sourceUnits = Object.assign({}, Place.confirmScreen.getSendUnits());
                isCloningInProgress = true;
                if (buttonEl) toggleCurrentActiveButtonState(buttonEl);
                let currentStep = 0;
                function runCloneStep() {
                    if (currentStep >= repeatCount) {
                        isCloningInProgress = false;
                        Place.confirmScreen.updateUnitsSum(); Place.confirmScreen.checkForUnprotectedSnobs(); Place.confirmScreen.checkAndShowCatapultTargetSelection();
                        return;
                    }
                    addTroopConfigurator(); applyUnitsToRows(sourceUnits); currentStep++;
                    setTimeout(runCloneStep, currentStep < repeatCount ? 80 : 0);
                }
                runCloneStep();
            }
            function onClickCloneFirst() {
                $('#raCloneFirstBtn').on('click', function (e) { e.preventDefault(); const n = getCloneRepeatCount(); executeCloneWaves(n > 0 ? n : 1, this); });
            }
            function autoCloneOnOpen() {
                const savedCount = loadSavedCloneCount();
                if (savedCount <= 0) return;
                let attempts = 0;
                function tryAutoRun() {
                    attempts++;
                    if (typeof Place !== 'undefined' && Place.confirmScreen?.addAdditionalAttack && Place.confirmScreen?.getSendUnits && $('#place_confirm_units').length > 0) {
                        executeCloneWaves(savedCount, $('#raCloneFirstBtn')[0]); return;
                    }
                    if (attempts < 20) setTimeout(tryAutoRun, 100);
                }
                setTimeout(tryAutoRun, 120);
            }
            function buildUnitsToggle() {
                return (gd.units || []).filter(u => u !== 'militia' && u !== 'knight')
                    .map(u => `<a href="javascript:void(0);" class="btn ra-btn-set-all-units" data-unit="${u}"><span><img src="/graphic/unit/unit_${u}.webp"></span></a>`).join('');
            }
            function unitAutoBalancer(units) {
                const send = Place.confirmScreen.getSendUnits(), avail = Place.confirmScreen.getAvailableUnits();
                $.each(units, function (k, unit_id) {
                    const pool = avail[unit_id] - send[unit_id] - Place.confirmScreen.getDirtyUnitCount(unit_id);
                    let pool_used = 0;
                    const $inputs = $('#place_confirm_units').find('input[name*=\\[' + unit_id + '\\]]:not(.dirty)');
                    $inputs.each(function (idx) {
                        const unitsCount = idx === $inputs.length - 1 ? pool - pool_used : Math.floor(pool / $inputs.length);
                        $(this).val(unitsCount > 0 ? unitsCount : ''); pool_used += unitsCount;
                    });
                });
                Place.confirmScreen.updateUnitsSum(); Place.confirmScreen.checkForUnprotectedSnobs(); Place.confirmScreen.checkAndShowCatapultTargetSelection();
            }
            function toggleCurrentActiveButtonState(currentButton) {
                $('.ra-evolved-fake-train-body .btn').removeClass('btn-confirm-yes'); $(currentButton).addClass('btn-confirm-yes');
            }
            function addTroopConfigurator() {
                Place.confirmScreen.addAdditionalAttack(); Place.confirmScreen.applyTemplate('fake');
                $(`.units-row input[type="number"]`).val('');
            }
        })();
    }

    function runEmbeddedSrezOtmenoy() {
        if (typeof game_data === 'undefined' || game_data.screen !== 'place') {
            alert("Ошибка: Скрипт нужно запускать на площади!");
            return;
        }
        const STORAGE_LAUNCH_MS = "tw_sniper_launch_ms", STORAGE_SEND_TARGET_DT = "tw_sniper_send_target_dt",
            STORAGE_ENEMY_ARRIVAL_DT = "tw_sniper_enemy_arrival_dt", STORAGE_HOUR_OFFSET = "tw_sniper_hour_offset",
            STORAGE_STAGE1_ARMED = "tw_sniper_stage1_armed";
        const pad2 = n => String(n).padStart(2, "0"), pad3 = n => String(n).padStart(3, "0");
        function getDomServerBaseMs() {
            let baseMs = null;
            if (typeof Timing !== "undefined" && typeof Timing.getCurrentServerTime === "function") {
                const tVal = Number(Timing.getCurrentServerTime());
                if (!isNaN(tVal) && tVal > 0) baseMs = tVal;
            }
            const timeEl = document.getElementById("serverTime"), dateEl = document.getElementById("serverDate");
            if (timeEl && timeEl.textContent) {
                const tm = timeEl.textContent.trim().match(/^(\d{1,2}):(\d{2}):(\d{2})(?:[.:](\d{1,3}))?$/);
                if (tm) {
                    const dm = (dateEl?.textContent || "").trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
                    const ref = new Date(baseMs || Date.now());
                    const year = dm ? (parseInt(dm[3], 10) < 100 ? 2000 + parseInt(dm[3], 10) : parseInt(dm[3], 10)) : ref.getFullYear();
                    const month = dm ? parseInt(dm[2], 10) - 1 : ref.getMonth();
                    const day = dm ? parseInt(dm[1], 10) : ref.getDate();
                    const ms = tm[4] ? parseInt(tm[4].padEnd(3, "0").slice(0, 3), 10) : (baseMs ? new Date(baseMs).getMilliseconds() : ref.getMilliseconds());
                    return new Date(year, month, day, parseInt(tm[1], 10), parseInt(tm[2], 10), parseInt(tm[3], 10), ms).getTime();
                }
            }
            return baseMs ?? Date.now();
        }
        let serverAnchorMs = getDomServerBaseMs(), realAnchorMs = Date.now();
        let hourOffset = parseInt(localStorage.getItem(STORAGE_HOUR_OFFSET) || "0", 10) || 0;
        let launchTimestamp = parseInt(localStorage.getItem(STORAGE_LAUNCH_MS) || "0", 10) || 0;
        let stage1Armed = localStorage.getItem(STORAGE_STAGE1_ARMED) === "true", stage1Submitted = false;
        let selectedRow = null, autoCancelTriggered = false;
        const isConfirmPage = new URLSearchParams(window.location.search).get("try") === "confirm";
        const syncServerClockAnchor = () => { serverAnchorMs = getDomServerBaseMs(); realAnchorMs = Date.now(); };
        const getServerNowMs = () => serverAnchorMs + (Date.now() - realAnchorMs) + (hourOffset * 3600000);
        const formatDateTimeMs = ms => { const d = new Date(ms); return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}.${pad3(d.getMilliseconds())}`; };
        const getDefaultSendStr = () => formatDateTimeMs(getServerNowMs() + 10000).replace(/\.\d+$/, ".500");
        const getDefaultEnemyStr = () => formatDateTimeMs(getServerNowMs() + 120000).replace(/\.\d+$/, ".150");
        function parseDateTimeMs(str) {
            const m = (str || "").trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?$/);
            if (!m) return NaN;
            return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10), parseInt(m[4], 10), parseInt(m[5], 10), parseInt(m[6], 10), m[7] ? parseInt(m[7].padEnd(3, "0").slice(0, 3), 10) : 0).getTime();
        }
        function executeConfirmSubmit() {
            if (stage1Submitted) return;
            stage1Submitted = true; stage1Armed = false; localStorage.setItem(STORAGE_STAGE1_ARMED, "false");
            syncServerClockAnchor(); launchTimestamp = getServerNowMs(); localStorage.setItem(STORAGE_LAUNCH_MS, String(launchTimestamp));
            const btn = document.getElementById("troop_confirm_submit") || document.getElementById("troop_confirm_go") || document.querySelector(".btn-attack, .btn-support, button[type='submit'], input[type='submit']");
            const form = document.getElementById("command-data-form") || btn?.closest("form") || document.querySelector("form");
            if (btn) { try { btn.removeAttribute("disabled"); btn.click(); } catch (e) {} }
            if (form) setTimeout(() => { try { form.requestSubmit ? form.requestSubmit() : form.submit(); } catch (e) {} }, 40);
        }
        const getCancelLinkForRow = row => row?.querySelector("a[href*='action=cancel'], .command-cancel a") || row?.nextElementSibling?.querySelector("a[href*='action=cancel'], .command-cancel a") || null;
        function highlightRowYellow(row, active) {
            if (!row) return;
            row.style.backgroundColor = active ? "#fff3a8" : "";
            row.style.boxShadow = active ? "inset 0 0 0 2px #e0a800" : "";
            Array.from(row.children).forEach(td => { td.style.backgroundColor = active ? "#fff3a8" : ""; });
        }
        function bindCommandRows() {
            const rowsSet = new Set();
            document.querySelectorAll("a[href*='action=cancel']").forEach(link => { const tr = link.closest("tr"); if (tr) rowsSet.add(tr); });
            rowsSet.forEach(row => {
                if (row.dataset.twSniperBound === "1") return;
                row.dataset.twSniperBound = "1";
                Array.from(row.children).filter(td => !td.querySelector("a[href*='action=cancel']")).forEach(cell => {
                    cell.style.cursor = "pointer";
                    cell.addEventListener("click", function(e) {
                        if (e.target.closest("a[href*='action=cancel']")) return;
                        if (selectedRow && selectedRow !== row) highlightRowYellow(selectedRow, false);
                        selectedRow = row; highlightRowYellow(selectedRow, true); autoCancelTriggered = false;
                        const link = getCancelLinkForRow(selectedRow);
                        if (link) { link.style.outline = "3px solid red"; link.style.padding = "2px"; }
                    });
                });
            });
        }
        document.getElementById("tw-two-stage-sniper")?.remove();
        const p = document.createElement("div");
        p.id = "tw-two-stage-sniper";
        p.style.cssText = "position:fixed;top:85px;left:25px;z-index:999999;background:#f4ebd0;padding:12px;border:3px solid #804000;border-radius:8px;font-family:Arial,sans-serif;color:#333;width:355px;";
        p.innerHTML = `
            <h4 style="margin:0 0 8px 0;color:#804000;text-align:center;font-size:14px;">Срез отменой (2 этапа) — ${isConfirmPage ? "ЭТАП 1" : "ЭТАП 2"}</h4>
            <div id="tw-st-clock" style="font-size:13px;font-weight:bold;text-align:center;margin-bottom:6px;background:#fff;padding:5px;border:1px solid #dfcca6;font-family:monospace;"></div>
            <input type="text" id="tw-st-send" value="${localStorage.getItem(STORAGE_SEND_TARGET_DT) || getDefaultSendStr()}" style="width:100%;margin-bottom:6px;text-align:center;font-family:monospace;">
            <input type="text" id="tw-st-enemy" value="${localStorage.getItem(STORAGE_ENEMY_ARRIVAL_DT) || getDefaultEnemyStr()}" style="width:100%;margin-bottom:6px;text-align:center;font-family:monospace;">
            <div style="background:#fff;padding:6px;border:1px solid #dfcca6;text-align:center;margin-bottom:6px;"><b id="tw-st-cancel-time">---</b></div>
            <div id="tw-st-countdown" style="font-size:18px;font-weight:bold;text-align:center;background:#e2e3e5;padding:6px;border-radius:4px;">---</div>
            ${isConfirmPage ? `<button id="tw-st-start-btn" type="button" style="width:100%;margin-top:6px;padding:6px;background:#28a745;color:#fff;border:none;border-radius:4px;cursor:pointer;">СТАРТ / СТОП</button>` : ""}
        `;
        document.body.appendChild(p);
        const clockEl = document.getElementById("tw-st-clock"), sendInput = document.getElementById("tw-st-send"),
            enemyInput = document.getElementById("tw-st-enemy"), cancelTimeEl = document.getElementById("tw-st-cancel-time"),
            countdownEl = document.getElementById("tw-st-countdown"), startBtn = document.getElementById("tw-st-start-btn");
        if (startBtn) {
            startBtn.onclick = () => {
                localStorage.setItem(STORAGE_SEND_TARGET_DT, sendInput.value.trim());
                localStorage.setItem(STORAGE_ENEMY_ARRIVAL_DT, enemyInput.value.trim());
                stage1Armed = !stage1Armed; localStorage.setItem(STORAGE_STAGE1_ARMED, String(stage1Armed));
            };
        }
        if (!isConfirmPage) bindCommandRows();
        function update() {
            if (!document.getElementById("tw-two-stage-sniper")) return;
            const nowMs = getServerNowMs(); clockEl.textContent = formatDateTimeMs(nowMs);
            const sendMs = parseDateTimeMs(sendInput.value), enemyMs = parseDateTimeMs(enemyInput.value);
            const refMs = isConfirmPage ? sendMs : (launchTimestamp || sendMs);
            if (!isNaN(refMs) && !isNaN(enemyMs) && enemyMs > refMs) {
                const cancelMs = Math.round(refMs + (enemyMs - refMs) / 2);
                cancelTimeEl.textContent = formatDateTimeMs(cancelMs);
                if (!isConfirmPage && selectedRow && !autoCancelTriggered && cancelMs - nowMs <= 0 && cancelMs - nowMs > -2000) {
                    autoCancelTriggered = true; getCancelLinkForRow(selectedRow)?.click();
                }
            }
            if (isConfirmPage && stage1Armed && !isNaN(sendMs)) {
                const diff = sendMs - nowMs;
                countdownEl.textContent = diff > 0 ? `${(diff / 1000).toFixed(3)} сек` : "ОТПРАВКА!";
                if (diff <= 0) executeConfirmSubmit();
            }
            requestAnimationFrame(update);
        }
        update();
    }

    function runEmbeddedDsCoordinates() {
        var win = window;
        win.DSSelectVillages = win.DSSelectVillages || {
            enabled: false, villages: [], villagesId: [], showWithCoords: true, showWithCounter: true, showWithNewLine: true, breakAfter: -1,
            enableScript() {
                this.enabled = true;
                win.TWMap.mapHandler.integratedSpawnSector = win.TWMap.mapHandler.spawnSector;
                win.TWMap.mapHandler.spawnSector = (data, sector) => {
                    win.TWMap.mapHandler.integratedSpawnSector(data, sector);
                    this.villagesId.forEach(id => {
                        if (!id) return;
                        const v = $('#map_village_' + id);
                        $('<div class="DSSelectVillagesOverlay" style="width:52px;height:37px;position:absolute;z-index:50;left:' + v.css('left') + ';top:' + v.css('top') + ';outline:rgba(51,255,0,.7) solid 2px;background:rgba(155,252,10,.14);"></div>').appendTo(v.parent());
                    });
                };
                this.oldClickFunction = win.TWMap.mapHandler.onClick;
                win.TWMap.mapHandler.onClick = (x, y) => { this.handleVillage(x, y); return false; };
                win.TWMap.reload();
                if (!$('#bb_main_div').length) {
                    $('#map_config').prepend('<table id="bb_main_div" class="vis" width="100%"><tbody><tr><th>Выбранные деревни:</th></tr><tr><td><textarea id="output" rows="5" style="width:95%;" readonly></textarea></td></tr></tbody></table>');
                }
            },
            handleVillage(x, y) {
                const coord = x + "|" + y, village = win.TWMap.villages[x * 1000 + y];
                if (!village) return;
                const idx = this.villages.indexOf(coord);
                if (idx === -1) { this.villages.push(coord); this.villagesId.push(village.id); }
                else { this.villages[idx] = null; this.villagesId[this.villagesId.indexOf(village.id)] = null; }
                $('#output').val(this.villages.filter(Boolean).map((c, i) => `${i + 1}. [coord]${c}[/coord]`).join('\n'));
                win.TWMap.reload();
            }
        };
        if (typeof game_data === 'undefined' || game_data.screen !== 'map') { alert("Этот скрипт нужно запускать с карты"); return; }
        win.DSSelectVillages.enableScript();
    }

    function runEmbeddedCoordExtractor() {
        const scriptTag = "fmCoord", storageKey = "twCoordExtractorBaseGroups_v1";
        $(`#${scriptTag}_popup_container`).remove();
        const loadGroups = () => { try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch (e) { return []; } };
        const saveGroups = g => { try { localStorage.setItem(storageKey, JSON.stringify(g)); } catch (e) {} };
        $("body").append(`
            <div id="${scriptTag}_popup_container" style="position:fixed;top:12%;right:5%;z-index:14000;background:#f4e4bc;border:3px solid #7d510f;padding:10px;width:340px;border-radius:6px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><b>Извлекатель координат</b><a href="javascript:void(0)" id="${scriptTag}_close">✕</a></div>
                <textarea id="${scriptTag}_coordsText" rows="4" style="width:100%;"></textarea>
                <div style="margin-top:6px;display:flex;gap:4px;">
                    <button type="button" class="btn" id="${scriptTag}_extract">Взять со страницы</button>
                    <input id="${scriptTag}_groupName" placeholder="Группа" style="width:80px;">
                    <button type="button" class="btn" id="${scriptTag}_save">Сохранить</button>
                </div>
                <div id="${scriptTag}_baseList" style="margin-top:8px;max-height:140px;overflow:auto;"></div>
            </div>
        `);
        const render = () => {
            const list = loadGroups();
            $(`#${scriptTag}_baseList`).html(list.map((g, i) => `<div style="background:#fff;padding:4px;margin-bottom:4px;border:1px solid #804000;"><b>${g.name}</b>: ${g.coords} <button type="button" data-del="${i}">✕</button></div>`).join(""));
        };
        $(`#${scriptTag}_close`).on("click", () => $(`#${scriptTag}_popup_container`).remove());
        $(`#${scriptTag}_extract`).on("click", () => {
            const coords = ($("body").text().match(/\d+\|\d+/g) || []);
            if (coords.length > 1) coords.shift();
            $(`#${scriptTag}_coordsText`).val(coords.join(" "));
        });
        $(`#${scriptTag}_save`).on("click", () => {
            const coords = ($(`#${scriptTag}_coordsText`).val().match(/\d+\|\d+/g) || []).join(" ");
            if (!coords) return;
            const list = loadGroups();
            const name = ($(`#${scriptTag}_groupName`).val() || "").trim() || String(list.length + 1);
            list.push({ name, coords }); saveGroups(list); render();
        });
        $(document).off("click.fmDel").on("click.fmDel", `#${scriptTag}_baseList [data-del]`, function() {
            const list = loadGroups(); list.splice(Number($(this).attr("data-del")), 1); saveGroups(list); render();
        });
        render();
    }

    let panel = document.createElement('div');
    panel.id = 'tw-custom-hub-panel';
    panel.style.cssText = `
        position: fixed; top: 50px; left: 50%; transform: translateX(-50%);
        width: 740px; height: 540px; min-width: 460px; min-height: 320px;
        background: #2b1d0c; border: 3px solid #7d510f;
        box-shadow: 0 6px 20px rgba(0,0,0,0.8); z-index: 99999;
        font-family: Verdana, Arial, sans-serif; color: #f4e4bc;
        border-radius: 4px; resize: both; overflow: hidden; display: flex; flex-direction: column;
    `;

    let slotsHTML = '';
    let editorHTML = '';

    for (let i = 1; i <= 40; i++) {
        const variants = slotVariants[i];
        const selectedIdx = Math.min(Number(selectedIndices[i] || 0), variants.length - 1);
        const optionsHTML = variants.map((v, idx) =>
            `<option value="${idx}" ${idx === selectedIdx ? 'selected' : ''}>${escapeAttr(v.label)}</option>`
        ).join('');

        slotsHTML += `
            <div class="tw-slot-card" data-slot="${i}" style="background:#3b2812;border:1px solid #7d510f;padding:5px 7px;border-radius:3px;display:flex;align-items:center;gap:5px;">
                <span style="color:#ffd700;font-size:10px;font-weight:bold;background:#5a3b0c;padding:2px 5px;border-radius:2px;flex-shrink:0;">#${i}</span>
                <select class="tw-slot-select" data-slot="${i}" style="flex:1;min-width:0;height:26px;background:#120a04;color:#f4e4bc;border:1px solid #7d510f;border-radius:2px;font-size:11px;font-weight:bold;">
                    ${optionsHTML}
                </select>
                <button type="button" class="tw-slot-run" data-slot="${i}" style="height:26px;padding:0 8px;background:#5a3b0c;color:#ffd700;border:1px solid #b5842e;border-radius:2px;font-size:11px;font-weight:bold;cursor:pointer;flex-shrink:0;">⚡</button>
            </div>
        `;

        const activeVar = variants[selectedIdx] || variants[0];
        editorHTML += `
            <div style="display:flex;flex-direction:column;gap:2px;background:#26180a;padding:5px;border:1px solid #4a3110;border-radius:2px;">
                <label style="font-size:9px;color:#ffd700;">Слот #${i}: <span id="tw-edit-label-${i}">${escapeAttr(activeVar.label)}</span></label>
                <input type="text" id="tw-link-input-slot-${i}" value="${escapeAttr(activeVar.url)}" placeholder="${activeVar.embedded ? 'Встроенный скрипт' : 'https://...'}" style="width:100%;font-size:9px;padding:3px;background:#120a04;color:#f4e4bc;border:1px solid #7d510f;box-sizing:border-box;border-radius:2px;">
            </div>
        `;
    }

    panel.innerHTML = `
        <div id="tw-hub-header" style="background:#1a1006;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #7d510f;cursor:move;user-select:none;flex-shrink:0;">
            <b style="font-size:12px;color:#f4e4bc;">🛠️ Сборник-Скриптов (40 слотов с выпадающим списком)</b>
            <span id="tw-hub-close" style="cursor:pointer;color:#a63a3a;font-weight:bold;font-size:14px;padding:0 4px;" title="Закрыть">✕</span>
        </div>

        <div style="padding:10px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;flex-grow:1;">
            <div style="font-size:10px;color:#c8b188;border-bottom:1px dashed #5a3b0c;padding-bottom:4px;">
                💡 Выбери вариант из списка в любом слоте и нажми ⚡. Выбор сохраняется автоматически.
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                ${slotsHTML}
            </div>

            <details style="background:#1f1408;border:1px solid #5a3b0c;border-radius:3px;padding:6px;margin-top:6px;">
                <summary style="font-size:10px;font-weight:bold;color:#ffd700;cursor:pointer;user-select:none;">⚙️ Редактор ссылок выбранных вариантов (Открыть/Закрыть)</summary>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
                    ${editorHTML}
                </div>
                <div style="display:flex;gap:6px;margin-top:10px;">
                    <button type="button" id="tw-save-links" style="flex:1;background:#4a3b2c;color:#fff;border:1px solid #7d510f;font-size:10px;padding:6px 12px;cursor:pointer;border-radius:2px;font-weight:bold;">💾 Сохранить ссылки</button>
                    <button type="button" id="tw-reset-defaults" style="background:#6e2424;color:#fff;border:1px solid #a63a3a;font-size:10px;padding:6px 10px;cursor:pointer;border-radius:2px;font-weight:bold;">↺ Сброс</button>
                </div>
            </details>
        </div>

        <div style="background:#1a1006;padding:5px 12px;font-size:9px;color:#a98a5c;border-top:1px solid #7d510f;display:flex;justify-content:space-between;flex-shrink:0;">
            <span>Статус: Панель активна (v2.9)</span>
            <span>v2.9</span>
        </div>
    `;

    document.body.appendChild(panel);

    let isDragging = false, startX, startY, initialLeft, initialTop;
    const header = document.getElementById('tw-hub-header');
    header.onmousedown = function(e) {
        isDragging = true; startX = e.clientX; startY = e.clientY;
        const rect = panel.getBoundingClientRect();
        initialLeft = rect.left; initialTop = rect.top;
        panel.style.transform = 'none'; panel.style.left = initialLeft + 'px'; panel.style.top = initialTop + 'px';
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        e.preventDefault();
    };
    function onMouseMove(e) {
        if (!isDragging) return;
        panel.style.left = (initialLeft + e.clientX - startX) + 'px';
        panel.style.top = (initialTop + e.clientY - startY) + 'px';
    }
    function onMouseUp() {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    }

    document.getElementById('tw-hub-close').onclick = () => panel.remove();

    panel.querySelectorAll('.tw-slot-select').forEach(sel => {
        sel.addEventListener('change', function() {
            const slotNum = Number(this.dataset.slot);
            const idx = Number(this.value);
            selectedIndices[slotNum] = idx;
            localStorage.setItem(STORAGE_KEY_SELECTED, JSON.stringify(selectedIndices));

            const variant = slotVariants[slotNum]?.[idx];
            const labelEl = document.getElementById(`tw-edit-label-${slotNum}`);
            const inputEl = document.getElementById(`tw-link-input-slot-${slotNum}`);
            if (labelEl && variant) labelEl.textContent = variant.label;
            if (inputEl && variant) inputEl.value = variant.url || '';
        });
    });

    document.getElementById('tw-save-links').onclick = () => {
        for (let i = 1; i <= 40; i++) {
            const idx = Number(selectedIndices[i] || 0);
            const inputEl = document.getElementById(`tw-link-input-slot-${i}`);
            if (inputEl && slotVariants[i]?.[idx]) {
                slotVariants[i][idx].url = inputEl.value.trim();
            }
        }
        localStorage.setItem(STORAGE_KEY_VARIANTS, JSON.stringify(slotVariants));
        alert('Ссылки выбранных вариантов сохранены!');
    };

    document.getElementById('tw-reset-defaults').onclick = () => {
        localStorage.removeItem(STORAGE_KEY_VARIANTS);
        localStorage.removeItem(STORAGE_KEY_SELECTED);
        panel.remove();
        alert('Сброшено к настройкам по умолчанию. Открой панель ещё раз.');
    };

    panel.querySelectorAll('.tw-slot-run').forEach(btn => {
        btn.onmouseover = () => { btn.style.background = '#7d510f'; };
        btn.onmouseout = () => { btn.style.background = '#5a3b0c'; };
        btn.onclick = function() {
            const slotNum = Number(this.dataset.slot);
            const sel = panel.querySelector(`.tw-slot-select[data-slot="${slotNum}"]`);
            const idx = Number(sel ? sel.value : (selectedIndices[slotNum] || 0));
            const variant = slotVariants[slotNum]?.[idx];

            if (!variant) return;

            if (variant.embedded) {
                panel.remove();
                runEmbeddedByKey(variant.embedded);
                return;
            }

            if (!variant.url) {
                alert(`Для слота #${slotNum} («${variant.label}») не задана ссылка.`);
                return;
            }

            const s = document.createElement('script');
            s.src = variant.url + (variant.url.includes('?') ? '&' : '?') + 'v=' + Math.random();
            document.head.appendChild(s);
            panel.remove();
        };
    });
})();
