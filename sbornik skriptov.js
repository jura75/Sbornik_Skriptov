// ==UserScript==
// @name         TW Custom Tactical Hub (30 Links, 2 Columns)
// @namespace    https://www.innogames.com/
// @version      2.8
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

    let defaultLinks = {};
    for (let i = 1; i <= 30; i++) {
        if (i === 1) defaultLinks['script1'] = "https://raw.githack.com/jura75/Mega-Skanner-Plan-Builder/main/Mega-Skanner-Plan-Builder.js";
        else if (i === 2) defaultLinks['script2'] = "https://raw.githack.com/jura75/Skaner-KAZUAL-20-1/main/Skaner-KAZUAL-20-1.js";
        else if (i === 3) defaultLinks['script3'] = "https://raw.githack.com/jura75/tw-snipe-planner/main/tw-snipe-planner.js";
        else if (i === 4) defaultLinks['script4'] = "https://raw.githack.com/jura75/tw-custom-hub-panel/main/tw-custom-hub-panel.js";
        else if (i === 5) defaultLinks['script5'] = "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/AvtoMassPisem.js";
        else if (i === 6) defaultLinks['script6'] = "https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Massfeyk.js";
        else if (i === 11) defaultLinks['script11'] ="https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Skaner%2BPlaner20%25.js";
        else if (i === 12) defaultLinks['script12'] ="https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Zametki-Otchetov.js";
        else if (i === 13) defaultLinks['script13'] ="https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Xab.js";
        else if (i === 14) defaultLinks['script14'] ="https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Sbor_Voyska_Plemya.js"; 
        else if (i === 15) defaultLinks['script14'] ="https://raw.githack.com/jura75/Sbornik_Skriptov/refs/heads/main/Analiz_vxodyashix-Atak.js";
        else defaultLinks['script' + i] = "";
    }

    let scriptLinks = JSON.parse(localStorage.getItem('twHubLinks30') || JSON.stringify(defaultLinks));

    function runEmbeddedFakeTrain() {
        if (typeof window.DEBUG !== 'boolean') window.DEBUG = false;

        window.scriptConfig = {
            scriptData: {
                prefix: 'evolvedFakeTrain',
                name: 'Фейк Паровоз',
                version: 'v1.1.4-ru',
                author: 'RedAlert',
                authorUrl: 'https://twscripts.dev/',
                helpLink:
                    'https://forum.tribalwars.net/index.php?threads/evolved-fake-train.287900/',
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

            _initDebug: function () {
                const scriptInfo = this.scriptInfo();
                console.debug(`${scriptInfo} Скрипт запущен!`);
                console.debug(`${scriptInfo} Справка:`, this.scriptData.helpLink);
                if (this.isDebug) {
                    console.debug(`${scriptInfo} Мир:`, gd.world);
                    console.debug(`${scriptInfo} Экран:`, gd.screen);
                    console.debug(`${scriptInfo} Локаль:`, gd.locale);
                }
            },

            addGlobalStyle: function () {
                return `
                    .ra-table-container { overflow-y: auto; overflow-x: hidden; height: auto; max-height: 400px; }
                    .ra-table th { font-size: 14px; }
                    .ra-table th,
                    .ra-table td { padding: 5px; text-align: center; }
                    .ra-table tr:nth-of-type(2n) td { background-color: #f0e2be; }
                    .ra-table tr:nth-of-type(2n+1) td { background-color: #fff5da; }
                    .ra-pa5 { padding: 5px !important; }
                    .ra-mt15 { margin-top: 15px !important; }
                    .ra-mb10 { margin-bottom: 10px !important; }
                    .ra-mb15 { margin-bottom: 15px !important; }
                    .ra-tal { text-align: left !important; }
                    .ra-tac { text-align: center !important; }
                    .ra-tar { text-align: right !important; }

                    @media (max-width: 480px) {
                        .ra-fixed-widget {
                            position: relative !important;
                            top: 0;
                            left: 0;
                            display: block;
                            width: auto;
                            height: auto;
                            z-index: 1;
                        }
                        .custom-close-button { display: none; }
                        .ra-fixed-widget h3 { margin-bottom: 15px; }
                    }
                `;
            },

            checkValidLocation: function (type) {
                switch (type) {
                    case 'screen':
                        return this.allowedScreens.includes(
                            this.getParameterByName('screen')
                        );
                    case 'mode':
                        return this.allowedModes.includes(
                            this.getParameterByName('mode')
                        );
                    default:
                        return false;
                }
            },

            getParameterByName: function (name, url = window.location.href) {
                return new URL(url).searchParams.get(name);
            },

            renderFixedWidget: function (
                body,
                id,
                mainClass,
                customStyle,
                width,
                customName = this.scriptData.name
            ) {
                const globalStyle = this.addGlobalStyle();
                const content = `
                    <div class="${mainClass} ra-fixed-widget" id="${id}">
                        <div class="${mainClass}-header">
                            <h3>${this.tt(customName)}</h3>
                        </div>
                        <div class="${mainClass}-body">
                            ${body}
                        </div>
                        <div class="${mainClass}-footer">
                            <small>
                                <strong>
                                    ${this.tt(customName)} ${this.scriptData.version}
                                </strong> -
                                <a href="${this.scriptData.authorUrl}" target="_blank" rel="noreferrer noopener">
                                    ${this.scriptData.author}
                                </a> -
                                <a href="${this.scriptData.helpLink}" target="_blank" rel="noreferrer noopener">
                                    ${this.tt('Help')}
                                </a>
                            </small>
                        </div>
                        <a class="popup_box_close custom-close-button" href="#">&nbsp;</a>
                    </div>
                    <style>
                        .${mainClass} { position: fixed; top: 10vw; right: 10vw; z-index: 99999; border: 2px solid #7d510f; border-radius: 10px; padding: 10px; width: ${
                    width ?? '360px'
                }; overflow-y: auto; background: #e3d5b3 url('/graphic/index/main_bg.jpg') scroll right top repeat; }
                        .${mainClass} * { box-sizing: border-box; }
                        ${globalStyle}
                        .custom-close-button { right: 0; top: 0; }
                        ${customStyle || ''}
                    </style>
                `;

                if ($(`#${id}`).length < 1) {
                    if (typeof mobiledevice !== 'undefined' && mobiledevice) {
                        $('#content_value').prepend(content);
                    } else {
                        $('#contentContainer').prepend(content);
                        if (typeof $.fn.draggable === 'function') {
                            $(`#${id}`).draggable({
                                cancel: '.ra-table, input, textarea, button, select, option',
                            });
                        }

                        $(`#${id} .custom-close-button`).on('click', function (e) {
                            e.preventDefault();
                            $(`#${id}`).remove();
                        });
                    }
                } else {
                    $(`.${mainClass}-body`).html(body);
                }
            },

            scriptInfo: function (scriptData = this.scriptData) {
                return `[${scriptData.name} ${scriptData.version}]`;
            },

            tt: function (string) {
                const loc = gd.locale;
                if (
                    this.translations[loc] !== undefined &&
                    this.translations[loc][string] !== undefined
                ) {
                    return this.translations[loc][string];
                }
                if (
                    this.translations['en_DK'] !== undefined &&
                    this.translations['en_DK'][string] !== undefined
                ) {
                    return this.translations['en_DK'][string];
                }
                return string;
            },

            init: async function (cfg) {
                const {
                    scriptData,
                    translations,
                    allowedMarkets,
                    allowedScreens,
                    allowedModes,
                    isDebug,
                    enableCountApi,
                } = cfg;

                this.scriptData = scriptData;
                this.translations = translations;
                this.allowedMarkets = allowedMarkets;
                this.allowedScreens = allowedScreens;
                this.allowedModes = allowedModes;
                this.enableCountApi = enableCountApi;
                this.isDebug = isDebug;

                twSDK._initDebug();
            },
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
                UI.ErrorMessage(
                    twSDK.tt(
                        'This script can only be run on command confirmation screen!'
                    )
                );
            }

            function normalizeCloneCount(rawValue, fallback = 1) {
                const parsed = parseInt(rawValue, 10);
                if (isNaN(parsed)) return fallback;
                if (parsed < 0) return 0;
                return Math.min(parsed, 50);
            }

            function loadSavedCloneCount() {
                try {
                    const saved = localStorage.getItem(STORAGE_KEY_CLONE_COUNT);
                    if (saved === null) return 1;
                    return normalizeCloneCount(saved, 1);
                } catch (err) {
                    return 1;
                }
            }

            function saveCloneCount(count) {
                try {
                    localStorage.setItem(STORAGE_KEY_CLONE_COUNT, String(count));
                } catch (err) {}
            }

            function buildUI() {
                const unitsToggle = buildUnitsToggle();
                const savedCount = loadSavedCloneCount();

                const content = `
                    <div class="ra-mb15 ra-controls-row">
                        <a href="javascript:void(0);" class="btn" id="raResetUnitAmountsBtn">
                            <span>${twSDK.tt('Reset')}</span>
                        </a>
                        <a href="javascript:void(0);" class="btn" id="raSetAllDynamicUnitsBtn">
                            <span>${twSDK.tt('Set all dynamic units')}</span>
                        </a>
                        <a href="javascript:void(0);" class="btn" id="raCloneFirstBtn">
                            <span>${twSDK.tt('Clone First')}</span>
                        </a>
                        <label class="ra-clone-count-label" for="raCloneCountInput">
                            <span>${twSDK.tt('Clone count')}</span>
                            <input type="number" id="raCloneCountInput" class="ra-clone-count-input" min="0" max="50" step="1" value="${savedCount}" />
                        </label>
                    </div>
                    <div class="ra-mb15">
                        <label class="ra-label">${twSDK.tt('Fixed units')}</label>
                        <div class="ra-dflex">
                            <a href="javascript:void(0);" class="btn ra-btn-set-units" data-units-amounts='{"ram": 1, "spy": 1}'>
                                <span>1 <img src="/graphic/unit/tiny/ram.webp"></span>
                                <span>1 <img src="/graphic/unit/tiny/spy.webp"></span>
                            </a>
                            <a href="javascript:void(0);" class="btn ra-btn-set-units" data-units-amounts='{"catapult": 1, "spy": 1}'>
                                <span>1 <img src="/graphic/unit/tiny/catapult.webp"></span>
                                <span>1 <img src="/graphic/unit/tiny/spy.webp"></span>
                            </a>
                            <a href="javascript:void(0);" class="btn ra-btn-set-units" data-units-amounts='{"spy": 1, "catapult": 20}'>
                                <span>1 <img src="/graphic/unit/tiny/spy.webp"></span>
                                <span>20 <img src="/graphic/unit/tiny/catapult.webp"></span>
                            </a>
                            <a href="javascript:void(0);" class="btn ra-btn-set-units" data-units-amounts='{"spy": 20, "ram": 1}'>
                                <span>20 <img src="/graphic/unit/tiny/spy.webp"></span>
                                <span>1 <img src="/graphic/unit/tiny/ram.webp"></span>
                            </a>
                        </div>
                    </div>
                    <div class="ra-mb15">
                        <label class="ra-label">${twSDK.tt(
                            'Dynamically calculated amounts'
                        )}</label>
                        <div class="ra-dflex">
                            ${unitsToggle}
                        </div>
                    </div>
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

                twSDK.renderFixedWidget(
                    content,
                    'raEvolvedFakeTrain',
                    'ra-evolved-fake-train',
                    customStyle
                );
            }

            function onClickSetUnitAmounts() {
                $('.ra-btn-set-units').on('click', function (e) {
                    e.preventDefault();

                    addTroopConfigurator();
                    toggleCurrentActiveButtonState(this);

                    const currentChosenUnits = JSON.parse(
                        $(this).attr('data-units-amounts')
                    );

                    for (let unit in currentChosenUnits) {
                        $(
                            `.units-row input[type="number"][data-unit="${unit}"]`
                        ).val(currentChosenUnits[unit]);
                    }

                    Place.confirmScreen.updateUnitsSum();
                    Place.confirmScreen.checkForUnprotectedSnobs();
                    Place.confirmScreen.checkAndShowCatapultTargetSelection();
                });
            }

            function onClickSetDynamicallyCalculatedUnits() {
                $('.ra-btn-set-all-units').on('click', function (e) {
                    e.preventDefault();

                    addTroopConfigurator();
                    toggleCurrentActiveButtonState(this);

                    unitAutoBalancer([$(this).data('unit')]);
                });
            }

            function onClickSetAllDynamicallyCalculatedUnits() {
                $('#raSetAllDynamicUnitsBtn').on('click', function (e) {
                    e.preventDefault();

                    addTroopConfigurator();
                    toggleCurrentActiveButtonState(this);

                    unitAutoBalancer([
                        'axe',
                        'light',
                        'marcher',
                        'spy',
                        'ram',
                        'catapult',
                    ]);
                });
            }

            function onClickResetUnitAmounts() {
                $('#raResetUnitAmountsBtn').on('click', function (e) {
                    e.preventDefault();

                    toggleCurrentActiveButtonState(this);

                    (gd.units || []).forEach((unit) =>
                        $(
                            `.units-row input[type="number"][data-unit="${unit}"]`
                        ).val('')
                    );
                    $('#place_confirm_units img.float_right').trigger('click');

                    Place.confirmScreen.updateUnitsSum();
                });
            }

            function getCloneRepeatCount() {
                const currentInput = $('#raCloneCountInput').val();
                const normalized = normalizeCloneCount(currentInput, loadSavedCloneCount());
                $('#raCloneCountInput').val(normalized);
                saveCloneCount(normalized);
                return normalized;
            }

            function onChangeCloneCount() {
                $('#raCloneCountInput').on('input change', function () {
                    const normalized = normalizeCloneCount($(this).val(), 1);
                    saveCloneCount(normalized);
                });
            }

            function applyUnitsToRows(unitsMap) {
                for (let unit in unitsMap) {
                    $(
                        `.units-row input[type="number"][data-unit="${unit}"]`
                    ).val(unitsMap[unit]);
                }
            }

            function executeCloneWaves(repeatCount, buttonEl) {
                if (isCloningInProgress) return;
                if (repeatCount <= 0) return;
                if (
                    typeof Place === 'undefined' ||
                    !Place.confirmScreen ||
                    typeof Place.confirmScreen.getSendUnits !== 'function'
                ) {
                    return;
                }

                const sourceUnits = Object.assign(
                    {},
                    Place.confirmScreen.getSendUnits()
                );

                isCloningInProgress = true;
                if (buttonEl) {
                    toggleCurrentActiveButtonState(buttonEl);
                }

                let currentStep = 0;

                function runCloneStep() {
                    if (currentStep >= repeatCount) {
                        isCloningInProgress = false;
                        Place.confirmScreen.updateUnitsSum();
                        Place.confirmScreen.checkForUnprotectedSnobs();
                        Place.confirmScreen.checkAndShowCatapultTargetSelection();
                        return;
                    }

                    addTroopConfigurator();
                    applyUnitsToRows(sourceUnits);
                    currentStep++;

                    if (currentStep < repeatCount) {
                        setTimeout(runCloneStep, 80);
                    } else {
                        runCloneStep();
                    }
                }

                runCloneStep();
            }

            function onClickCloneFirst() {
                $('#raCloneFirstBtn').on('click', function (e) {
                    e.preventDefault();
                    const repeatCount = getCloneRepeatCount();
                    const countToRun = repeatCount > 0 ? repeatCount : 1;
                    executeCloneWaves(countToRun, this);
                });
            }

            function autoCloneOnOpen() {
                const savedCount = loadSavedCloneCount();
                if (savedCount <= 0) return;

                let attempts = 0;
                const maxAttempts = 20;

                function tryAutoRun() {
                    attempts++;
                    const hasConfirmScreen =
                        typeof Place !== 'undefined' &&
                        Place.confirmScreen &&
                        typeof Place.confirmScreen.addAdditionalAttack === 'function' &&
                        typeof Place.confirmScreen.getSendUnits === 'function' &&
                        $('#place_confirm_units').length > 0;

                    if (hasConfirmScreen) {
                        executeCloneWaves(savedCount, $('#raCloneFirstBtn')[0]);
                        return;
                    }

                    if (attempts < maxAttempts) {
                        setTimeout(tryAutoRun, 100);
                    }
                }

                setTimeout(tryAutoRun, 120);
            }

            function buildUnitsToggle() {
                let allUnitsToggles = ``;
                (gd.units || []).forEach((unit) => {
                    if (unit !== 'militia' && unit !== 'knight') {
                        allUnitsToggles += `
                            <a href="javascript:void(0);" class="btn ra-btn-set-all-units" data-unit="${unit}">
                                <span><img src="/graphic/unit/unit_${unit}.webp"></span>
                            </a>
                        `;
                    }
                });
                return allUnitsToggles;
            }

            function unitAutoBalancer(units) {
                var send = Place.confirmScreen.getSendUnits();
                var avail = Place.confirmScreen.getAvailableUnits();

                $.each(units, function (k, unit_id) {
                    var pool =
                        avail[unit_id] -
                        send[unit_id] -
                        Place.confirmScreen.getDirtyUnitCount(unit_id);
                    var pool_used = 0;

                    var $inputs = $('#place_confirm_units').find(
                        'input[name*=\\[' + unit_id + '\\]]:not(.dirty)'
                    );

                    $inputs.each(function (k) {
                        var units =
                            k === $inputs.length - 1
                                ? pool - pool_used
                                : Math.floor(pool / $inputs.length);
                        $(this).val(units > 0 ? units : '');
                        pool_used += units;
                    });
                });

                Place.confirmScreen.updateUnitsSum();
                Place.confirmScreen.checkForUnprotectedSnobs();
                Place.confirmScreen.checkAndShowCatapultTargetSelection();
            }

            function toggleCurrentActiveButtonState(currentButton) {
                $('.ra-evolved-fake-train-body .btn').removeClass(
                    'btn-confirm-yes'
                );
                $(currentButton).addClass('btn-confirm-yes');
            }

            function addTroopConfigurator() {
                Place.confirmScreen.addAdditionalAttack();
                Place.confirmScreen.applyTemplate('fake');
                $(`.units-row input[type="number"]`).val('');
            }
        })();
    }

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
            : (i === 11) ? "Сканер+План20%"
            : (i === 12) ? "📝Заметки-Отчётов"
            : (i === 13) ? "Хаб"
            : (i === 14) ? "⌚️Сбор_Войска_Племя"
            : (i === 15) ? "⚔️ФАнализ_Входящих_Атак"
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
            <span>Статус: Панель активна (v2.8)</span>
            <span>v2.8</span>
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

            if (targetKey === 'script10') {
                panel.remove();
                runEmbeddedFakeTrain();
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
