// ==UserScript==
// @name         ДС-Координаты (DSSelectVillages)
// @namespace    https://www.innogames.com/
// @version      1.0
// @description  Выбор деревень на карте с выводом координат в BB-кодах и со счётчиком.
// @match        https://*.voynaplemyon.com/game.php*
// @match        https://*.tribalwars.net/game.php*
// @match        https://*.voynamisli.ru/game.php*
// @match        https://*.plemiona.pl/game.php*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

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
})();
