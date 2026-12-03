javascript:(function(){
    let win = document.getElementById('workbenchParser');
    if(win) { win.style.display = 'block'; return; }

    win = document.createElement('div');
    win.id = 'workbenchParser';
    win.style = 'position:fixed;top:50px;left:50px;z-index:999999;background:#f0e2be;padding:15px;border:3px solid #603000;border-radius:8px;width:600px;box-shadow:0 0 10px #000;max-height:85vh;overflow-y:auto;';
    win.innerHTML = '<h3>Генератор фейков (Прямая авто-отправка)</h3>' +
        '<button id="loadFromPage" style="cursor:pointer;padding:5px;">Считать игроков из списка племени</button><br>' +
        '<textarea id="coords" placeholder="Координаты (через пробел)" style="width:100%;height:50px;margin-top:8px;"></textarea>' +
        '<textarea id="greetingTxt" placeholder="Приветствие / текст от себя (будет в начале письма)..." style="width:100%;height:50px;margin-top:8px;">Привет! Вот твой план атак/фейков, распределенный по списку:</textarea>' +
        '<div style="margin-top:8px;">Кол-во атак на игрока: <input type="number" id="globalCount" value="5" style="width:50px;"></div>' +
        '<textarea id="players" placeholder="Игроки появятся здесь" style="width:100%;height:60px;margin-top:8px;"></textarea>' +
        '<div style="margin-top:8px;">' +
            '<button id="runBtn" style="background:#603000;color:white;padding:6px 12px;cursor:pointer;">Сгенерировать список</button>' +
            '<button id="massSendBtn" style="margin-left:5px;background:red;color:white;padding:6px 12px;cursor:pointer;display:none;">Разослать и отправить всем</button>' +
            '<button id="closeBtn" style="margin-left:5px;padding:6px 12px;cursor:pointer;">Закрыть</button>' +
        '</div>' +
        '<div id="results" style="margin-top:15px;max-height:200px;overflow-y:auto;border-top:1px solid #603000;padding-top:5px;"></div>';
    document.body.appendChild(win);

    document.getElementById('closeBtn').onclick = () => win.style.display = 'none';

    document.getElementById('loadFromPage').onclick = () => {
        let names = [];
        let tables = document.querySelectorAll('table');
        let found = false;
        tables.forEach(table => {
            let text = table.innerText;
            if (text.includes('Имя') && text.includes('Очки') && text.includes('Деревни')) {
                table.querySelectorAll('a[href*="screen=info_player"]').forEach(el => {
                    let name = el.innerText.trim();
                    let lowerName = name.toLowerCase();
                    if (name && lowerName !== 'профиль' && !names.includes(name)) {
                        names.push(name);
                    }
                });
                found = true;
            }
        });
        if (found && names.length > 0) document.getElementById('players').value = names.join('; ');
        else alert('Таблица участников не найдена. Убедитесь, что вы на странице обзора племени.');
    };

    let generatedMails = [];

    document.getElementById('runBtn').onclick = () => {
        let coordList = document.getElementById('coords').value.match(/\d{1,3}\|\d{1,3}/g);
        if (!coordList) { alert('Введите координаты!'); return; }
        let playerCount = parseInt(document.getElementById('globalCount').value) || 5;
        let playerList = document.getElementById('players').value.split(/[;\n]+/).map(p => p.trim()).filter(p => p);
        let greeting = document.getElementById('greetingTxt').value.trim();
        
        let resContainer = document.getElementById('results');
        resContainer.innerHTML = '';
        generatedMails = [];

        let coordIndex = 0;

        playerList.forEach((pName) => {
            let pContent = greeting + "\n\n[spoiler=План фейков]\n";
            for(let i = 0; i < playerCount; i++) {
                let currentCoord = coordList[coordIndex % coordList.length];
                pContent += `${i+1}. ${currentCoord}\n`;
                coordIndex++;
            }
            pContent += `[/spoiler]`;

            generatedMails.push({ name: pName, content: pContent });

            let div = document.createElement('div');
            div.style = "border-bottom:1px solid #603000; padding:6px; display:flex; justify-content:space-between; align-items:center;";
            div.innerHTML = `<span><b>${pName}</b> (${playerCount} атак)</span> <button style="cursor:pointer;background:#603000;color:white;border:none;padding:3px 8px;border-radius:3px;">Письмо</button>`;
            
            div.querySelector('button').onclick = () => sendLetter(pName, pContent, false);
            resContainer.appendChild(div);
        });

        if(generatedMails.length > 0) {
            document.getElementById('massSendBtn').style.display = 'inline-block';
            alert(`Успешно распределено по ${playerCount} атак для ${playerList.length} игроков!`);
        } else {
            alert('Не удалось найти игроков. Проверьте список.');
        }
    };

    function sendLetter(nick, content, autoSubmit = false) {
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
                    sub.value = "План фейков";
                    txt.value = content;
                    [to, sub, txt].forEach(el => el.dispatchEvent(new Event('input', { bubbles: true })));
                    
                    clearInterval(timer);

                    if (autoSubmit) {
                        setTimeout(() => {
                            try {
                                // Точно ищем кнопку отправки по name="send"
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

    document.getElementById('massSendBtn').onclick = () => {
        if(generatedMails.length === 0) { alert("Список пуст!"); return; }
        let i = 0;

        function sendNext() {
            if(i >= generatedMails.length) { 
                alert("Все письма успешно отправлены!"); 
                return; 
            }
            let mail = generatedMails[i];
            sendLetter(mail.name, mail.content, true);
            i++;
            setTimeout(sendNext, 3500);
        }
        sendNext();
    };
})();
