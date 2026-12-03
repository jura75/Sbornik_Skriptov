javascript:(function(){
    let win = document.getElementById('mailGeneratorWin');
    if(win) { win.style.display = 'block'; return; }

    win = document.createElement('div');
    win.id = 'mailGeneratorWin';
    win.style = 'position:fixed;top:20px;left:20px;z-index:999999;background:#f0e2be;padding:15px;border:3px solid #603000;border-radius:8px;width:600px;box-shadow:0 0 10px #000;';
    win.innerHTML = '<h3>Генератор писем (Авто-отправка)</h3>' +
        '<textarea id="templateTxt" placeholder="Шаблон..." style="width:100%;height:80px;">[spoiler=План атак]\n[b]Время прихода 22.05.26 в офф 07.59.59 дворы в 08.00.00[/b]\n</textarea><br>' +
        '<textarea id="dataTxt" placeholder="Вставьте данные..." style="width:100%;height:120px;"></textarea><br>' +
        '<button id="genBtn" style="padding:10px;background:#603000;color:white;cursor:pointer;">Сгенерировать список</button>' +
        '<button id="massSendBtn" style="padding:10px;margin-left:10px;background:red;color:white;cursor:pointer;">Разослать и отправить всем</button>' +
        '<button id="closeBtn" style="padding:10px;margin-left:10px;cursor:pointer;">Закрыть</button>' +
        '<div id="results" style="margin-top:15px;max-height:200px;overflow-y:auto;"></div>';
    document.body.appendChild(win);

    document.getElementById('closeBtn').onclick = () => win.style.display = 'none';

    function getPlayerData() {
        let lines = document.getElementById('dataTxt').value.split('\n');
        let template = document.getElementById('templateTxt').value;
        let players = {};
        lines.forEach(line => {
            if(!line.trim()) return;
            let nick = "";
            if (line.includes('[|]')) nick = line.split('[|]')[1].trim();
            else if (line.includes('\t')) nick = line.split('\t')[1].trim();
            else return;
            
            if(!players[nick]) players[nick] = [];
            players[nick].push(line);
        });
        return { players, template };
    }

    document.getElementById('genBtn').onclick = () => {
        let { players, template } = getPlayerData();
        let res = document.getElementById('results');
        res.innerHTML = '';
        Object.keys(players).forEach(nick => {
            let div = document.createElement('div');
            div.style = "border-bottom:1px solid #603000; padding:5px; display:flex; justify-content:space-between; align-items:center;";
            div.innerHTML = `<b>${nick}</b> (${players[nick].length} атак) <button style="cursor:pointer;background:#603000;color:white;border:none;padding:3px 8px;border-radius:3px;">Письмо</button>`;
            div.querySelector('button').onclick = () => sendLetter(nick, players[nick].join('\n'), template, false);
            res.appendChild(div);
        });
    };

    document.getElementById('massSendBtn').onclick = () => {
        let { players, template } = getPlayerData();
        let keys = Object.keys(players);
        let i = 0;
        function sendNext() {
            if(i >= keys.length) { alert("Все письма успешно отправлены!"); return; }
            let nick = keys[i];
            sendLetter(nick, players[nick].join('\n'), template, true);
            i++;
            setTimeout(sendNext, 4000);
        }
        sendNext();
    };

    function sendLetter(nick, data, template, autoSubmit = false) {
        let fullContent = template + "\n[code]\n[table][**]ID[||]Ник[||]Тип атаки[||]вид[||]откуда[||]куда[||]время отправки[||]время прихода[||]ссылка[/**]\n" + data + "\n[/table]\n[/code][/spoiler]";
        
        let cleanNick = nick.replace(/\[player\]/gi, '').replace(/\[\/player\]/gi, '').trim();
        let mailWin = window.open(window.location.origin + '/game.php?screen=mail&mode=new', '_blank');
        
        if (!mailWin) {
            alert("Браузер заблокировал открытие вкладки! Разрешите всплывающие окна.");
            return;
        }

        let timer = setInterval(() => {
            if(!mailWin || mailWin.closed) { clearInterval(timer); return; }
            try {
                let doc = mailWin.document;
                let to = doc.querySelector('input[name="to"]');
                let sub = doc.querySelector('input[name="subject"]');
                let txt = doc.querySelector('textarea[name="text"]');
                
                if(to && sub && txt) {
                    to.value = cleanNick;
                    sub.value = "План атак";
                    txt.value = fullContent;
                    [to, sub, txt].forEach(el => el.dispatchEvent(new Event('input', { bubbles: true })));
                    
                    clearInterval(timer);

                    if (autoSubmit) {
                        setTimeout(() => {
                            try {
                                let sendBtn = doc.querySelector('input[name="send"]');
                                if (sendBtn) {
                                    sendBtn.click();
                                }
                            } catch(err) {}
                        }, 800);
                    }
                }
            } catch(e) {}
        }, 500);
    }
})();
