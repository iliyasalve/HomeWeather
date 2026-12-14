// Language and theme. Both are remembered in localStorage; language defaults to the browser's, theme to the system's.
const D = {
  ru: {
    rooms: 'Комнаты', prefs: 'Настройки', lang: 'Язык', theme: 'Тема',
    auto: 'Авто', light: 'Светлая', dark: 'Тёмная',
    setup: 'Параметры датчика', setupTitle: 'Страница pvvx: интервал замеров, единицы, прошивка',
    folderLabel: 'Папка с данными', folderTitle: 'Где лежат history.csv и devices.csv. Нажмите, чтобы выбрать другую папку',
    sync: 'Синхронизировать', open: 'Открыть файлы', back: '‹ Дом',
    metric: 'Показатель', temp: 'Температура', hum: 'Влажность', pickAria: 'Комнаты на графике', period: 'Период',
    day: 'Сутки', week: 'Неделя', month: 'Месяц', year: 'Год', all: 'Всё',
    dragHint: 'Проведите по графику, чтобы приблизить участок', reset: 'Весь период', chartEmpty: 'Нет данных за этот период',
    addTitle: 'Новый термометр', connecting: 'Подключаюсь…', roomName: 'Название комнаты', roomPh: 'Например, Кухня',
    cancel: 'Отмена', refresh: 'Обновить', addOk: 'Это мой, добавить',
    justNow: 'только что', noDataYet: 'Данных пока нет — синхронизируйте', dataAt: 'Данные на {time}',
    addFirstTitle: 'Добавьте первый термометр',
    addFirstText: 'Положите термометр рядом с компьютером. Chrome покажет список устройств — выберите свой, проверьте показания и дайте ему название.',
    addThermometer: 'Добавить термометр', noThermTitle: 'Откройте файлы с данными', noThermText: 'Выберите оба файла из папки с данными — можно сразу или по одному.', fileDevices: 'список термометров', fileHistory: 'показания',
    noData: 'Нет данных', lowBattery: 'Замените батарейку', addCard: '+ Термометр', compare: 'Сравнение',
    min: 'Мин', avg: 'Ср', max: 'Макс',
    pickInChrome: 'Выберите термометр в окне Chrome. Если их несколько, нажмите на тот, у которого сигнал сильнее.',
    alreadyAdded: 'Этот термометр уже добавлен как «{label}».',
    breathe: 'Подышите на термометр и нажмите «Обновить»: влажность должна вырасти. Так вы убедитесь, что это ваш, а не соседский.',
    connectFailed: 'Не удалось подключиться: {msg}', humUp: 'Влажность выросла на {n}% — это ваш термометр',
    humDelta: 'Изменение влажности: {n}%', readFailed: 'Не удалось прочитать: {msg}', saveFailed: 'Не удалось сохранить: {msg}',
    added: '«{label}» добавлен. Нажмите «Синхронизировать», чтобы загрузить историю.',
    chooseInChrome: 'Выберите термометр в окне Chrome', syncing: 'Синхронизация…', syncingN: 'Синхронизация ({done}/{all})…',
    received: '{label}: получено {n}…', notFound: '{label}: не найден', nothing: 'Нечего синхронизировать',
    syncFailed: 'Синхронизация не удалась: {msg}',
    busyHint: 'Если термометр рядом, его может занимать другой сайт: закройте его вкладку или перезапустите Chrome.',
    permTitle: 'Разрешите доступ к папке «{name}»',
    permText: 'Chrome спрашивает об этом после перезапуска. Данные остаются в папке, страница только читает и дописывает их.',
    allow: 'Разрешить доступ', whereTitle: 'Где хранить данные?',
    whereText: 'Выберите папку: страница будет хранить в ней историю (history.csv) и список термометров (devices.csv). Это обычные файлы — их можно открыть в Numbers или Excel.',
    chooseFolder: 'Выбрать папку',
    errTimeout: 'Термометр не ответил за 20 с — поднесите ближе или проверьте батарейку',
    errConfig: 'Нет ответа от термометра: прошивка не pvvx или он занят другим приложением',
    errMac: 'Термометр не передал MAC-адрес', errLive: 'Термометр не прислал показания',
    about: 'О программе', aboutHtml: `<p><b>HomeWeather</b>, версия {v}. Автор — Iliya Glazunov.</p>
<p><a href="https://github.com/iliyasalve/HomeWeather" target="_blank" rel="noopener">Исходный код на GitHub</a>, лицензия MIT: код можно свободно использовать и изменять.</p>
<h3>Ваши данные</h3>
<p>Страница работает целиком на вашем компьютере. Показания термометров хранятся только в выбранной вами папке и никуда не отправляются — сервера и аналитики здесь нет.</p>
<h3>Спасибо</h3>
<ul>
<li><a href="https://github.com/pvvx/ATC_MiThermometer" target="_blank" rel="noopener">pvvx</a> — свободная прошивка для термометров. Без неё не получилось бы скачивать историю.</li>
<li><a href="https://echarts.apache.org" target="_blank" rel="noopener">Apache ECharts</a> — графики.</li>
</ul>`,
    help: 'Как пользоваться', done: 'Готово', more: 'Ещё {n}', copied: 'Скопировано ✓',
    helpHtml: `<h3>Что это</h3>
<p>Страница показывает температуру и влажность дома — за день, неделю, месяц или год. Термометры сами записывают показания (обычно раз в полчаса), а браузер скачивает их по Bluetooth и сохраняет в файлы на вашем компьютере. В интернет данные не передаются.</p>
<h3>Какие термометры подходят</h3>
<p>Сейчас поддерживается только одна модель: <b>Xiaomi Mijia LYWSD03MMC</b> — маленький квадратный термометр с экраном. И только если в нём стоит бесплатная прошивка <b>pvvx</b> (её ещё называют ATC_MiThermometer): с заводской прошивкой Xiaomi историю забрать нельзя. Термометр с прошивкой pvvx виден в списке Chrome под именем вида <b>ATC_A1B2C3</b>.</p>
<p>Прошивка pvvx есть и для других моделей (Qingping, Miaomiaoce и др.). Они пока не проверены, но вы можете попробовать сами и сообщить о результате <a href="https://github.com/iliyasalve/HomeWeather/issues" target="_blank" rel="noopener">автору</a> — так список моделей будет пополняться.</p>
<h3>Как поставить прошивку pvvx</h3>
<p>Это нужно сделать всего один раз — по Bluetooth, без проводов и разборки. Всё займёт пару минут.</p>
<ol>
<li>Поставьте в термометр свежую батарейку: при заряде ниже 40% обновление может прерваться на полпути, и устройство может превратиться в кирпич.</li>
<li>Откройте в браузере на компьютере <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">страницу прошивки</a>.</li>
<li>Нажмите <b>Connect</b> и выберите <b>LYWSD03MMC</b> в появившемся списке.</li>
<li>Когда появится кнопка <b>Do Activation</b>, нажмите её.</li>
<li>Нажмите <b>Custom Firmware</b> (рядом с ней указана версия), а затем — <b>Start Flashing</b>. Положите термометр рядом с компьютером и не закрывайте вкладку, пока процесс не завершится.</li>
<li>После этого термометр перезагрузится и появится под именем вроде <b>ATC_…</b>. Готово — теперь его можно добавлять сюда.</li>
</ol>
<p>Если на шаге 3 или 4 что-то пошло не так, скорее всего у вас модель выпуска 2025 года — в первый раз её нужно прошивать по отдельной инструкции на <a href="https://github.com/pvvx/ATC_MiThermometer#readme" target="_blank" rel="noopener">сайте автора прошивки</a> (на английском).</p>
<h3>Первый запуск на компьютере</h3>
<p>Понадобится <b>Google Chrome</b>, <b>Opera</b>, <b>Edge</b> или другой браузер на базе Chromium — в остальных браузерах (вроде Safari или Firefox) подключение по Bluetooth не поддерживается.</p>
<ol>
<li><b>Разрешите Chrome запоминать термометры.</b> Если этого не сделать, браузер будет каждый раз переспрашивать, к какому устройству подключаться. Настройка разовая:
<ol type="a">
<li>Нажмите <button type="button" class="copy" data-copy="chrome://flags/#enable-web-bluetooth-new-permissions-backend">Скопировать адрес</button></li>
<li>Откройте новую вкладку в Chrome (⌘T на Mac или Ctrl+T на Windows), вставьте адрес в строку вверху (⌘V / Ctrl+V) и нажмите Enter.</li>
<li>Откроется страница служебных настроек Chrome, где сразу будет подсвечена нужная строка — «Use the new permissions backend for Web Bluetooth». Выберите справа от неё <b>Enabled</b>.</li>
<li>Внизу появится кнопка <b>Relaunch</b> («Перезапустить»). Нажмите её: Chrome перезапустится, а все открытые вкладки останутся на месте.</li>
</ol></li>
<li><b>Выберите, где хранить данные.</b> Браузер попросит указать папку. Если вы пользуетесь iPhone, удобнее всего создать её в iCloud Drive (например, назвать «Термометры») — тогда графики можно будет смотреть и с телефона. Когда Chrome запросит разрешение на изменение файлов в этой папке, подтвердите.</li>
<li><b>Добавьте термометр.</b> Положите его рядом с компьютером и нажмите «+ Термометр». Chrome покажет список устройств поблизости — выберите своё и нажмите «Подключить». Затем подышите на датчик и нажмите «Обновить»: если влажность поползла вверх, вы нашли именно свой термометр, а не соседский. Осталось дать ему имя — например, «Кухня».</li>
</ol>
<h3>Как обновлять данные</h3>
<p>Примерно раз в неделю открывайте эту страницу и нажимайте «Синхронизировать». Внутренняя память у термометра небольшая: если долго не считывать данные, старые записи начнут затираться.</p>
<p>Иногда после перезапуска Chrome появляется кнопка «Разрешить доступ» к папке с файлами — просто нажмите её.</p>
<h3>Как читать график</h3>
<ul>
<li>Вверху можно переключиться между температурой и влажностью и выбрать нужный период.</li>
<li>Чтобы приблизить отдельный участок, выделите его на графике пальцем или мышкой с зажатой кнопкой. Кнопка «Весь период» вернёт обычный вид.</li>
<li>Если хотите сравнить несколько комнат на одном графике, просто отметьте их названия сверху.</li>
</ul>
<h3>На iPhone</h3>
<p>С телефона можно только смотреть графики. Нажмите «Открыть файлы», найдите свою папку в iCloud Drive и выберите оба файла: history.csv и devices.csv.</p>
<h3>«Параметры датчика»</h3>
<p>Этот пункт меню открывает <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">веб-инструмент от автора прошивки</a>. Там можно, например, изменить, как часто термометр делает замеры. Если вас всё устраивает, заходить туда не понадобится.</p>`,
  },
  en: {
    rooms: 'Rooms', prefs: 'Settings', lang: 'Language', theme: 'Theme',
    auto: 'Auto', light: 'Light', dark: 'Dark',
    setup: 'Sensor parameters', setupTitle: 'pvvx page: measurement interval, units, firmware',
    folderLabel: 'Data folder', folderTitle: 'Where history.csv and devices.csv live. Click to choose another folder',
    sync: 'Sync', open: 'Open files', back: '‹ Home',
    metric: 'Metric', temp: 'Temperature', hum: 'Humidity', pickAria: 'Rooms on the chart', period: 'Period',
    day: 'Day', week: 'Week', month: 'Month', year: 'Year', all: 'All',
    dragHint: 'Drag across the chart to zoom in', reset: 'Full range', chartEmpty: 'No data for this period',
    addTitle: 'New thermometer', connecting: 'Connecting…', roomName: 'Room name', roomPh: 'e.g. Kitchen',
    cancel: 'Cancel', refresh: 'Refresh', addOk: 'It’s mine, add it',
    justNow: 'just now', noDataYet: 'No data yet — sync to load it', dataAt: 'Last reading: {time}',
    addFirstTitle: 'Add your first thermometer',
    addFirstText: 'Put the thermometer near your computer. Chrome will list nearby devices — pick yours, check the readings and give it a name.',
    addThermometer: 'Add thermometer', noThermTitle: 'Open your data files', noThermText: 'Select both files from your data folder — together or one by one.', fileDevices: 'thermometer list', fileHistory: 'readings',
    noData: 'No data', lowBattery: 'Replace the battery', addCard: '+ Thermometer', compare: 'Comparison',
    min: 'Min', avg: 'Avg', max: 'Max',
    pickInChrome: 'Select your thermometer in the Chrome popup. If several appear, pick the one with the strongest signal.',
    alreadyAdded: 'This thermometer is already added as “{label}”.',
    breathe: 'Breathe on the thermometer and press “Refresh”: the humidity should rise. This confirms it’s yours, not a neighbour’s.',
    connectFailed: 'Couldn’t connect: {msg}', humUp: 'Humidity rose by {n}% — this is your thermometer',
    humDelta: 'Humidity change: {n}%', readFailed: 'Couldn’t read: {msg}', saveFailed: 'Couldn’t save: {msg}',
    added: '“{label}” added. Press “Sync” to load its history.',
    chooseInChrome: 'Select a thermometer in the Chrome popup', syncing: 'Syncing…', syncingN: 'Syncing ({done}/{all})…',
    received: '{label}: received {n}…', notFound: '{label}: not found', nothing: 'Nothing to sync',
    syncFailed: 'Sync failed: {msg}',
    busyHint: 'If the thermometer is nearby, another site may be holding it: close that tab or restart Chrome.',
    permTitle: 'Allow access to the “{name}” folder',
    permText: 'Chrome asks for permission again after a restart. Your data stays in the folder; this page only reads it and adds new readings.',
    allow: 'Allow access', whereTitle: 'Where should your data be saved?',
    whereText: 'Choose a folder: your history (history.csv) and thermometer list (devices.csv) will be stored there. They are standard files you can open in Numbers or Excel.',
    chooseFolder: 'Choose folder',
    errTimeout: 'The thermometer didn’t respond within 20 s — move it closer or check the battery',
    errConfig: 'No response from the thermometer: it may not have pvvx firmware, or another app is using it',
    errMac: 'The thermometer didn’t report its MAC address', errLive: 'The thermometer didn’t send any readings',
    about: 'About', aboutHtml: `<p><b>HomeWeather</b>, version {v}. Made by Iliya Glazunov.</p>
<p><a href="https://github.com/iliyasalve/HomeWeather" target="_blank" rel="noopener">Source code on GitHub</a>, MIT license: you’re free to use and change it.</p>
<h3>Your data</h3>
<p>This page runs entirely on your computer. Thermometer readings stay in the folder you select and are never sent anywhere — there is no server and no analytics.</p>
<h3>Thanks</h3>
<ul>
<li><a href="https://github.com/pvvx/ATC_MiThermometer" target="_blank" rel="noopener">pvvx</a> — free firmware for the thermometers. Without it, this page couldn’t download the history.</li>
<li><a href="https://echarts.apache.org" target="_blank" rel="noopener">Apache ECharts</a> — charting library.</li>
</ul>`,
    help: 'How to use', done: 'Done', more: '{n} more', copied: 'Copied ✓',
    helpHtml: `<h3>What this is</h3>
<p>This page shows the temperature and humidity in your home — over a day, week, month or year. The thermometers log readings automatically (usually every half hour), and your browser downloads them over Bluetooth and saves them to files on your computer. Nothing is sent over the internet.</p>
<h3>Which thermometers work</h3>
<p>Right now it works with one model only: <b>Xiaomi Mijia LYWSD03MMC</b> — the small square thermometer with a display. It also requires the free <b>pvvx</b> firmware (also called ATC_MiThermometer), as Xiaomi’s stock firmware doesn’t let you download the history. With pvvx firmware, the thermometer shows up in Chrome’s list with a name like <b>ATC_A1B2C3</b>.</p>
<p>pvvx firmware is available for other models too (Qingping, Miaomiaoce, etc.). They haven’t been tested yet, but you’re welcome to try them yourself and let <a href="https://github.com/iliyasalve/HomeWeather/issues" target="_blank" rel="noopener">the author</a> know so the list of models can grow.</p>
<h3>How to install the pvvx firmware</h3>
<p>You only need to do this once — over Bluetooth, with no wires or taking anything apart. It takes just a couple of minutes.</p>
<ol>
<li>Put a fresh battery in the thermometer: below 40% the update can fail partway through and brick the device.</li>
<li>On your computer, open the <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">firmware page</a> in your browser.</li>
<li>Press <b>Connect</b> and select <b>LYWSD03MMC</b> from the list.</li>
<li>When the <b>Do Activation</b> button appears, press it.</li>
<li>Press <b>Custom Firmware</b> (with the version number), then <b>Start Flashing</b>. Keep the thermometer next to your computer and don’t close the tab until it finishes.</li>
<li>The thermometer will restart and show up with a name like <b>ATC_…</b>. You’re all set — now you can add it here.</li>
</ol>
<p>If something goes wrong at step 3 or 4, you likely have a 2025 model — its first flash requires separate steps described on the <a href="https://github.com/pvvx/ATC_MiThermometer#readme" target="_blank" rel="noopener">firmware author’s site</a>.</p>
<h3>First time on a computer</h3>
<p>You’ll need <b>Google Chrome</b>, <b>Opera</b>, <b>Edge</b> or another Chromium-based browser — other browsers (such as Safari or Firefox) don’t support Bluetooth.</p>
<ol>
<li><b>Let Chrome remember your thermometers.</b> Otherwise, it will ask which device to connect to every single time. You only set this once:
<ol type="a">
<li>Press <button type="button" class="copy" data-copy="chrome://flags/#enable-web-bluetooth-new-permissions-backend">Copy address</button></li>
<li>Open a new tab in Chrome (⌘T on Mac or Ctrl+T on Windows), paste the address into the bar at the top (⌘V / Ctrl+V) and press Enter.</li>
<li>Chrome’s flags page will open with the right line already highlighted: “Use the new permissions backend for Web Bluetooth”. Choose <b>Enabled</b> from the dropdown on its right.</li>
<li>A <b>Relaunch</b> button will appear at the bottom. Click it — Chrome restarts and keeps all your open tabs.</li>
</ol></li>
<li><b>Choose where to save your data.</b> The browser will ask for a folder. If you use an iPhone, creating one in iCloud Drive (say “Thermometers”) lets you view the charts on your phone too. Allow Chrome to modify files in that folder when asked.</li>
<li><b>Add a thermometer.</b> Place it next to your computer and press “+ Thermometer”. Chrome lists nearby devices — pick yours and click “Pair”. Then breathe on the sensor and press “Refresh”: if the humidity climbs, that’s definitely yours and not a neighbour’s. Give it a name, such as “Kitchen”.</li>
</ol>
<h3>Keeping data up to date</h3>
<p>Open this page about once a week and press “Sync”. The thermometer’s built-in memory is small: if you wait too long between syncs, older readings start getting overwritten.</p>
<p>Sometimes after restarting Chrome, an “Allow access” button appears for your data folder — just click it.</p>
<h3>Reading the chart</h3>
<ul>
<li>At the top, switch between temperature and humidity and pick the time range you want.</li>
<li>To zoom in on a section, drag across it with your finger or hold down your mouse button and drag. “Full range” resets the view.</li>
<li>To compare several rooms on one chart, simply select their names above it.</li>
</ul>
<h3>On iPhone</h3>
<p>On your phone, you can only view saved charts. Press “Open files”, find your folder in iCloud Drive and select both files: history.csv and devices.csv.</p>
<h3>“Sensor parameters”</h3>
<p>This menu item opens the <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">firmware author’s web tool</a>. There you can change things like how often the thermometer takes readings. If everything works as you like, there’s no need to go there.</p>`,
  },
  fr: {
    rooms: 'Pièces', prefs: 'Réglages', lang: 'Langue', theme: 'Thème',
    auto: 'Auto', light: 'Clair', dark: 'Sombre',
    setup: 'Paramètres du capteur', setupTitle: 'Page pvvx : intervalles, unités, firmware',
    folderLabel: 'Dossier de données', folderTitle: 'Emplacement de history.csv et devices.csv. Cliquez pour choisir un autre dossier',
    sync: 'Synchroniser', open: 'Ouvrir les fichiers', back: '‹ Maison',
    metric: 'Mesure', temp: 'Température', hum: 'Humidité', pickAria: 'Pièces sur le graphique', period: 'Période',
    day: 'Jour', week: 'Semaine', month: 'Mois', year: 'Année', all: 'Tout',
    dragHint: 'Glissez sur le graphique pour zoomer', reset: 'Toute la période', chartEmpty: 'Aucune donnée pour cette période',
    addTitle: 'Nouveau thermomètre', connecting: 'Connexion…', roomName: 'Nom de la pièce', roomPh: 'Par ex. Cuisine',
    cancel: 'Annuler', refresh: 'Actualiser', addOk: 'C’est le mien — ajouter',
    justNow: 'à l’instant', noDataYet: 'Pas encore de données — synchronisez', dataAt: 'Données : {time}',
    addFirstTitle: 'Ajoutez votre premier thermomètre',
    addFirstText: 'Placez le thermomètre près de votre ordinateur. Chrome affichera les appareils à proximité — choisissez le vôtre, vérifiez les mesures et nommez-le.',
    addThermometer: 'Ajouter un thermomètre', noThermTitle: 'Ouvrez vos fichiers de données', noThermText: 'Sélectionnez les deux fichiers de votre dossier de données, ensemble ou un par un.', fileDevices: 'liste des thermomètres', fileHistory: 'mesures',
    noData: 'Aucune donnée', lowBattery: 'Remplacez la pile', addCard: '+ Thermomètre', compare: 'Comparaison',
    min: 'Min', avg: 'Moy', max: 'Max',
    pickInChrome: 'Choisissez le thermomètre dans la fenêtre Chrome. S’il y en a plusieurs, sélectionnez celui dont le signal est le plus fort.',
    alreadyAdded: 'Ce thermomètre a déjà été ajouté sous le nom « {label} ».',
    breathe: 'Soufflez sur le thermomètre et appuyez sur « Actualiser » : l’humidité doit monter. Vous saurez ainsi que c’est bien le vôtre, et non celui du voisin.',
    connectFailed: 'Connexion impossible : {msg}', humUp: 'L’humidité a augmenté de {n}\u00a0% — c’est votre thermomètre',
    humDelta: 'Variation d’humidité : {n}\u00a0%', readFailed: 'Lecture impossible : {msg}', saveFailed: 'Enregistrement impossible : {msg}',
    added: '« {label} » ajouté. Appuyez sur « Synchroniser » pour charger l’historique.',
    chooseInChrome: 'Choisissez le thermomètre dans la fenêtre Chrome', syncing: 'Synchronisation…', syncingN: 'Synchronisation ({done}/{all})…',
    received: '{label} : réception ({n})…', notFound: '{label} : introuvable', nothing: 'Rien à synchroniser',
    syncFailed: 'Échec de la synchronisation : {msg}',
    busyHint: 'Si le thermomètre est à proximité, un autre site l’occupe peut-être : fermez son onglet ou redémarrez Chrome.',
    permTitle: 'Autorisez l’accès au dossier « {name} »',
    permText: 'Chrome le redemande après un redémarrage. Les données restent dans le dossier ; la page se contente de les lire et de les mettre à jour.',
    allow: 'Autoriser l’accès', whereTitle: 'Où enregistrer les données ?',
    whereText: 'Choisissez un dossier : l’historique (history.csv) et la liste des thermomètres (devices.csv) y seront enregistrés. Ce sont de simples fichiers CSV, lisibles dans Numbers ou Excel.',
    chooseFolder: 'Choisir un dossier',
    errTimeout: 'Le thermomètre n’a pas répondu sous 20 s — rapprochez-le ou vérifiez la pile',
    errConfig: 'Pas de réponse du thermomètre : le firmware n’est pas pvvx, ou il est utilisé par une autre application',
    errMac: 'Le thermomètre n’a pas transmis son adresse MAC', errLive: 'Le thermomètre n’a envoyé aucune mesure',
    about: 'À propos', aboutHtml: `<p><b>HomeWeather</b>, version {v}. Créé par Iliya Glazunov.</p>
<p><a href="https://github.com/iliyasalve/HomeWeather" target="_blank" rel="noopener">Code source sur GitHub</a>, licence MIT : vous pouvez l’utiliser et le modifier librement.</p>
<h3>Vos données</h3>
<p>La page fonctionne entièrement sur votre ordinateur. Les mesures des thermomètres restent uniquement dans le dossier que vous avez choisi et ne sont envoyées nulle part : il n’y a ni serveur ni outil de suivi.</p>
<h3>Merci</h3>
<ul>
<li><a href="https://github.com/pvvx/ATC_MiThermometer" target="_blank" rel="noopener">pvvx</a> — le firmware libre des thermomètres. Sans lui, il serait impossible de récupérer l’historique.</li>
<li><a href="https://echarts.apache.org" target="_blank" rel="noopener">Apache ECharts</a> — bibliothèque de graphiques.</li>
</ul>`,
    help: 'Mode d’emploi', done: 'OK', more: '{n} de plus', copied: 'Copié ✓',
    helpHtml: `<h3>À quoi ça sert</h3>
<p>Cette page affiche la température et l’humidité chez vous — sur un jour, une semaine, un mois ou un an. Les thermomètres mémorisent leurs mesures automatiquement (en général toutes les demi-heures) ; votre navigateur les récupère en Bluetooth et les enregistre dans des fichiers sur votre ordinateur. Aucune donnée n’est envoyée sur Internet.</p>
<h3>Quels thermomètres sont compatibles</h3>
<p>Pour l’instant, la page ne fonctionne qu’avec un seul modèle : <b>Xiaomi Mijia LYWSD03MMC</b> — le petit thermomètre carré avec écran. Et seulement s’il utilise le firmware gratuit <b>pvvx</b> (appelé aussi ATC_MiThermometer) : le logiciel d’origine de Xiaomi ne permet pas de récupérer l’historique. Avec pvvx, le thermomètre apparaît dans la liste de Chrome sous un nom du type <b>ATC_A1B2C3</b>.</p>
<p>Le firmware pvvx existe aussi pour d’autres modèles (Qingping, Miaomiaoce, etc.). Ils n’ont pas encore été testés, mais vous pouvez essayer par vous-même et en informer <a href="https://github.com/iliyasalve/HomeWeather/issues" target="_blank" rel="noopener">l’auteur</a> pour compléter la liste des modèles.</p>
<h3>Installer le firmware pvvx</h3>
<p>C’est une opération unique, en Bluetooth, sans fil ni démontage. Cela prend tout au plus quelques minutes.</p>
<ol>
<li>Mettez une pile neuve dans le thermomètre : en dessous de 40 %, la mise à jour risque d’échouer en cours de route et de rendre l’appareil inutilisable.</li>
<li>Sur votre ordinateur, ouvrez la <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">page du firmware</a> dans votre navigateur.</li>
<li>Appuyez sur <b>Connect</b> et choisissez <b>LYWSD03MMC</b> dans la liste qui s’affiche.</li>
<li>Lorsque le bouton <b>Do Activation</b> apparaît, appuyez dessus.</li>
<li>Appuyez sur <b>Custom Firmware</b> (avec le numéro de version), puis sur <b>Start Flashing</b>. Gardez le thermomètre près de l’ordinateur et ne fermez pas l’onglet avant la fin.</li>
<li>Le thermomètre redémarre ensuite sous un nom comme <b>ATC_…</b>. C’est prêt — vous pouvez maintenant l’ajouter ici.</li>
</ol>
<p>Si l’étape 3 ou 4 échoue, votre thermomètre date probablement de 2025 : la première mise à jour demande une procédure distincte, décrite sur le <a href="https://github.com/pvvx/ATC_MiThermometer#readme" target="_blank" rel="noopener">site de l’auteur du firmware</a> (en anglais).</p>
<h3>Première utilisation sur ordinateur</h3>
<p>Il vous faut <b>Google Chrome</b>, <b>Opera</b>, <b>Edge</b> ou un autre navigateur basé sur Chromium — les autres navigateurs (comme Safari ou Firefox) ne prennent pas en charge le Bluetooth.</p>
<ol>
<li><b>Autorisez Chrome à mémoriser vos thermomètres.</b> Sinon, il vous demandera à chaque fois à quel appareil se connecter. Ce réglage ne se fait qu’une fois :
<ol type="a">
<li>Appuyez sur <button type="button" class="copy" data-copy="chrome://flags/#enable-web-bluetooth-new-permissions-backend">Copier l’adresse</button></li>
<li>Ouvrez un nouvel onglet dans Chrome (⌘T sur Mac ou Ctrl+T sur Windows), collez l’adresse dans la barre en haut (⌘V / Ctrl+V) et appuyez sur Entrée.</li>
<li>La page des réglages avancés de Chrome s’ouvre avec la bonne ligne déjà surlignée : « Use the new permissions backend for Web Bluetooth ». Sélectionnez <b>Enabled</b> dans la liste à droite.</li>
<li>Un bouton <b>Relaunch</b> (« Relancer ») apparaît en bas. Cliquez dessus : Chrome redémarre tout en conservant vos onglets ouverts.</li>
</ol></li>
<li><b>Choisissez où enregistrer les données.</b> Le navigateur va vous demander un dossier. Si vous utilisez un iPhone, le plus pratique est de le créer dans iCloud Drive (par exemple « Thermomètres ») pour consulter aussi les graphiques sur votre téléphone. Quand Chrome demande l’autorisation de modifier les fichiers de ce dossier, acceptez.</li>
<li><b>Ajoutez un thermomètre.</b> Posez-le près de votre ordinateur et appuyez sur « + Thermomètre ». Chrome affiche les appareils à proximité : choisissez le vôtre et cliquez sur « Associer ». Soufflez ensuite sur le capteur et appuyez sur « Actualiser » : si l’humidité grimpe, c’est bien le vôtre et non celui du voisin. Il ne reste plus qu’à lui donner un nom, par exemple « Cuisine ».</li>
</ol>
<h3>Mettre à jour les données</h3>
<p>Environ une fois par semaine, ouvrez cette page et appuyez sur « Synchroniser ». La mémoire interne du thermomètre est limitée : si vous attendez trop longtemps, les relevés les plus anciens finiront par être écrasés.</p>
<p>Il arrive qu’après un redémarrage de Chrome, le bouton « Autoriser l’accès » au dossier apparaisse — cliquez simplement dessus.</p>
<h3>Lire le graphique</h3>
<ul>
<li>En haut, passez librement de la température à l’humidité et choisissez la période souhaitée.</li>
<li>Pour zoomer sur une zone, faites glisser le doigt dessus, ou maintenez le bouton de la souris enfoncé en déplaçant le curseur. « Toute la période » rétablit la vue normale.</li>
<li>Pour comparer plusieurs pièces sur un même graphique, cochez simplement leurs noms au-dessus.</li>
</ul>
<h3>Sur iPhone</h3>
<p>Sur téléphone, vous pouvez uniquement consulter les graphiques enregistrés. Appuyez sur « Ouvrir les fichiers », ouvrez votre dossier dans iCloud Drive et sélectionnez les deux fichiers : history.csv et devices.csv.</p>
<h3>« Paramètres du capteur »</h3>
<p>Cette option du menu ouvre <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">l’outil en ligne de l’auteur du firmware</a>. Vous pouvez y ajuster, par exemple, la fréquence des mesures. Si tout vous convient, inutile d’y toucher.</p>`,
  },
};
export const LANGS = { ru: 'Русский', en: 'English', fr: 'Français' };

const saved = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const lang = saved('lang') in D ? saved('lang')
  : (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2)).find((l) => l in D) ?? 'en';

/** Translated string with {name} placeholders filled from vars. */
export const t = (key, vars = {}) => (D[lang][key] ?? D.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
export const num = (x, d = 1) => x.toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d });
export const pctUnit = lang === 'fr' ? '\u00a0%' : '%';

/** Fills elements marked data-i18n (text), data-i18n-title, data-i18n-aria, data-i18n-ph. */
export function translatePage() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle);
  for (const el of document.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  for (const el of document.querySelectorAll('[data-i18n-ph]')) el.placeholder = t(el.dataset.i18nPh);
}
export function setLang(l) { localStorage.setItem('lang', l); location.reload(); }

// Theme: 'auto' | 'light' | 'dark'. The <head> script sets data-theme before first paint; this keeps it current.
const dark = matchMedia('(prefers-color-scheme: dark)');
export const theme = () => saved('theme') ?? 'auto';
export function applyTheme() {
  const m = theme();
  document.documentElement.dataset.theme = m === 'auto' ? (dark.matches ? 'dark' : 'light') : m;
}
export function setTheme(m, onChange) {
  localStorage.setItem('theme', m);
  applyTheme(); onChange();
}
export const onSystemTheme = (fn) => dark.addEventListener('change', () => { if (theme() === 'auto') { applyTheme(); fn(); } });
