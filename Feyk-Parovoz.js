// ==UserScript==
// @name         Фейк Паровоз (Evolved Fake Train RU)
// @namespace    https://github.com/
// @version      1.1.4-ru
// @description  Скрипт для экрана подтверждения приказа в Войне племён: запоминает число клонов, автоклонирует волны при запуске и распределяет остатки войск.
// @author       RedAlert (mod: JawJaw)
// @match        https://*.voynaplemyon.com/game.php*screen=place*try=confirm*
// @match        https://*.tribalwars.*/game.php*screen=place*try=confirm*
// @grant        none
// ==/UserScript==

/*
 * Script Name: Evolved Fake Train
 * Version: v1.1.4-ru
 * Last Updated: 2025-08-15
 * Author: RedAlert
 * Author URL: https://twscripts.dev/
 * Author Contact: redalert_tw (Discord)
 * Approved: N/A
 * Approved Date: 2021-11-05
 * Mod: JawJaw
 */

if (typeof DEBUG !== 'boolean') DEBUG = false;

var scriptConfig = {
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
    isDebug: DEBUG,
    enableCountApi: false,
};

window.twSDK = {
    scriptData: {},
    translations: {},
    allowedMarkets: [],
    allowedScreens: [],
    allowedModes: [],
    enableCountApi: false,
    isDebug: false,
    isMobile: jQuery('#mobileHeader').length > 0,
    delayBetweenRequests: 200,
    market: game_data.market,
    units: game_data.units,
    village: game_data.village,
    buildings: game_data.village.buildings,
    sitterId: game_data.player.sitter > 0 ? `&t=${game_data.player.id}` : '',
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
            console.debug(`${scriptInfo} Мир:`, game_data.world);
            console.debug(`${scriptInfo} Экран:`, game_data.screen);
            console.debug(`${scriptInfo} Локаль:`, game_data.locale);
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

        if (jQuery(`#${id}`).length < 1) {
            if (typeof mobiledevice !== 'undefined' && mobiledevice) {
                jQuery('#content_value').prepend(content);
            } else {
                jQuery('#contentContainer').prepend(content);
                if (typeof jQuery.fn.draggable === 'function') {
                    jQuery(`#${id}`).draggable({
                        cancel: '.ra-table, input, textarea, button, select, option',
                    });
                }

                jQuery(`#${id} .custom-close-button`).on('click', function (e) {
                    e.preventDefault();
                    jQuery(`#${id}`).remove();
                });
            }
        } else {
            jQuery(`.${mainClass}-body`).html(body);
        }
    },

    scriptInfo: function (scriptData = this.scriptData) {
        return `[${scriptData.name} ${scriptData.version}]`;
    },

    tt: function (string) {
        if (
            this.translations[game_data.locale] !== undefined &&
            this.translations[game_data.locale][string] !== undefined
        ) {
            return this.translations[game_data.locale][string];
        }
        if (
            this.translations['en_DK'] !== undefined &&
            this.translations['en_DK'][string] !== undefined
        ) {
            return this.translations['en_DK'][string];
        }
        return string;
    },

    init: async function (scriptConfig) {
        const {
            scriptData,
            translations,
            allowedMarkets,
            allowedScreens,
            allowedModes,
            isDebug,
            enableCountApi,
        } = scriptConfig;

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
    await twSDK.init(scriptConfig);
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
    } else {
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
        } catch (err) {
            // игнорируем ошибки доступа к localStorage
        }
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
        jQuery('.ra-btn-set-units').on('click', function (e) {
            e.preventDefault();

            addTroopConfigurator();
            toggleCurrentActiveButtonState(this);

            const currentChosenUnits = JSON.parse(
                jQuery(this).attr('data-units-amounts')
            );

            for (let unit in currentChosenUnits) {
                jQuery(
                    `.units-row input[type="number"][data-unit="${unit}"]`
                ).val(currentChosenUnits[unit]);
            }

            Place.confirmScreen.updateUnitsSum();
            Place.confirmScreen.checkForUnprotectedSnobs();
            Place.confirmScreen.checkAndShowCatapultTargetSelection();
        });
    }

    function onClickSetDynamicallyCalculatedUnits() {
        jQuery('.ra-btn-set-all-units').on('click', function (e) {
            e.preventDefault();

            addTroopConfigurator();
            toggleCurrentActiveButtonState(this);

            unitAutoBalancer([jQuery(this).data('unit')]);
        });
    }

    function onClickSetAllDynamicallyCalculatedUnits() {
        jQuery('#raSetAllDynamicUnitsBtn').on('click', function (e) {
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
        jQuery('#raResetUnitAmountsBtn').on('click', function (e) {
            e.preventDefault();

            toggleCurrentActiveButtonState(this);

            game_data.units.forEach((unit) =>
                jQuery(
                    `.units-row input[type="number"][data-unit="${unit}"]`
                ).val('')
            );
            jQuery('#place_confirm_units img.float_right').trigger('click');

            Place.confirmScreen.updateUnitsSum();
        });
    }

    function getCloneRepeatCount() {
        const currentInput = jQuery('#raCloneCountInput').val();
        const normalized = normalizeCloneCount(currentInput, loadSavedCloneCount());
        jQuery('#raCloneCountInput').val(normalized);
        saveCloneCount(normalized);
        return normalized;
    }

    function onChangeCloneCount() {
        jQuery('#raCloneCountInput').on('input change', function () {
            const normalized = normalizeCloneCount(jQuery(this).val(), 1);
            saveCloneCount(normalized);
        });
    }

    function applyUnitsToRows(unitsMap) {
        for (let unit in unitsMap) {
            jQuery(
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
        jQuery('#raCloneFirstBtn').on('click', function (e) {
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
                jQuery('#place_confirm_units').length > 0;

            if (hasConfirmScreen) {
                executeCloneWaves(savedCount, jQuery('#raCloneFirstBtn')[0]);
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
        game_data.units.forEach((unit) => {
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
        jQuery('.ra-evolved-fake-train-body .btn').removeClass(
            'btn-confirm-yes'
        );
        jQuery(currentButton).addClass('btn-confirm-yes');
    }

    function addTroopConfigurator() {
        Place.confirmScreen.addAdditionalAttack();
        Place.confirmScreen.applyTemplate('fake');
        jQuery(`.units-row input[type="number"]`).val('');
    }
})();
