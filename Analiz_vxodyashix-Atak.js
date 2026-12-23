/*
 * Script Name: Incomings Overview (RU)
 * Version: v3.2.4
 * Last Updated: 2025-08-15
 * Author: RedAlert
 * Author URL: https://twscripts.dev/
 * Author Contact: redalert_tw (Discord)
 * Approved: t14466468
 * Approved Date: 2020-01-09
 * Mod: JawJaw
 */

/* Copyright (c) RedAlert
By uploading a user-generated mod (script) for use with Tribal Wars, you grant InnoGames a perpetual, irrevocable, worldwide, royalty-free, non-exclusive license to use, reproduce, distribute, publicly display, modify, and create derivative works of the mod. This license permits InnoGames to incorporate the mod into any aspect of the game and its related services, including promotional and commercial endeavors, without any requirement for compensation or attribution to you. InnoGames is entitled but not obligated to name you when exercising its rights. You represent and warrant that you have the legal right to grant this license and that the mod does not infringe upon any third-party rights. You are - with the exception of claims of infringement by third parties – not liable for any usage of the mod by InnoGames. German law applies.
*/

// Пользовательские настройки
if (typeof DEBUG !== 'boolean') DEBUG = false;
if (typeof RETURNING_TROOPS_SIZE === 'undefined') RETURNING_TROOPS_SIZE = 1000;
if (typeof BACKTIME_GAP === 'undefined') BACKTIME_GAP = 30;

// Конфигурация скрипта
var scriptConfig = {
    scriptData: {
        prefix: 'incomingsOverview',
        name: 'Incomings Overview',
        version: 'v3.2.4',
        author: 'RedAlert',
        authorUrl: 'https://twscripts.dev/',
        helpLink:
            'https://forum.tribalwars.net/index.php?threads/incomings-overview.286459/',
    },
    translations: {
        ru_RU: {
            'Incomings Overview': 'Обзор входящих',
            Help: 'Помощь',
            'It seems like you have no incomings рџ˜Ђ':
                'Похоже, входящих атак нет 😀',
            'Redirecting...': 'Перенаправление...',
            'Total Incomings': 'Всего входящих',
            'Attacking Players': 'Атакующие игроки',
            'Destination Villages': 'Деревни назначения',
            'Origin Villages': 'Деревни отправки',
            'Attack Types': 'Типы атак',
            'OP Spotter': 'Анализ масс-атак',
            'Tag Incomings': 'Подписать входящие',
            'Fake Finder': 'Поиск фейков',
            'Watchtower Timer': 'Таймер башни',
            'Toggle Combinations': 'Комбинации деревень',
            'Own Village Info': 'Инфо о своих деревнях',
            'Filter Incomings': 'Фильтр входящих',
            'Tag incoming format': 'Формат подписи входящих',
            'Format field is required!': 'Необходимо заполнить поле формата!',
            'Only new and untagged incomings will be tagged!':
                'Будут подписаны только новые и неподписанные входящие!',
            'Watchtower Timer script initialized ...':
                'Скрипт таймера башни запущен...',
            'Watchtower Timer script is already initialized!':
                'Скрипт таймера башни уже запущен!',
            'Current world does not support watchtower!':
                'Текущий мир не поддерживает башню!',
            'At least one coordinate is required!':
                'Нужна хотя бы одна координата!',
            'Fakes where found!': 'Фейки найдены!',
            'No fakes where found!': 'Фейки не найдены!',
            'Fakes have been found and selected!':
                'Фейки найдены и выбраны!',
            'No fakes have been found!': 'Фейки не найдены!',
            'Possible nobles have been found and highlighted!':
                'Найдены и подсвечены возможные дворы!',
            Attack: 'Атака',
            'Untagged incomings have been found!':
                'Найдены неподписанные входящие!',
            Support: 'Подкреп',
            Fetch: 'Загрузить',
            Overview: 'Обзор',
            Village: 'Деревня',
            'Start time': 'Время начала',
            'End time': 'Время окончания',
            Player: 'Игрок',
            'Attack type': 'Тип атаки',
            'Origin village': 'Деревня отправки',
            'Destination village': 'Деревня назначения',
            'No incoming found that could fulfill all the criteria!':
                'Не найдено входящих, подходящих под все критерии!',
            All: 'Все',
            'Mark Duplicates': 'Пометить дубли',
            'Backtime Finder': 'Поиск откатов (бэкттаймов)',
            'No returning commands found!': 'Возвращающихся приказов не найдено!',
            'No backtime was found!': 'Откатов не найдено!',
            'Return Time': 'Время возврата',
            'Landing Time': 'Время прихода',
            Gap: 'Зазор',
            Type: 'Тип',
            Nuke: 'Фуллка (офф)',
            'Fang/Fake': 'Каты/фейк',
        },
        en_DK: {
            'Incomings Overview': 'Incomings Overview',
            Help: 'Help',
            'It seems like you have no incomings рџ˜Ђ':
                'It seems like you have no incomings 😀',
            'Redirecting...': 'Redirecting...',
            'Total Incomings': 'Total Incomings',
            'Attacking Players': 'Attacking Players',
            'Destination Villages': 'Destination Villages',
            'Origin Villages': 'Origin Villages',
            'Attack Types': 'Attack Types',
            'OP Spotter': 'OP Spotter',
            'Tag Incomings': 'Tag Incomings',
            'Fake Finder': 'Fake Finder',
            'Watchtower Timer': 'Watchtower Timer',
            'Toggle Combinations': 'Toggle Combinations',
            'Own Village Info': 'Own Village Info',
            'Filter Incomings': 'Filter Incomings',
            'Tag incoming format': 'Tag incoming format',
            'Format field is required!': 'Format field is required!',
            'Only new and untagged incomings will be tagged!':
                'Only new and untagged incomings will be tagged!',
            'Watchtower Timer script initialized ...':
                'Watchtower Timer script initialized ...',
            'Watchtower Timer script is already initialized!':
                'Watchtower Timer script is already initialized!',
            'Current world does not support watchtower!':
                'Current world does not support watchtower!',
            'At least one coordinate is required!':
                'At least one coordinate is required!',
            'Fakes where found!': 'Fakes where found!',
            'No fakes where found!': 'No fakes where found!',
            'Fakes have been found and selected!':
                'Fakes have been found and selected!',
            'No fakes have been found!': 'No fakes have been found!',
            'Possible nobles have been found and highlighted!':
                'Possible nobles have been found and highlighted!',
            Attack: 'Attack',
            'Untagged incomings have been found!':
                'Untagged incomings have been found!',
            Support: 'Support',
            Fetch: 'Fetch',
            Overview: 'Overview',
            Village: 'Village',
            'Start time': 'Start time',
            'End time': 'End time',
            Player: 'Player',
            'Attack type': 'Attack type',
            'Origin village': 'Origin village',
            'Destination village': 'Destination village',
            'No incoming found that could fulfill all the criteria!':
                'No incoming found that could fulfill all the criteria!',
            All: 'All',
            'Mark Duplicates': 'Mark Duplicates',
            'Backtime Finder': 'Backtime Finder',
            'No returning commands found!': 'No returning commands found!',
            'No backtime was found!': 'No backtime was found!',
            'Return Time': 'Return Time',
            'Landing Time': 'Landing Time',
            Gap: 'Gap',
            Type: 'Type',
            Nuke: 'Nuke',
            'Fang/Fake': 'Fang/Fake',
        },
    },
    allowedMarkets: [],
    allowedScreens: ['overview_villages'],
    allowedModes: ['incomings'],
    isDebug: DEBUG,
    enableCountApi: true,
};

window.twSDK = {
    scriptData: {},
    translations: {},
    allowedMarkets: [],
    allowedScreens: [],
    allowedModes: [],
    enableCountApi: true,
    isDebug: false,
    isMobile: jQuery('#mobileHeader').length > 0,
    delayBetweenRequests: 200,
    market: game_data.market,
    units: game_data.units,
    village: game_data.village,
    buildings: game_data.village.buildings,
    sitterId: game_data.player.sitter > 0 ? `&t=${game_data.player.id}` : '',
    coordsRegex: /\d{1,3}\|\d{1,3}/g,
    dateTimeMatch:
        /(?:[A-Z][a-z]{2}\s+\d{1,2},\s*\d{0,4}\s+|today\s+at\s+|tomorrow\s+at\s+)\d{1,2}:\d{2}:\d{2}:?\.?\d{0,3}/,
    worldInfoInterface: '/interface.php?func=get_config',
    unitInfoInterface: '/interface.php?func=get_unit_info',
    buildingInfoInterface: '/interface.php?func=get_building_info',
    worldDataVillages: '/map/village.txt',
    worldDataPlayers: '/map/player.txt',
    worldDataTribes: '/map/ally.txt',
    worldDataConquests: '/map/conquer_extended.txt',
    buildingsList: [
        'main',
        'barracks',
        'stable',
        'garage',
        'church',
        'church_f',
        'watchtower',
        'snob',
        'smith',
        'place',
        'statue',
        'market',
        'wood',
        'stone',
        'iron',
        'farm',
        'storage',
        'hide',
        'wall',
    ],
    buildingPoints: {
        main: [
            10, 2, 2, 3, 4, 4, 5, 6, 7, 9, 10, 12, 15, 18, 21, 26, 31, 37, 44,
            53, 64, 77, 92, 110, 133, 159, 191, 229, 274, 330,
        ],
        barracks: [
            16, 3, 4, 5, 5, 7, 8, 9, 12, 14, 16, 20, 24, 28, 34, 42, 49, 59, 71,
            85, 102, 123, 147, 177, 212,
        ],
        stable: [
            20, 4, 5, 6, 6, 9, 10, 12, 14, 17, 21, 25, 29, 36, 43, 51, 62, 74,
            88, 107,
        ],
        garage: [24, 5, 6, 6, 9, 10, 12, 14, 17, 21, 25, 29, 36, 43, 51],
        chuch: [10, 2, 2],
        church_f: [10],
        watchtower: [
            42, 8, 10, 13, 14, 18, 20, 25, 31, 36, 43, 52, 62, 75, 90, 108, 130,
            155, 186, 224,
        ],
        snob: [512],
        smith: [
            19, 4, 4, 6, 6, 8, 10, 11, 14, 16, 20, 23, 28, 34, 41, 49, 58, 71,
            84, 101,
        ],
        place: [0],
        statue: [24],
        market: [
            10, 2, 2, 3, 4, 4, 5, 6, 7, 9, 10, 12, 15, 18, 21, 26, 31, 37, 44,
            53, 64, 77, 92, 110, 133,
        ],
        wood: [
            6, 1, 2, 1, 2, 3, 3, 3, 5, 5, 6, 8, 8, 11, 13, 15, 19, 22, 27, 32,
            38, 46, 55, 66, 80, 95, 115, 137, 165, 198,
        ],
        stone: [
            6, 1, 2, 1, 2, 3, 3, 3, 5, 5, 6, 8, 8, 11, 13, 15, 19, 22, 27, 32,
            38, 46, 55, 66, 80, 95, 115, 137, 165, 198,
        ],
        iron: [
            6, 1, 2, 1, 2, 3, 3, 3, 5, 5, 6, 8, 8, 11, 13, 15, 19, 22, 27, 32,
            38, 46, 55, 66, 80, 95, 115, 137, 165, 198,
        ],
        farm: [
            5, 1, 1, 2, 1, 2, 3, 3, 3, 5, 5, 6, 8, 8, 11, 13, 15, 19, 22, 27,
            32, 38, 46, 55, 66, 80, 95, 115, 137, 165,
        ],
        storage: [
            6, 1, 2, 1, 2, 3, 3, 3, 5, 5, 6, 8, 8, 11, 13, 15, 19, 22, 27, 32,
            38, 46, 55, 66, 80, 95, 115, 137, 165, 198,
        ],
        hide: [5, 1, 1, 2, 1, 2, 3, 3, 3, 5],
        wall: [
            8, 2, 2, 2, 3, 3, 4, 5, 5, 7, 9, 9, 12, 15, 17, 20, 25, 29, 36, 43,
        ],
    },
    unitsFarmSpace: {
        spear: 1,
        sword: 1,
        axe: 1,
        archer: 1,
        spy: 2,
        light: 4,
        marcher: 5,
        heavy: 6,
        ram: 5,
        catapult: 8,
        knight: 10,
        snob: 100,
    },
    resPerHour: {
        0: 2, 1: 30, 2: 35, 3: 41, 4: 47, 5: 55, 6: 64, 7: 74, 8: 86, 9: 100,
        10: 117, 11: 136, 12: 158, 13: 184, 14: 214, 15: 249, 16: 289, 17: 337,
        18: 391, 19: 455, 20: 530, 21: 616, 22: 717, 23: 833, 24: 969, 25: 1127,
        26: 1311, 27: 1525, 28: 1774, 29: 2063, 30: 2400,
    },
    watchtowerLevels: [
        1.1, 1.3, 1.5, 1.7, 2, 2.3, 2.6, 3, 3.4, 3.9, 4.4, 5.1, 5.8, 6.7, 7.6,
        8.7, 10, 11.5, 13.1, 15,
    ],

    _initDebug: function () {
        const scriptInfo = this.scriptInfo();
        console.debug(`${scriptInfo} Запущен!`);
        console.debug(`${scriptInfo} HELP:`, this.scriptData.helpLink);
        if (this.isDebug) {
            console.debug(`${scriptInfo} Market:`, game_data.market);
            console.debug(`${scriptInfo} World:`, game_data.world);
            console.debug(`${scriptInfo} Screen:`, game_data.screen);
            console.debug(`${scriptInfo} Game Version:`, game_data.majorVersion);
            console.debug(`${scriptInfo} Game Build:`, game_data.version);
            console.debug(`${scriptInfo} Locale:`, game_data.locale);
            console.debug(`${scriptInfo} PA:`, game_data.features.Premium.active);
            console.debug(`${scriptInfo} LA:`, game_data.features.FarmAssistent.active);
            console.debug(`${scriptInfo} AM:`, game_data.features.AccountManager.active);
        }
    },

    addGlobalStyle: function () {
        return `
            .ra-table-container { overflow-y: auto; overflow-x: hidden; height: auto; max-height: 400px; }
            .ra-table th { font-size: 14px; }
            .ra-table th label { margin: 0; padding: 0; }
            .ra-table th,
            .ra-table td { padding: 5px; text-align: center; }
            .ra-table td a { word-break: break-all; }
            .ra-table a:focus { color: blue; }
            .ra-table a.btn:focus { color: #fff; }
            .ra-table tr:nth-of-type(2n) td { background-color: #f0e2be }
            .ra-table tr:nth-of-type(2n+1) td { background-color: #fff5da; }

            .ra-table-v2 th,
            .ra-table-v2 td { text-align: left; }

            .ra-table-v3 { border: 2px solid #bd9c5a; }
            .ra-table-v3 th,
            .ra-table-v3 td { border-collapse: separate; border: 1px solid #bd9c5a; text-align: left; }

            .ra-textarea { width: 100%; height: 80px; resize: none; }

            .ra-popup-content { width: 360px; }
            .ra-popup-content * { box-sizing: border-box; }
            .ra-popup-content input[type="text"] { padding: 3px; width: 100%; }
            .ra-popup-content .btn-confirm-yes { padding: 3px !important; }
            .ra-popup-content label { display: block; margin-bottom: 5px; font-weight: 600; }
            .ra-popup-content > div { margin-bottom: 15px; }
            .ra-popup-content > div:last-child { margin-bottom: 0 !important; }
            .ra-popup-content textarea { width: 100%; height: 100px; resize: none; }

            .ra-details { display: block; margin-bottom: 8px; border: 1px solid #603000; padding: 8px; border-radius: 4px; }
            .ra-details summary { font-weight: 600; cursor: pointer; }
            .ra-details p { margin: 10px 0 0 0; padding: 0; }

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
                .ra-box-widget {
                    position: relative;
                    display: block;
                    box-sizing: border-box;
                    width: 97%;
                    height: auto;
                    margin: 10px auto;
                }
                .ra-table {
                    border-collapse: collapse !important;
                }
                .custom-close-button { display: none; }
                .ra-fixed-widget h3 { margin-bottom: 15px; }
                .ra-popup-content { width: 100%; }
            }
        `;
    },
    arraysIntersection: function () {
        var result = [];
        var lists = arguments.length === 1 ? arguments[0] : arguments;

        for (var i = 0; i < lists.length; i++) {
            var currentList = lists[i];
            for (var y = 0; y < currentList.length; y++) {
                var currentValue = currentList[y];
                if (result.indexOf(currentValue) === -1) {
                    var existsInAll = true;
                    for (var x = 0; x < lists.length; x++) {
                        if (lists[x].indexOf(currentValue) === -1) {
                            existsInAll = false;
                            break;
                        }
                    }
                    if (existsInAll) result.push(currentValue);
                }
            }
        }
        return result;
    },
    calculatePercentages: function (amount, total) {
        if (amount === undefined) amount = 0;
        return parseFloat((amount / total) * 100).toFixed(2);
    },
    checkValidLocation: function (type) {
        switch (type) {
            case 'screen':
                return this.allowedScreens.includes(this.getParameterByName('screen'));
            case 'mode':
                return this.allowedModes.includes(this.getParameterByName('mode'));
            default:
                return false;
        }
    },
    formatAsNumber: function (number) {
        return parseInt(number).toLocaleString('ru-RU');
    },
    frequencyCounter: function (array) {
        return array.reduce(function (acc, curr) {
            acc[curr] = typeof acc[curr] == 'undefined' ? 1 : acc[curr] + 1;
            return acc;
        }, {});
    },
    getAll: function (urls, onLoad, onDone, onError) {
        var numDone = 0;
        var lastRequestTime = 0;
        var minWaitTime = this.delayBetweenRequests;
        loadNext();
        function loadNext() {
            if (numDone == urls.length) {
                onDone();
                return;
            }
            let now = Date.now();
            let timeElapsed = now - lastRequestTime;
            if (timeElapsed < minWaitTime) {
                setTimeout(loadNext, minWaitTime - timeElapsed);
                return;
            }
            lastRequestTime = now;
            jQuery
                .get(urls[numDone])
                .done((data) => {
                    try {
                        onLoad(numDone, data);
                        ++numDone;
                        loadNext();
                    } catch (e) {
                        onError(e);
                    }
                })
                .fail((xhr) => {
                    onError(xhr);
                });
        }
    },
    getPagesToFetch: function () {
        let list_pages = [];
        const currentPage = twSDK.getParameterByName('page');
        if (currentPage == '-1') return [];

        if (
            document.getElementsByClassName('vis')[1] &&
            document.getElementsByClassName('vis')[1].getElementsByTagName('select').length > 0
        ) {
            Array.from(
                document.getElementsByClassName('vis')[1].getElementsByTagName('select')[0]
            ).forEach(function (item) {
                list_pages.push(item.value);
            });
            list_pages.pop();
        } else if (document.getElementsByClassName('paged-nav-item').length > 0) {
            let nr = 0;
            Array.from(document.getElementsByClassName('paged-nav-item')).forEach(function (item) {
                let current = item.href.split('page=')[0] + 'page=' + nr;
                nr++;
                list_pages.push(current);
            });
        } else {
            list_pages.push(window.location.href);
        }
        list_pages.shift();
        return list_pages;
    },
    getParameterByName: function (name, url = window.location.href) {
        return new URL(url).searchParams.get(name);
    },
    getServerDateTimeObject: function () {
        const serverTime = jQuery('#serverTime').text();
        const serverDate = jQuery('#serverDate').text();
        const [day, month, year] = serverDate.split('/');
        return new Date(year + '-' + month + '-' + day + ' ' + serverTime);
    },
    getTimeFromString: function (timeLand) {
        let dateLand = '';
        let serverDate = document.getElementById('serverDate').innerText.split('/');

        let TIME_PATTERNS = {
            today: 'today at %s',
            tomorrow: 'tomorrow at %s',
            later: 'on %1 at %2',
        };

        if (window.lang) {
            TIME_PATTERNS = {
                today: window.lang['aea2b0aa9ae1534226518faaefffdaad'],
                tomorrow: window.lang['57d28d1b211fddbb7a499ead5bf23079'],
                later: window.lang['0cb274c906d622fa8ce524bcfbb7552d'],
            };
        }

        let todayPattern = new RegExp(TIME_PATTERNS.today.replace('%s', '([\\d+|:]+)')).exec(timeLand);
        let tomorrowPattern = new RegExp(TIME_PATTERNS.tomorrow.replace('%s', '([\\d+|:]+)')).exec(timeLand);

        if (todayPattern !== null) {
            dateLand =
                serverDate[0] + '/' + serverDate[1] + '/' + serverDate[2] + ' ' +
                timeLand.match(/\d+:\d+:\d+:\d+/)[0];
        } else if (tomorrowPattern !== null) {
            let tomorrowDate = new Date(serverDate[1] + '/' + serverDate[0] + '/' + serverDate[2]);
            tomorrowDate.setDate(tomorrowDate.getDate() + 1);
            dateLand =
                ('0' + tomorrowDate.getDate()).slice(-2) + '/' +
                ('0' + (tomorrowDate.getMonth() + 1)).slice(-2) + '/' +
                tomorrowDate.getFullYear() + ' ' +
                timeLand.match(/\d+:\d+:\d+:\d+/)[0];
        } else {
            let on = timeLand.match(/\d+\.\d+/)[0].split('.');
            dateLand =
                on[0] + '/' + on[1] + '/' + serverDate[2] + ' ' +
                timeLand.match(/\d+:\d+:\d+:\d+/)[0];
        }

        return dateLand;
    },
    getWorldConfig: async function () {
        const TIME_INTERVAL = 60 * 60 * 1000 * 24 * 7;
        const LAST_UPDATED_TIME = parseInt(localStorage.getItem('world_config_last_updated') || '0', 10);
        let worldConfig = null;

        if (LAST_UPDATED_TIME && Date.now() < LAST_UPDATED_TIME + TIME_INTERVAL) {
            try {
                worldConfig = JSON.parse(localStorage.getItem('world_config'));
            } catch (_) {
                worldConfig = null;
            }
        }

        if (!worldConfig) {
            const response = await jQuery.ajax({ url: this.worldInfoInterface });
            worldConfig = this.xml2json(jQuery(response));
            localStorage.setItem('world_config', JSON.stringify(worldConfig));
            localStorage.setItem('world_config_last_updated', String(Date.now()));
        }

        return worldConfig;
    },
    redirectTo: function (location) {
        window.location.assign(game_data.link_base_pure + location);
    },
    removeDuplicateObjectsFromArray: function (array, prop) {
        return array.filter((obj, pos, arr) => {
            return arr.map((mapObj) => mapObj[prop]).indexOf(obj[prop]) === pos;
        });
    },
    renderBoxWidget: function (body, id, mainClass, customStyle) {
        const globalStyle = this.addGlobalStyle();
        const content = `
            <div class="${mainClass} ra-box-widget" id="${id}">
                <div class="${mainClass}-header">
                    <h3>${this.tt(this.scriptData.name)}</h3>
                </div>
                <div class="${mainClass}-body">
                    ${body}
                </div>
                <div class="${mainClass}-footer">
                    <small>
                        <strong>
                            ${this.tt(this.scriptData.name)} ${this.scriptData.version}
                        </strong> -
                        <a href="${this.scriptData.authorUrl}" target="_blank" rel="noreferrer noopener">
                            ${this.scriptData.author}
                        </a> -
                        <a href="${this.scriptData.helpLink}" target="_blank" rel="noreferrer noopener">
                            ${this.tt('Help')}
                        </a>
                    </small>
                </div>
            </div>
            <style>
                .${mainClass} { position: relative; display: block; width: 100%; height: auto; clear: both; margin: 10px 0 15px; border: 1px solid #603000; box-sizing: border-box; background: #f4e4bc; }
                .${mainClass} * { box-sizing: border-box; }
                .${mainClass} > div { padding: 10px; }
                .${mainClass} .btn-confirm-yes { padding: 3px; }
                .${mainClass}-header { display: flex; align-items: center; justify-content: space-between; background-color: #c1a264 !important; background-image: url(/graphic/screen/tableheader_bg3.png); background-repeat: repeat-x; }
                .${mainClass}-header h3 { margin: 0; padding: 0; line-height: 1; }
                .${mainClass}-body p { font-size: 14px; }
                .${mainClass}-body label { display: block; font-weight: 600; margin-bottom: 6px; }
                ${globalStyle}
                ${customStyle}
            </style>
        `;
        if (jQuery(`#${id}`).length < 1) {
            jQuery('#contentContainer').prepend(content);
            jQuery('#mobileContent').prepend(content);
        } else {
            jQuery(`.${mainClass}-body`).html(body);
        }
    },
    renderFixedWidget: function (body, id, mainClass, customStyle, width, customName = this.scriptData.name) {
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
                .${mainClass} { position: fixed; top: 10vw; right: 10vw; z-index: 99999; border: 2px solid #7d510f; border-radius: 10px; padding: 10px; width: ${width ?? '360px'}; overflow-y: auto; background: #e3d5b3 url('/graphic/index/main_bg.jpg') scroll right top repeat; }
                .${mainClass} * { box-sizing: border-box; }
                ${globalStyle}
                .custom-close-button { right: 0; top: 0; }
                ${customStyle}
            </style>
        `;
        if (jQuery(`#${id}`).length < 1) {
            if (typeof mobiledevice !== 'undefined' && mobiledevice) {
                jQuery('#content_value').prepend(content);
            } else {
                jQuery('#contentContainer').prepend(content);
                jQuery(`#${id}`).draggable({
                    cancel: '.ra-table, input, textarea, button, select, option',
                });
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
    startProgressBar: function (total) {
        const width = jQuery('#content_value')[0].clientWidth;
        const preloaderContent = `
            <div id="progressbar" class="progress-bar" style="margin-bottom:12px;">
                <span class="count label">0/${total}</span>
                <div id="progress">
                    <span class="count label" style="width: ${width}px;">
                        0/${total}
                    </span>
                </div>
            </div>
        `;
        if (this.isMobile) jQuery('#content_value').eq(0).prepend(preloaderContent);
        else jQuery('#contentContainer').eq(0).prepend(preloaderContent);
    },
    tt: function (string) {
        if (this.translations[game_data.locale] && this.translations[game_data.locale][string] !== undefined) {
            return this.translations[game_data.locale][string];
        }
        if (this.translations['ru_RU'] && this.translations['ru_RU'][string] !== undefined) {
            return this.translations['ru_RU'][string];
        }
        return this.translations['en_DK']?.[string] ?? string;
    },
    updateProgressBar: function (index, total) {
        jQuery('#progress').css('width', `${((index + 1) / total) * 100}%`);
        jQuery('.count').text(`${index + 1}/${total}`);
        if (index + 1 == total) {
            jQuery('#progressbar').fadeOut(1000);
        }
    },
    xml2json: function ($xml) {
        let data = {};
        const _self = this;
        $.each($xml.children(), function () {
            let $this = $(this);
            if ($this.children().length > 0) data[$this.prop('tagName')] = _self.xml2json($this);
            else data[$this.prop('tagName')] = $.trim($this.text());
        });
        return data;
    },
    init: async function (scriptConfig) {
        this.scriptData = scriptConfig.scriptData;
        this.translations = scriptConfig.translations;
        this.allowedMarkets = scriptConfig.allowedMarkets;
        this.allowedScreens = scriptConfig.allowedScreens;
        this.allowedModes = scriptConfig.allowedModes;
        this.enableCountApi = scriptConfig.enableCountApi;
        this.isDebug = scriptConfig.isDebug;
        twSDK._initDebug();
    },
};

(async function () {
    await twSDK.init(scriptConfig);
    const scriptInfo = twSDK.scriptInfo();
    const isValidScreen = twSDK.checkValidLocation('screen');
    const isValidMode = twSDK.checkValidLocation('mode');
    const gameType = twSDK.getParameterByName('subtype');
    const totalIncomingAttacks = parseInt(game_data.player.incomings);
    const { worldConfig } = await fetchWorldConfig();

    (async function () {
        if (!totalIncomingAttacks) {
            UI.InfoMessage(twSDK.tt('It seems like you have no incomings рџ˜Ђ'));
            return;
        }

        if (isValidScreen && isValidMode && gameType === 'attacks') {
            const pagesToFetch = twSDK.getPagesToFetch();
            if (pagesToFetch.length) {
                twSDK.startProgressBar(pagesToFetch.length);
                await twSDK.getAll(
                    pagesToFetch,
                    function (index, data) {
                        twSDK.updateProgressBar(index, pagesToFetch.length);
                        const htmlDoc = jQuery.parseHTML(data);
                        const incomingRows = jQuery(htmlDoc).find('#incomings_table tbody tr.nowrap');
                        jQuery('#incomings_table tbody:last-child').append(incomingRows);
                        jQuery('#incomings_table tbody tr:not(".nowrap"):eq(1)')
                            .detach()
                            .appendTo('#incomings_table tbody:last-child');
                    },
                    function () {
                        initIncomingsOverview();
                    },
                    function (error) {
                        UI.ErrorMessage('Ошибка загрузки страницы входящих!');
                        console.error(`${scriptInfo} Error:`, error);
                    }
                );
            } else {
                initIncomingsOverview();
            }
        } else {
            UI.InfoMessage(twSDK.tt('Redirecting...'));
            twSDK.redirectTo('overview_villages&mode=incomings&subtype=attacks');
        }
    })();

    function initIncomingsOverview() {
        const incomings = collectIncomingsList();
        const processedIncomings = processIncomings(incomings);

        onInitHighlightPossibleNobles(processedIncomings);
        onInitFindUntaggedIncomings(processedIncomings);

        buildUI(processedIncomings);

        handleTagIncomings();
        handleOpSpotter(processedIncomings);
        handleFakeFinder(processedIncomings);
        handleToggleCombinations(processedIncomings);
        handleOwnVillageInfo(processedIncomings);
        handleFilterIncomings(processedIncomings);
        handleMarkDuplicates(processedIncomings);
        handleBacktimeFinder(processedIncomings);
    }

    function onInitHighlightPossibleNobles(processedIncomings) {
        const { landingTimes, incomingsObject } = processedIncomings;
        let foundPossibleNobleLandingTimes = [];
        let highlighted = 0;

        let attacksGap = worldConfig.config.commands?.attack_gap || 100;
        let maxNobleTravelDistance = worldConfig.config.snob.max_dist;

        landingTimes.forEach((landingTime, index) => {
            const prevLandingTime = landingTimes[index - 1];
            const nextLandingTime = landingTimes[index + 1];
            const currentLandingTimeMs = parseInt(landingTime.split(':')[3]);
            const prevLandingTimeMs = prevLandingTime ? parseInt(prevLandingTime.split(':')[3]) : currentLandingTimeMs;
            const nextLandingTimeMs = nextLandingTime ? parseInt(nextLandingTime.split(':')[3]) : currentLandingTimeMs;

            if (
                Math.abs(currentLandingTimeMs - nextLandingTimeMs) === attacksGap ||
                Math.abs(currentLandingTimeMs - prevLandingTimeMs) === attacksGap
            ) {
                foundPossibleNobleLandingTimes.push(landingTime);
            }
        });

        foundPossibleNobleLandingTimes.forEach((possibleNobleLandingTime) => {
            Object.values(incomingsObject).forEach((incoming) => {
                const { id, landingTime, distance } = incoming;
                if (
                    possibleNobleLandingTime === landingTime &&
                    parseFloat(distance) <= parseFloat(maxNobleTravelDistance)
                ) {
                    jQuery(`#incomings_table tr input[name="id_${id}"]`)
                        .parent()
                        .parent()
                        .addClass('ra-possible-noble');
                    highlighted++;
                }
            });
        });

        if (highlighted) {
            UI.SuccessMessage(twSDK.tt('Possible nobles have been found and highlighted!'));
        }
    }

    function onInitFindUntaggedIncomings(processedIncomings) {
        setTimeout(() => {
            const { incomingsObject } = processedIncomings;
            let untaggedIncomingsHaveBeenFound = false;

            Object.values(incomingsObject).forEach((incoming) => {
                if (incoming.label === twSDK.tt('Attack')) {
                    untaggedIncomingsHaveBeenFound = true;
                }
            });

            if (untaggedIncomingsHaveBeenFound) {
                UI.ErrorMessage(twSDK.tt('Untagged incomings have been found!'));
            }
        }, 1000);
    }

    function buildUI(processedIncomings) {
        const totalsHtml = buildTotalsHtml(processedIncomings);
        const opSpotterHtml = buildOpSpotterHtml(processedIncomings);
        const actionButtonsHtml = buildActionButtonsHtml();

        const content = `
            <div class="ra-mb15">
                <div class="ra-flex">
                    <div>${totalsHtml}</div>
                    <div>${opSpotterHtml}</div>
                </div>
            </div>
            <div class="ra-buttons">${actionButtonsHtml}</div>
        `;

        const customStyle = `
            .ra-flex { display: flex; flex-flow: row; gap: 15px; }
            .ra-flex div:nth-of-type(1) { width: 56%; }
            .ra-flex div:nth-of-type(2) { width: 46.5%; }
            .ra-textarea { height: 40px; }
            .ra-attack-types-table td { text-align: center; }
            .ra-op-spotter-chart { display: block; width: 100%; border: 2px solid #bd9c5a; }
            .ra-mr10 { margin-right: 10px; }
            .ra-player-item { display: inline-block; }
            .ra-reset-player-filter { color: #ff0000 !important; }
            .ra-input { display: block; width: 100%; height: auto; line-height: 1; padding: 5px; font-size: 14px; }
            .ra-possible-noble td { background-color: #ffe875 !important; }
            .ra-buttons { display: flex; flex-flow: row wrap; gap: 7px 5px; }
            @media (max-width: 480px) {
                .ra-flex div:nth-of-type(1) { display: block; width: 100%; }
                .ra-flex div:nth-of-type(2) { display: none; }
            }
        `;

        twSDK.renderBoxWidget(content, scriptConfig.scriptData.prefix, 'ra-incs-overview', customStyle);
    }

    function handleTagIncomings() {
        jQuery('#raMassTagBtn').on('click', function (e) {
            e.preventDefault();
            jQuery('#select_all').click();
            jQuery('[name="label"]').click();
        });

        if (jQuery('#raMassTagBtn').length) {
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    jQuery('#raMassTagBtn').trigger('click');
                }
            });
        }
    }

    function handleOpSpotter(processedIncomings) {
        jQuery('#raOpSpotterBtn').on('click', function (e) {
            e.preventDefault();
            const { arrivalTimesCount } = processedIncomings;
            const sortedArrivalTimesCount = Object.entries(arrivalTimesCount).sort((a, b) => b[1] - a[1]);

            const arrivalTimesTableRowsHtml = sortedArrivalTimesCount
                .map((arrivalTime) => `
                    <tr>
                        <td class="ra-tac">${arrivalTime[0].substring(1, arrivalTime[0].length - 1)}</td>
                        <td class="ra-tac">${arrivalTime[1]}</td>
                    </tr>
                `)
                .join('');

            const content = `
                <div class="ra-mb15 ra-table-container">
                    <table class="ra-table ra-table-v3" width="100%">
                        <tbody>${arrivalTimesTableRowsHtml}</tbody>
                    </table>
                </div>
            `;

            twSDK.renderFixedWidget(
                content,
                `${scriptConfig.scriptData.prefix}-op-spotter`,
                'ra-incomings-overview-op-spotter',
                '',
                '320px',
                twSDK.tt('OP Spotter')
            );
        });
    }

    function handleFakeFinder(processedIncomings) {
        jQuery('#raFakeFinderBtn').on('click', function (e) {
            e.preventDefault();
            const content = `
                <div class="ra-mb15">
                    <textarea class="ra-textarea" id="raFakeFinderCoords"></textarea>
                </div>
                <div class="ra-mb15">
                    <a href="javascript:void(0);" class="btn" id="raFakeFinderDoBtn">${twSDK.tt('Fake Finder')}</a>
                </div>
            `;
            const customStyle = `.ra-incomings-overview-fake-finder .ra-textarea { height: 80px; }`;

            twSDK.renderFixedWidget(
                content,
                `${scriptConfig.scriptData.prefix}-fake-finder`,
                'ra-incomings-overview-fake-finder',
                customStyle,
                '320px',
                twSDK.tt('Fake Finder')
            );

            jQuery('#raFakeFinderDoBtn').on('click', function (e) {
                e.preventDefault();
                const originCoordinates = jQuery('#raFakeFinderCoords').val().match(twSDK.coordsRegex);

                if (originCoordinates && originCoordinates.length) {
                    jQuery('#incomings_form input:checkbox').prop('checked', false);
                    const { incomingsGrouppedByAttackingVillages, incomingsObject } = processedIncomings;
                    const duplicateIncomings = mapToObject(incomingsGrouppedByAttackingVillages);
                    const mappedIncomings = mapToObject(incomingsObject);
                    let affectedRows = 0;

                    originCoordinates.forEach((originCoord) => {
                        Object.entries(duplicateIncomings).forEach(([coord, incomings]) => {
                            if (originCoord === coord) {
                                incomings.forEach((incomingId) => {
                                    const { containsNoble, attackType } = mappedIncomings[incomingId]['metadata'];
                                    if (!containsNoble && attackType !== 'attack_large.webp') {
                                        jQuery(`#incomings_table tr input[name="id_${incomingId}"]`).prop('checked', true);
                                        affectedRows++;
                                    }
                                });
                            }
                        });
                    });

                    UI.SuccessMessage(
                        affectedRows > 0
                            ? twSDK.tt('Fakes have been found and selected!')
                            : twSDK.tt('No fakes have been found!')
                    );
                } else {
                    UI.ErrorMessage(twSDK.tt('At least one coordinate is required!'));
                }
            });
        });
    }

    function handleToggleCombinations(processedIncomings) {
        jQuery('#raToggleCombinationsBtn').on('click', function (e) {
            e.preventDefault();
            const { uniqueAttackingVillages, uniqueDestinationVillages } = processedIncomings;
            const destinationVillagesHtml = Object.values(uniqueDestinationVillages).map(buildCombinationRowHtml).join('');
            const attackingVillagesHtml = Object.values(uniqueAttackingVillages).map(buildCombinationRowHtml).join('');

            const content = `
                <div class="ra-mb15 ra-table-container">
                    <div class="ra-flex">
                        <div>
                            <table class="ra-table ra-table-v3" width="100%">
                                <thead><tr><th colspan="2">${twSDK.tt('Destination Villages')}</th></tr></thead>
                                <tbody>${destinationVillagesHtml}</tbody>
                            </table>
                        </div>
                        <div>
                            <table class="ra-table ra-table-v3" width="100%">
                                <thead><tr><th colspan="2">${twSDK.tt('Origin Villages')}</th></tr></thead>
                                <tbody>${attackingVillagesHtml}</tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
            const customStyle = `
                .ra-incomings-overview-toggle-combinations .ra-table-v3 th,
                .ra-incomings-overview-toggle-combinations .ra-table-v3 td { text-align: center; }
            `;

            twSDK.renderFixedWidget(
                content,
                `${scriptConfig.scriptData.prefix}-toggle-combinations`,
                'ra-incomings-overview-toggle-combinations',
                customStyle,
                '540px',
                twSDK.tt('Toggle Combinations')
            );
        });
    }

    function handleOwnVillageInfo(processedIncomings) {
        jQuery('#raOwnVillageInfoBtn').on('click', function (e) {
            e.preventDefault();
            const { uniqueDestinationVillages } = processedIncomings;
            const content = `<div class="ra-mb15 ra-table-container">${buildOwnVillagesTableHtml(uniqueDestinationVillages)}</div>`;
            const customStyle = `.ra-own-villages-table th, .ra-own-villages-table td { text-align: center !important; }`;

            twSDK.renderFixedWidget(
                content,
                `${scriptConfig.scriptData.prefix}-own-villages-info`,
                'ra-incomings-overview-own-villages-info',
                customStyle,
                '1024px',
                twSDK.tt('Own Village Info')
            );

            jQuery('.ra-fetch-info-btn').on('click', function (e) {
                e.preventDefault();
                const villageId = jQuery(this).attr('data-village-id');

                jQuery.get(game_data.link_base_pure + `map&ajax=map_info&source=${villageId}&target=${villageId}&`)
                    .then((response) => {
                        const { units, buildings, mood, flag } = response;
                        const { wall, farm } = buildings;
                        const unitsCounts = Object.entries(units).map(([key, value]) => ({
                            unit: key,
                            count: parseInt(value.count.home) + parseInt(value.count.foreign),
                        }));

                        jQuery(`tr.village-id-${villageId} td.village-flag`).text(flag?.short_desc || 'Н/Д');
                        jQuery(`tr.village-id-${villageId} td.building-loyalty`).html(highlightLevel(mood, 'loyalty'));
                        jQuery(`tr.village-id-${villageId} td.ra-building-wall`).html(highlightLevel(wall, 'wall'));
                        jQuery(`tr.village-id-${villageId} td.ra-building-farm`).html(highlightLevel(farm, 'farm'));

                        unitsCounts.forEach(({ unit, count }) => {
                            jQuery(`tr.village-id-${villageId} td.unit-${unit}`).text(twSDK.formatAsNumber(count));
                        });
                    });
            });
        });
    }

    function handleFilterIncomings(processedIncomings) {
        jQuery('#raFilterIncomingsBtn').on('click', function (e) {
            e.preventDefault();
            const {
                landingTimes,
                uniqueAttackingPlayers,
                uniqueAttackingVillages,
                uniqueDestinationVillages,
                attackTypesFrequency,
            } = processedIncomings;

            const selectPlayerHtml = `
                <select id="raSelectPlayer" class="ra-input">
                    <option value="0">${twSDK.tt('All')}</option>
                    ${uniqueAttackingPlayers.map((p) => `<option value="${p.id}">${p.name} (${p.count})</option>`).join('')}
                </select>
            `;
            const selectAttackTypeHtml = `
                <select id="raSelectAttackType" class="ra-input">
                    <option value="0">${twSDK.tt('All')}</option>
                    ${Object.entries(attackTypesFrequency).map(([k, v]) => `<option value="${k}">${k.split('.')[0]} (${v})</option>`).join('')}
                </select>
            `;
            const selectOriginVillageHtml = `
                <select id="raSelectOriginVillage" class="ra-input">
                    <option value="0">${twSDK.tt('All')}</option>
                    ${uniqueAttackingVillages.map((v) => `<option value="${v.coord}">${v.coord} (${v.count})</option>`).join('')}
                </select>
            `;
            const selectDestinationVillageHtml = `
                <select id="raSelectDestinationVillage" class="ra-input">
                    <option value="0">${twSDK.tt('All')}</option>
                    ${uniqueDestinationVillages.map((v) => `<option value="${v.coord}">${v.coord} (${v.count})</option>`).join('')}
                </select>
            `;

            const content = `
                <div class="ra-mb15">
                    <div class="ra-grid ra-grid-4">
                        <div><label for="raSelectPlayer" class="ra-label">${twSDK.tt('Player')}</label>${selectPlayerHtml}</div>
                        <div><label for="raSelectAttackType" class="ra-label">${twSDK.tt('Attack type')}</label>${selectAttackTypeHtml}</div>
                        <div><label for="raSelectOriginVillage" class="ra-label">${twSDK.tt('Origin village')}</label>${selectOriginVillageHtml}</div>
                        <div><label for="raSelectDestinationVillage" class="ra-label">${twSDK.tt('Destination village')}</label>${selectDestinationVillageHtml}</div>
                    </div>
                </div>
                <div class="ra-mb15">
                    <div class="ra-grid ra-grid-2">
                        <div><label for="raStartTime" class="ra-label">${twSDK.tt('Start time')}</label><input type="text" class="ra-input" id="raStartTime" value="${getDate(landingTimes[0], 'start')}" /></div>
                        <div><label for="raEndTime" class="ra-label">${twSDK.tt('End time')}</label><input type="text" class="ra-input" id="raEndTime" value="${getDate(landingTimes.slice(-1)[0], 'end')}" /></div>
                    </div>
                </div>
                <div class="ra-mb15">
                    <a href="javascript:void(0);" class="btn" id="raFilterIncomingsDoBtn">${twSDK.tt('Filter Incomings')}</a>
                </div>
            `;
            const customStyle = `
                .ra-grid { display: grid; gap: 15px; }
                .ra-grid-2 { grid-template-columns: 1fr 1fr; }
                .ra-grid-4 { grid-template-columns: 1fr 1fr 1fr 1fr; }
                .ra-label { display: block; width: 100%; margin-bottom: 5px; font-weight: 600; }
                tr.ra-filtered-incoming td { background-color: red !important; }
            `;

            twSDK.renderFixedWidget(
                content,
                `${scriptConfig.scriptData.prefix}-filter-incomings`,
                'ra-incomings-overview-filter-incomings',
                customStyle,
                '768px',
                twSDK.tt('Filter Incomings')
            );

            handleDoFilterIncomings(processedIncomings);
        });
    }

    function handleDoFilterIncomings(processedIncomings) {
        jQuery('#raFilterIncomingsDoBtn').on('click', function (e) {
            e.preventDefault();
            jQuery('#incomings_table tr').removeClass('ra-filtered-incoming');

            const chosenPlayer = jQuery('#raSelectPlayer').val();
            const chosenAttackType = jQuery('#raSelectAttackType').val();
            const chosenOriginVillage = jQuery('#raSelectOriginVillage').val();
            const chosenDestinationVillage = jQuery('#raSelectDestinationVillage').val();
            const chosenStartTime = jQuery('#raStartTime').val();
            const chosenEndTime = jQuery('#raEndTime').val();

            const {
                incomingsGrouppedByPlayer,
                incomingsGrouppedByDestinationVillages,
                incomingsGrouppedByAttackingVillages,
                incomingsGrouppedByType,
                incomingsObject,
                incomingIds,
            } = processedIncomings;

            let incomingsByChosenPlayer = incomingsGrouppedByPlayer[chosenPlayer] ?? [...incomingIds];
            let incomingsForChosenAttackType = incomingsGrouppedByType[chosenAttackType] ?? [...incomingIds];
            let incomingsFromChosenOriginVillage = incomingsGrouppedByAttackingVillages[chosenOriginVillage] ?? [...incomingIds];
            let incomingsOnChosenDestinationVillage = incomingsGrouppedByDestinationVillages[chosenDestinationVillage] ?? [...incomingIds];

            let filteredIncomingsByLandingTime = Object.values(incomingsObject)
                .filter((incoming) => {
                    const landingTimeObject = new Date(getDate(incoming.landingTime, 'full'));
                    return landingTimeObject >= new Date(chosenStartTime) && landingTimeObject <= new Date(chosenEndTime);
                })
                .map((incoming) => incoming.id);

            const filteredIncomings = twSDK.arraysIntersection(
                incomingsByChosenPlayer,
                incomingsForChosenAttackType,
                incomingsFromChosenOriginVillage,
                incomingsOnChosenDestinationVillage,
                filteredIncomingsByLandingTime
            );

            if (filteredIncomings.length) {
                filteredIncomings.forEach((incomingId) => {
                    jQuery(`#incomings_table tr input[name="id_${incomingId}"]`).parent().parent().addClass('ra-filtered-incoming');
                });
            } else {
                UI.ErrorMessage(twSDK.tt('No incoming found that could fulfill all the criteria!'));
            }
        });
    }

    function handleMarkDuplicates(processedIncomings) {
        jQuery('#raMarkDuplicatesBtn').on('click', function (e) {
            e.preventDefault();
            const { incomingsObject, incomingsGrouppedByAttackingVillages } = processedIncomings;
            const duplicateIncomings = mapToObject(incomingsGrouppedByAttackingVillages);
            const incomingsMappedObject = mapToObject(incomingsObject);
            const incomingsToBeRenamed = [];

            Object.values(duplicateIncomings).forEach((incomings) => {
                incomings.forEach((incomingId, index) => {
                    let name = incomingsMappedObject[incomingId].label.split('AS:')[0].trim();
                    name = `${name} AS:${index + 1}/${incomings.length}`;
                    incomingsToBeRenamed.push({ id: incomingId, label: name });
                });
            });

            incomingsToBeRenamed.forEach((item, index) => {
                setTimeout(function () {
                    jQuery('span.quickedit[data-id="' + item.id + '"]').find('.rename-icon').click();
                    jQuery('span.quickedit[data-id="' + item.id + '"]').find('input[type=text]').val(item.label);
                    jQuery('span.quickedit[data-id="' + item.id + '"]').find('input[type=button]').click();
                    UI.InfoMessage(`${index + 1}/${incomingsToBeRenamed.length}`);
                }, 160 * index);
            });
        });
    }

    function handleBacktimeFinder(processedIncomings) {
        jQuery('#raBacktimeFinderBtn').on('click', async function (e) {
            e.preventDefault();
            const { incomingsObject } = processedIncomings;
            const commands = await fetchCommandsPage();
            const foundBacktimes = [];

            if (!commands.length) {
                UI.InfoMessage(twSDK.tt('No returning commands found!'));
                return;
            }

            commands.forEach((command) => {
                Object.values(incomingsObject).forEach((incoming) => {
                    if (incoming.destination.coord === command.origin) {
                        const gap = getLandingTime(incoming.landingTime).getTime() / 1000 - getLandingTime(command.returnTime).getTime() / 1000;
                        if (gap <= BACKTIME_GAP && gap >= 0) {
                            foundBacktimes.push({
                                landingTime: incoming.landingTime,
                                destination: incoming.destination,
                                returnTime: command.returnTime,
                                gapBetweenTimes: gap,
                                returnAmount: command.farmSpace,
                            });
                        }
                    }
                });
            });

            if (!foundBacktimes.length) {
                UI.InfoMessage(twSDK.tt('No backtime was found!'));
                return;
            }

            twSDK.renderFixedWidget(
                `<div class="ra-mb15">${buildBackTimesTableHtml(foundBacktimes)}</div>`,
                `${scriptConfig.scriptData.prefix}-backtime-finder`,
                'ra-incomings-overview-backtime-finder',
                `.ra-incomings-overview-backtime-finder th, .ra-incomings-overview-backtime-finder td { text-align: center !important; }`,
                '768px',
                twSDK.tt('Backtime Finder')
            );
        });
    }

    function buildTotalsHtml(processedIncomings) {
        const { uniqueAttackingPlayers, uniqueAttackingVillages, uniqueDestinationVillages, attackTypesFrequency } = processedIncomings;
        const uniqueAttackingPlayersHtml = uniqueAttackingPlayers
            .map((p) => `<span class="ra-mr10 ra-player-item"><a href="/game.php?screen=info_player&id=${p.id}" target="_blank" rel="noopener referrer">${p.name}</a> <b>(${p.count})</b></span>`)
            .join('');

        return `
            <table class="ra-table ra-table-v3" width="100%">
                <tbody>
                    <tr><td width="40%"><b>${twSDK.tt('Total Incomings')}</b></td><td>${twSDK.formatAsNumber(totalIncomingAttacks)}</td></tr>
                    <tr><td width="40%"><b>${twSDK.tt('Attacking Players')} (${uniqueAttackingPlayers.length})</b></td><td>${uniqueAttackingPlayersHtml}</td></tr>
                    <tr><td width="40%"><b>${twSDK.tt('Destination Villages')} (${uniqueDestinationVillages.length})</b></td><td><textarea class="ra-textarea">${uniqueDestinationVillages.map((v) => v.coord).join(' ')}</textarea></td></tr>
                    <tr><td width="40%"><b>${twSDK.tt('Origin Villages')} (${uniqueAttackingVillages.length})</b></td><td><textarea class="ra-textarea">${uniqueAttackingVillages.map((v) => v.coord).join(' ')}</textarea></td></tr>
                    <tr><td width="40%"><b>${twSDK.tt('Attack Types')}</b></td><td>${buildAttackTypesTableHtml(attackTypesFrequency)}</td></tr>
                </tbody>
            </table>
        `;
    }

    function buildCombinationRowHtml(village) {
        return `
            <tr>
                <td><a href="/game.php?screen=info_village&id=${village.id}" target="_blank" rel="noopener noreferrer">${village.coord}</a></td>
                <td>${village.count}</td>
            </tr>
        `;
    }

    function buildAttackTypesTableHtml(attackTypesFrequency) {
        const icons = ['snob.webp', 'attack_large.webp', 'attack_medium.webp', 'attack_small.webp', 'attack.webp'];
        return `
            <table width="100%" class="ra-table ra-attack-types-table">
                <tbody>
                    ${icons.map((icon) => `
                        <tr>
                            <td><img src="/graphic/command/${icon}" /></td>
                            <td>${attackTypesFrequency[icon] ?? 0}/${totalIncomingAttacks}</td>
                            <td>${twSDK.calculatePercentages(attackTypesFrequency[icon], totalIncomingAttacks)}%</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    function buildOpSpotterHtml(processedIncomings) {
        const { arrivalTimesCount } = processedIncomings;
        const chartOptions = encodeURIComponent(
            `{"type":"bar","data":{"labels":[${Object.keys(arrivalTimesCount)}],"datasets":[{"label":"${twSDK.tt('OP Spotter')}","data":[${Object.values(arrivalTimesCount)}]}]}}`
        );
        return `<img class="ra-op-spotter-chart" src="https://quickchart.io/chart?bkg=white&c=${chartOptions}" />`;
    }

    function buildActionButtonsHtml() {
        return `
            <a href="javascript:void(0);" class="btn" id="raMassTagBtn">${twSDK.tt('Tag Incomings')}</a>
            <a href="javascript:void(0);" class="btn" id="raOpSpotterBtn">${twSDK.tt('OP Spotter')}</a>
            <a href="javascript:void(0);" class="btn" id="raFakeFinderBtn">${twSDK.tt('Fake Finder')}</a>
            <a href="javascript:void(0);" class="btn" id="raToggleCombinationsBtn">${twSDK.tt('Toggle Combinations')}</a>
            <a href="javascript:void(0);" class="btn" id="raOwnVillageInfoBtn">${twSDK.tt('Own Village Info')}</a>
            <a href="javascript:void(0);" class="btn" id="raFilterIncomingsBtn">${twSDK.tt('Filter Incomings')}</a>
            <a href="javascript:void(0);" class="btn" id="raMarkDuplicatesBtn">${twSDK.tt('Mark Duplicates')}</a>
            <a href="javascript:void(0);" class="btn" id="raBacktimeFinderBtn">${twSDK.tt('Backtime Finder')}</a>
        `;
    }

    function buildOwnVillagesTableHtml(villages) {
        let thVillageUnits = '';
        let tdVillageUnits = '';
        game_data.units.forEach((unit) => {
            if (unit !== 'militia') {
                thVillageUnits += `<th><img src="/graphic/unit/unit_${unit}.webp"></th>`;
                tdVillageUnits += `<td class="unit-${unit}"></td>`;
            }
        });

        let html = `
            <table class="ra-table ra-table-v3 ra-own-villages-table" width="100%">
                <thead>
                    <tr>
                        <th>${twSDK.tt('Overview')}</th>
                        <th>${twSDK.tt('Village')}</th>
                        <th>${twSDK.tt('Support')}</th>
                        <th>${twSDK.tt('Fetch')}</th>
                        <th><span class="icon header flags"></span></th>
                        <th><img src="/graphic/buildings/snob.webp"></th>
                        <th><img src="/graphic/buildings/wall.webp"></th>
                        <th><img src="/graphic/buildings/farm.webp"></th>
                        ${thVillageUnits}
                    </tr>
                </thead>
                <tbody>
        `;

        villages.forEach(({ id, coord, count }) => {
            html += `
                <tr class="village-id-${id}">
                    <td><a href="/game.php?village=${id}&screen=overview" target="_blank" rel="noopener noreferrer">${coord}</a> (${count})</td>
                    <td><a href="${game_data.link_base_pure}info_village&id=${id}" target="_blank" rel="noopener noreferrer">${coord}</a></td>
                    <td><a href="${game_data.link_base_pure}place&mode=call&target=${id}&village=${id}" class="btn ra-ask-support-btn" target="_blank" rel="noopener noreferrer">${twSDK.tt('Support')}</a></td>
                    <td><a href="javascript:void(0);" class="ra-fetch-info-btn btn" data-village-id="${id}">${twSDK.tt('Fetch')}</a></td>
                    <td class="village-flag"></td>
                    <td class="building-loyalty"></td>
                    <td class="ra-building-wall"></td>
                    <td class="ra-building-farm"></td>
                    ${tdVillageUnits}
                </tr>
            `;
        });

        return html + `</tbody></table>`;
    }

    function buildBackTimesTableHtml(backtimes) {
        return `
            <table class="ra-table ra-table-v3" width="100%">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>${twSDK.tt('Village')}</th>
                        <th>${twSDK.tt('Return Time')}</th>
                        <th>${twSDK.tt('Landing Time')}</th>
                        <th>${twSDK.tt('Gap')}</th>
                        <th>${twSDK.tt('Type')}</th>
                    </tr>
                </thead>
                <tbody>
                    ${backtimes.map((b, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td><a href="/game.php?village=${b.destination.id}&screen=overview" target="_blank" rel="noopener noreferrer">${b.destination.coord}</a></td>
                            <td>${b.returnTime}</td>
                            <td>${b.landingTime}</td>
                            <td>${b.gapBetweenTimes}s</td>
                            <td>${b.returnAmount > 5000 ? twSDK.tt('Nuke') : twSDK.tt('Fang/Fake')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    function collectIncomingsList() {
        const incomingsMap = new Map();
        jQuery('#incomings_table tbody tr.nowrap').each((_, incoming) => {
            const incomingId = parseInt(jQuery(incoming).find('span.quickedit').attr('data-id'));
            const attackType = jQuery(incoming).find('td:eq(0) img').attr('src').split('/').pop().split('#')[0].split('?')[0];
            const secondImg = jQuery(incoming).find('td:eq(0) img:eq(1)').attr('src');
            const containsNoble = Boolean(secondImg && secondImg.split('/').pop().split('#')[0].split('?')[0] === 'snob.webp');

            incomingsMap.set(incomingId, {
                id: incomingId,
                label: jQuery(incoming).find('span.quickedit-label').text().trim(),
                attacker: {
                    id: parseInt(jQuery(incoming).find('td:eq(3) a').attr('href').split('id=')[1]),
                    name: jQuery(incoming).find('td:eq(3)').text().trim(),
                },
                destination: {
                    id: parseInt(jQuery(incoming).find('td:eq(1) a').attr('href').split('village=')[1]),
                    coord: jQuery(incoming).find('td:eq(1)').text().match(twSDK.coordsRegex)[0],
                },
                origin: {
                    id: parseInt(jQuery(incoming).find('td:eq(2) a').attr('href').split('id=')[1]),
                    coord: jQuery(incoming).find('td:eq(2)').text().match(twSDK.coordsRegex)[0],
                },
                landingTime: twSDK.getTimeFromString(jQuery(incoming).find('td:eq(5)').text().trim()),
                arrivesIn: jQuery(incoming).find('td:eq(6)').text().trim(),
                distance: jQuery(incoming).find('td:eq(4)').text().trim(),
                metadata: { attackType, containsNoble },
            });
        });
        return incomingsMap;
    }

    function processIncomings(incomingsObject) {
        const attackingPlayers = [];
        const attackingVillages = [];
        const destinationVillages = [];
        const landingTimes = [];
        const incomingTypes = [];
        const arrivals = [];
        const incomingIds = [];

        const incomings = Array.from(incomingsObject.values());
        incomings.forEach((inc) => {
            let metadata = inc.metadata.containsNoble ? { ...inc.metadata, attackType: 'snob.webp' } : inc.metadata;
            attackingPlayers.push(inc.attacker);
            attackingVillages.push(inc.origin);
            destinationVillages.push(inc.destination);
            landingTimes.push(inc.landingTime);
            incomingTypes.push(metadata);
            arrivals.push(inc.arrivesIn);
            incomingIds.push(inc.id);
        });

        landingTimes.sort(compareDates);

        let uniqueAttackingPlayers = twSDK.removeDuplicateObjectsFromArray(attackingPlayers, 'name');
        let uniqueAttackingVillages = twSDK.removeDuplicateObjectsFromArray(attackingVillages, 'id');
        let uniqueDestinationVillages = twSDK.removeDuplicateObjectsFromArray(destinationVillages, 'id');

        const attackingPlayersFrequency = twSDK.frequencyCounter(attackingPlayers.map((p) => p.name));
        const attackingVillagesFrequency = twSDK.frequencyCounter(attackingVillages.map((v) => v.id));
        const destinationVillagesFrequency = twSDK.frequencyCounter(destinationVillages.map((v) => v.id));
        const attackTypesFrequency = twSDK.frequencyCounter(incomingTypes.map((m) => m.attackType));

        const incomingsGrouppedByPlayer = groupIncomingsByPlayer(incomings, uniqueAttackingPlayers);
        const incomingsGrouppedByAttackingVillages = groupIncomingsByVillage(incomings, attackingVillages, 'origin');
        const incomingsGrouppedByDestinationVillages = groupIncomingsByVillage(incomings, destinationVillages, 'destination');
        const incomingsGrouppedByType = groupIncomingsByType(incomings, incomingTypes);
        const arrivalTimesCount = twSDK.frequencyCounter(getArrivalTimes(sortHours(arrivals)));

        uniqueAttackingPlayers = uniqueAttackingPlayers.map((p) => ({ ...p, count: attackingPlayersFrequency[p.name] })).sort((a, b) => b.count - a.count);
        uniqueAttackingVillages = uniqueAttackingVillages.map((v) => ({ ...v, count: attackingVillagesFrequency[v.id] })).sort((a, b) => b.count - a.count);
        uniqueDestinationVillages = uniqueDestinationVillages.map((v) => ({ ...v, count: destinationVillagesFrequency[v.id] })).sort((a, b) => b.count - a.count);

        return {
            landingTimes,
            incomingTypes,
            uniqueAttackingPlayers,
            uniqueAttackingVillages,
            uniqueDestinationVillages,
            attackTypesFrequency,
            incomingsGrouppedByPlayer,
            incomingsGrouppedByDestinationVillages,
            incomingsGrouppedByAttackingVillages,
            incomingsGrouppedByType,
            arrivals,
            arrivalTimesCount,
            incomingsObject,
            incomingIds,
        };
    }

    function groupIncomingsByPlayer(incomings, attackingPlayers) {
        const map = new Map();
        attackingPlayers.forEach((p) => {
            map.set(p.id, incomings.filter((inc) => inc.attacker.id === p.id).map((inc) => inc.id));
        });
        return map;
    }

    function groupIncomingsByVillage(incomings, villages, type) {
        const map = new Map();
        villages.forEach((v) => {
            const list = [];
            incomings.forEach((inc) => {
                if (type === 'origin' && v.id === inc.origin.id) {
                    list.push(inc.id);
                    map.set(inc.origin.coord, list);
                } else if (type === 'destination' && v.id === inc.destination.id) {
                    list.push(inc.id);
                    map.set(inc.destination.coord, list);
                }
            });
        });
        return map;
    }

    function groupIncomingsByType(incomings, incomingTypes) {
        const map = new Map();
        incomingTypes.forEach(({ attackType }) => {
            const list = incomings
                .filter((inc) => inc.metadata.attackType === attackType || (inc.metadata.containsNoble && attackType === 'snob.webp'))
                .map((inc) => inc.id);
            map.set(attackType, list);
        });
        return map;
    }

    function getArrivalTimes(arrivals) {
        const serverNow = twSDK.getServerDateTimeObject();
        return arrivals.map((arrival) => {
            const [h, m, s] = arrival.split(':');
            const dt = new Date(serverNow.getTime() + (+h * 3600 + +m * 60 + +s) * 1000);
            const month = String(dt.getMonth() + 1).padStart(2, '0');
            const hour = String(dt.getHours()).padStart(2, '0');
            return `"${dt.getDate()}/${month} ${hour}H"`;
        });
    }

    function highlightLevel(level, type) {
        if (type === 'wall' && level != 20) return `<span><b>${level}</b></span>`;
        if (type === 'loyalty') {
            if (level <= 35) return `<span style="color:#ff0000;"><b>${level}</b></span>`;
            if (level <= 70) return `<span style="color:#ff6f00;"><b>${level}</b></span>`;
        }
        if (type === 'farm' && level < 30) return `<span style="color:#ff6f00;"><b>${level}</b></span>`;
        return level;
    }

    function getDate(landingTime, type) {
        const [date, time] = landingTime.split(' ');
        const [day, month, year] = date.split('/');
        const [hour, minutes] = time.split(':');
        if (type === 'start') return `${year}-${month}-${day} 00:00`;
        if (type === 'end') return `${year}-${month}-${day} 23:59`;
        if (type === 'full') return `${year}-${month}-${day}T${hour}:${minutes}`;
        return '';
    }

    function mapToObject(map) {
        const obj = {};
        for (const [k, v] of map) obj[k] = v;
        return obj;
    }

    function compareDates(a, b) {
        return new Date(a.replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$2/$1/$3')) - new Date(b.replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$2/$1/$3'));
    }

    function sortHours(arr) {
        return arr.sort((a, b) => {
            const [ha, ma, sa] = a.split(':').map(Number);
            const [hb, mb, sb] = b.split(':').map(Number);
            return ha !== hb ? ha - hb : ma !== mb ? ma - mb : sa - sb;
        });
    }

    function getLandingTime(landingTime) {
        const [dayStr, hourStr] = landingTime.split(' ');
        const [day, month, year] = dayStr.split('/');
        const [h, m, s] = hourStr.split(':');
        return new Date(`${year}-${month}-${day} ${h}:${m}:${s}`);
    }

    async function fetchCommandsPage() {
        const url = game_data.link_base_pure + `overview_villages&mode=commands&type=return&group=0&page=-1${twSDK.sitterId}`;
        const commands = [];

        await jQuery.get(url, function (data) {
            const tableRows = jQuery(jQuery.parseHTML(data)).find('#commands_table .nowrap');
            tableRows.each(function () {
                const originMatch = jQuery(this).find('td:eq(1)').text().match(twSDK.coordsRegex);
                if (!originMatch) return;
                const origin = originMatch[0];
                const arrivalTime = jQuery(this).find('td:eq(2)').text().trim();
                const units = {};
                let totalFarmSpace = 0;

                jQuery(this).find('td.unit-item').each(function (idx) {
                    const unitName = twSDK.units[idx];
                    const count = parseInt(jQuery(this).text().trim(), 10) || 0;
                    units[unitName] = count;
                    totalFarmSpace += count * (twSDK.unitsFarmSpace[unitName] || 0);
                });

                if (totalFarmSpace > RETURNING_TROOPS_SIZE) {
                    commands.push({
                        origin,
                        returnTime: twSDK.getTimeFromString(arrivalTime),
                        units,
                        farmSpace: totalFarmSpace,
                    });
                }
            });
        });

        return commands;
    }

    async function fetchWorldConfig() {
        try {
            return { worldConfig: await twSDK.getWorldConfig() };
        } catch (error) {
            UI.ErrorMessage(String(error));
            console.error(`${scriptInfo} Error:`, error);
            return { worldConfig: { config: { commands: { attack_gap: 100 }, snob: { max_dist: 70 } } } };
        }
    }
})();
