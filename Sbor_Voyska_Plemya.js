javascript:(function(){
    var server = window.location.protocol + "//" + window.location.host + "/";
    var unitsData = [];
    var closedData = "";
    var unitoption = {};
    var url = new URL(window.location.href);
    var params = url.searchParams;
    var sitter = params.get("t") ? "t="+params.get("t")+"&" : "";
    var mode = params.get("mode");

    if(params.get("screen") == "ally") {
        if($("[name='player_id']").length) {
            $("[name='player_id'] option:enabled").each(function(){ unitoption[$(this).text()] = ($(this).val()); });
            $("#ally_content").html("Загрузка данных...");
            getData(unitoption);
        } else { alert("Нет списка игроков"); }
    } else { alert("Перейдите в обзор войск"); }

    function getData(dict){
        var i=0, _index=0;
        for(var key in dict) {
            i++;
            (function(value, key){
                setTimeout(function(){
                    $.get(server+"game.php?"+sitter+"screen=ally&mode="+mode+"&player_id="+value, function(data) {
                        _index++;
                        var el = document.createElement('html');
                        el.innerHTML = data;
                        var table = el.getElementsByClassName("w100")[0].parentNode.getElementsByTagName("table")[0];
                        var trows = table.rows;
                        for(var j=1; j<trows.length; ++j){
                            var cells = trows[j].cells;
                            var coords = cells[0].innerText.match(/\d+\|\d+/)[0];
                            var pts = cells[1].innerText.trim();
                            
                            // Расчет типа
                            var spear = parseInt(cells[2].innerText.replace(/\./g, '')) || 0;
                            var axe = parseInt(cells[4].innerText.replace(/\./g, '')) || 0;
                            var type = (spear > axe) ? "дефф" : "офф";

                            var trow = "<tr><td>" + key + "</td><td>" + coords + "</td><td>" + pts + "</td>";
                            for(var k=2; k<15; k++) trow += "<td>" + cells[k].innerText.trim() + "</td>";
                            trow += "<td>" + type + "</td></tr>";
                            unitsData.push(trow);
                        }
                        if(Object.keys(dict).length == _index) createView();
                    });
                }, 300*i);
            })(dict[key], key);
        }
    }

    function createView(){
        var thead = '<tr><th>Игрок</th><th>Координаты</th><th>Очки</th><th>Копья</th><th>Мечи</th><th>Топоры</th><th>Луки</th><th>Лаз</th><th>ЛК</th><th>КЛ</th><th>ТК</th><th>Таран</th><th>Каты</th><th>Пал</th><th>Двор</th><th>Ополч</th><th>Тип</th></tr>';
        $("#ally_content").html('<table class="vis w100"><tbody>' + thead + unitsData.join("") + '</tbody></table>');
    }
})();
