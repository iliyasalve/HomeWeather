// Language and theme. Both are remembered in localStorage; language defaults to the browser's, theme to the system's.
const D = {
  ru: {
    home: 'Дом', rooms: 'Комнаты', prefs: 'Настройки', lang: 'Язык', theme: 'Тема',
    auto: 'Авто', light: 'Светлая', dark: 'Тёмная',
    setup: 'Настроить термометр', setupTitle: 'Страница pvvx: интервал рекламы, единицы, прошивка',
    folderLabel: 'Папка с данными', folderTitle: 'Где лежат history.csv и devices.csv. Нажмите, чтобы выбрать другую папку',
    sync: 'Синхронизировать', open: 'Открыть файлы', back: '‹ Дом',
    metric: 'Показатель', temp: 'Температура', hum: 'Влажность', pickAria: 'Комнаты на графике', period: 'Период',
    day: 'Сутки', week: 'Неделя', month: 'Месяц', year: 'Год', all: 'Всё',
    dragHint: 'Проведите по графику, чтобы приблизить участок', reset: 'Весь период', chartEmpty: 'Нет данных за этот период',
    addTitle: 'Новый термометр', connecting: 'Подключаюсь…', roomName: 'Название комнаты', roomPh: 'Например, Кухня',
    cancel: 'Отмена', refresh: 'Обновить', addOk: 'Это мой, добавить',
    justNow: 'только что', noDataYet: 'Данных пока нет — синхронизируйте', dataAt: 'Данные на {time}',
    addFirstTitle: 'Добавьте первый термометр',
    addFirstText: 'Положите термометр рядом с этим устройством. Chrome покажет список устройств — выберите свой, проверьте показания и дайте ему название.',
    addThermometer: 'Добавить термометр', noThermTitle: 'Откройте файлы с данными', noThermText: 'Нужны оба файла из папки с данными — выберите их сразу или по очереди. Синхронизация здесь недоступна: она работает в Chrome или Edge на компьютере и в Chrome на Android.', fileDevices: 'список термометров', fileHistory: 'показания',
    import: 'Добавить из файлов', importTitle: 'Добавить записи из history.csv и devices.csv с другого устройства. Уже сохранённое не пропадёт',
    save: 'Сохранить файлы', saveTitle: 'Скачать history.csv и devices.csv, чтобы открыть их на другом устройстве',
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
<p>Страница показывает, какими дома были температура и влажность — за день, неделю, месяц или год. Термометры сами запоминают показания по расписанию (обычно раз в полчаса), а здесь они забираются по Bluetooth и сохраняются в файлы на вашем компьютере. Никуда больше данные не отправляются.</p>
<h3>Какие термометры подходят</h3>
<p>Сейчас поддерживается только одна модель: <b>Xiaomi Mijia LYWSD03MMC</b> — маленький квадратный термометр с экраном. И только если в нём стоит бесплатная прошивка <b>pvvx</b> (её ещё называют ATC_MiThermometer): с заводской прошивкой Xiaomi историю забрать нельзя. Термометр с прошивкой pvvx виден в списке Chrome под именем вида <b>ATC_A1B2C3</b>.</p>
<p>Прошивка pvvx бывает и для других моделей (Qingping, Miaomiaoce и др.), но с этой страницей они пока не проверены и в список не попадут.</p>
<h3>Как поставить прошивку pvvx</h3>
<p>Делается один раз, по Bluetooth, без проводов и разборки. Займёт несколько минут.</p>
<ol>
<li>Вставьте в термометр свежую батарейку: если заряд ниже 40%, прошивка может сорваться.</li>
<li>На компьютере в Chrome откройте <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">страницу прошивки</a> (это же пункт «Настроить термометр» в меню).</li>
<li>Нажмите <b>Connect</b> и выберите в списке <b>LYWSD03MMC</b>.</li>
<li>Если появится кнопка <b>Do Activation</b> — нажмите её.</li>
<li>Нажмите кнопку <b>Custom Firmware</b> (с номером версии), затем <b>Start Flashing</b>. Держите термометр рядом и не закрывайте вкладку, пока не закончится.</li>
<li>Термометр перезагрузится и будет называться <b>ATC_…</b>. Теперь его можно добавлять сюда.</li>
</ol>
<p>Если на шаге 3 или 4 возникла ошибка, скорее всего у вас термометр выпуска 2025 года — в первый раз его нужно прошивать по особой инструкции на <a href="https://github.com/pvvx/ATC_MiThermometer#readme" target="_blank" rel="noopener">сайте автора прошивки</a> (на английском).</p>
<h3>Первый запуск на компьютере</h3>
<p>Нужен браузер <b>Google Chrome</b>: в Safari Bluetooth не работает.</p>
<ol>
<li><b>Разрешите Chrome запоминать термометры.</b> Иначе он будет каждый раз спрашивать, к какому термометру подключиться. Это делается один раз:
<ol type="a">
<li>Нажмите <button type="button" class="copy" data-copy="chrome://flags/#enable-web-bluetooth-new-permissions-backend">Скопировать адрес</button></li>
<li>Откройте в Chrome новую вкладку (⌘T на Mac, Ctrl+T на Windows), щёлкните по адресной строке вверху, вставьте адрес (⌘V или Ctrl+V) и нажмите Enter.</li>
<li>Откроется страница служебных настроек Chrome, нужная строка будет подсвечена: «Use the new permissions backend for Web Bluetooth». В списке справа от неё выберите <b>Enabled</b>.</li>
<li>Внизу появится кнопка <b>Relaunch</b> («Перезапустить»). Нажмите её — Chrome перезапустится, открытые вкладки сохранятся.</li>
</ol></li>
<li><b>Выберите, где хранить данные.</b> Страница попросит выбрать папку. Удобнее всего создать папку в iCloud Drive, например «Термометры», — тогда данные будут видны и на iPhone. Когда Chrome спросит, можно ли изменять файлы в папке, разрешите.</li>
<li><b>Добавьте термометр.</b> Положите его рядом с компьютером и нажмите «+ Термометр». Chrome покажет устройства поблизости — выберите своё и нажмите «Подключить». Потом подышите на термометр и нажмите «Обновить»: если влажность выросла, это точно ваш термометр, а не соседский. Придумайте название, например «Кухня».</li>
</ol>
<h3>Дальше</h3>
<p>Примерно раз в неделю открывайте страницу и нажимайте «Синхронизировать». Память у термометра небольшая: если долго не забирать данные, самые старые пропадут.</p>
<p>После перезапуска Chrome страница может попросить «Разрешить доступ» к папке — просто нажмите эту кнопку.</p>
<h3>Компьютеры и телефоны</h3>
<ul>
<li><b>Mac, Windows 10/11, Chromebook</b> — всё работает в Chrome или Edge: синхронизация и графики.</li>
<li><b>Linux</b> — в Chrome Bluetooth для сайтов пока экспериментальный. Включите ещё один флаг так же, как в пункте 1 выше: <button type="button" class="copy" data-copy="chrome://flags/#enable-experimental-web-platform-features">Скопировать адрес</button>. Работает не на всех компьютерах.</li>
<li><b>Android</b> — в Chrome работает синхронизация, но выбрать папку нельзя: данные хранятся внутри браузера. В меню настроек есть «Сохранить файлы» (скачать history.csv и devices.csv) и «Добавить из файлов» (взять записи с другого устройства, уже сохранённое не пропадёт).</li>
<li><b>iPhone и iPad</b> — только графики: Apple не даёт сайтам Bluetooth. Нажмите «Открыть файлы», найдите папку с данными и отметьте оба файла: history.csv и devices.csv.</li>
<li><b>Firefox и Safari</b> на любом компьютере — только графики.</li>
</ul>
<p>Чтобы видеть данные на телефоне, храните папку в облаке, которое есть и там: iCloud Drive (Mac, iPhone, Windows), OneDrive, Google Диск или Dropbox.</p>
<h3>Как читать график</h3>
<ul>
<li>Вверху выберите, что смотреть — температуру или влажность — и за какой срок.</li>
<li>Чтобы рассмотреть кусок графика подробнее, проведите по нему пальцем или мышью с зажатой кнопкой. «Весь период» вернёт исходный масштаб.</li>
<li>Чтобы сравнить несколько комнат, выберите их названия над графиком.</li>
</ul>
<h3>«Настроить термометр»</h3>
<p>Этот пункт меню открывает сайт автора программы, которая работает внутри термометра. Там можно, например, поменять, как часто он измеряет. Если всё работает, заходить туда не нужно.</p>`,
  },
  en: {
    home: 'Home', rooms: 'Rooms', prefs: 'Settings', lang: 'Language', theme: 'Theme',
    auto: 'Auto', light: 'Light', dark: 'Dark',
    setup: 'Configure thermometer', setupTitle: 'pvvx page: advertising interval, units, firmware',
    folderLabel: 'Data folder', folderTitle: 'Where history.csv and devices.csv live. Click to choose another folder',
    sync: 'Sync', open: 'Open files', back: '‹ Home',
    metric: 'Metric', temp: 'Temperature', hum: 'Humidity', pickAria: 'Rooms on the chart', period: 'Period',
    day: 'Day', week: 'Week', month: 'Month', year: 'Year', all: 'All',
    dragHint: 'Drag across the chart to zoom in', reset: 'Full range', chartEmpty: 'No data for this period',
    addTitle: 'New thermometer', connecting: 'Connecting…', roomName: 'Room name', roomPh: 'e.g. Kitchen',
    cancel: 'Cancel', refresh: 'Refresh', addOk: 'It’s mine, add it',
    justNow: 'just now', noDataYet: 'No data yet — sync to load it', dataAt: 'Last reading: {time}',
    addFirstTitle: 'Add your first thermometer',
    addFirstText: 'Put the thermometer near this device. Chrome will list nearby devices — pick yours, check the readings and give it a name.',
    addThermometer: 'Add thermometer', noThermTitle: 'Open your data files', noThermText: 'Both files from your data folder are needed — pick them together or one at a time. Sync isn’t available here: it works in Chrome or Edge on a computer and in Chrome on Android.', fileDevices: 'thermometer list', fileHistory: 'readings',
    import: 'Add from files', importTitle: 'Add records from history.csv and devices.csv made on another device. Nothing already saved is lost',
    save: 'Save files', saveTitle: 'Download history.csv and devices.csv to open them on another device',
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
<p>This page tracks temperature and humidity in your home — over a day, week, month or year. The thermometers record readings on their own on a schedule (usually every half hour); this page collects them over Bluetooth and saves them to files on your computer. The data goes nowhere else.</p>
<h3>Which thermometers work</h3>
<p>Right now it works with one model only: <b>Xiaomi Mijia LYWSD03MMC</b> — the small square thermometer with a display. It also requires the free <b>pvvx</b> firmware (also called ATC_MiThermometer), as Xiaomi’s stock firmware doesn’t let you download the history. With pvvx firmware, the thermometer shows up in Chrome’s list with a name like <b>ATC_A1B2C3</b>.</p>
<p>pvvx firmware exists for other models too (Qingping, Miaomiaoce, etc.), but they haven’t been tested here yet and won’t appear in the list.</p>
<h3>How to install the pvvx firmware</h3>
<p>You do it once, over Bluetooth — no wires, no opening the case. It takes a few minutes.</p>
<ol>
<li>Put a fresh battery in the thermometer: below 40% the update can fail.</li>
<li>On your computer, open the <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">firmware page</a> in Chrome (it’s also “Configure thermometer” in the menu).</li>
<li>Press <b>Connect</b> and pick <b>LYWSD03MMC</b> in the list.</li>
<li>If a <b>Do Activation</b> button appears, press it.</li>
<li>Press the <b>Custom Firmware</b> button (with a version number), then <b>Start Flashing</b>. Keep the thermometer close and don’t close the tab until it’s done.</li>
<li>The thermometer will restart and appear as <b>ATC_…</b>. You can now add it here.</li>
</ol>
<p>If step 3 or 4 fails, you probably have a thermometer made in 2025 — its first update requires extra steps described on the <a href="https://github.com/pvvx/ATC_MiThermometer#readme" target="_blank" rel="noopener">firmware author’s site</a>.</p>
<h3>First time on a computer</h3>
<p>You need <b>Google Chrome</b>: Bluetooth doesn’t work in Safari.</p>
<ol>
<li><b>Let Chrome remember your thermometers.</b> Otherwise it will ask which thermometer to connect to every time. You only do this once:
<ol type="a">
<li>Press <button type="button" class="copy" data-copy="chrome://flags/#enable-web-bluetooth-new-permissions-backend">Copy address</button></li>
<li>Open a new tab in Chrome (⌘T on a Mac, Ctrl+T on Windows), click the address bar at the top, paste (⌘V or Ctrl+V) and press Enter.</li>
<li>Chrome’s advanced settings page opens with the right line highlighted: “Use the new permissions backend for Web Bluetooth”. In the dropdown to its right, choose <b>Enabled</b>.</li>
<li>A <b>Relaunch</b> button appears at the bottom. Press it — Chrome will restart and keep your open tabs.</li>
</ol></li>
<li><b>Choose where to store the data.</b> The page asks for a folder. The easiest option is a new folder in iCloud Drive, say “Thermometers” — then the data appears on your iPhone too. When Chrome asks for permission to modify files in the folder, allow it.</li>
<li><b>Add a thermometer.</b> Place it next to your computer and press “+ Thermometer”. Chrome lists nearby devices — pick yours and press “Pair”. Then breathe on the thermometer and press “Refresh”: if humidity went up, it’s definitely yours and not a neighbour’s. Give it a name, such as “Kitchen”.</li>
</ol>
<h3>After that</h3>
<p>About once a week, open the page and press “Sync”. The thermometer’s memory is small: if you wait too long, the oldest readings are lost.</p>
<p>After Chrome restarts, the page may ask you to “Allow access” to the folder — just press that button.</p>
<h3>Computers and phones</h3>
<ul>
<li><b>Mac, Windows 10/11, Chromebook</b> — everything works in Chrome or Edge: sync and charts.</li>
<li><b>Linux</b> — Bluetooth for websites is still experimental in Chrome. Turn on one more flag, the same way as in step 1 above: <button type="button" class="copy" data-copy="chrome://flags/#enable-experimental-web-platform-features">Copy address</button>. It doesn’t work on every computer.</li>
<li><b>Android</b> — sync works in Chrome, but you can’t choose a folder: the data stays inside the browser. The settings menu has “Save files” (download history.csv and devices.csv) and “Add from files” (bring in records from another device; nothing already saved is lost).</li>
<li><b>iPhone and iPad</b> — charts only: Apple doesn’t give websites Bluetooth. Press “Open files”, find the data folder and select both files: history.csv and devices.csv.</li>
<li><b>Firefox and Safari</b> on any computer — charts only.</li>
</ul>
<p>To see the data on your phone, keep the folder in a cloud drive that the phone has too: iCloud Drive (Mac, iPhone, Windows), OneDrive, Google Drive or Dropbox.</p>
<h3>Reading the chart</h3>
<ul>
<li>At the top, choose what to view — temperature or humidity — and the time range.</li>
<li>To inspect part of the chart more closely, drag across it with your finger, or click and drag with your mouse. Press “Full range” to zoom back out.</li>
<li>To compare rooms, select multiple rooms above the chart.</li>
</ul>
<h3>“Configure thermometer”</h3>
<p>This menu item opens the website of the developer who created the thermometer’s firmware. There you can, for example, change how often it takes readings. If everything works, you don’t need to change anything there.</p>`,
  },
  fr: {
    home: 'Maison', rooms: 'Pièces', prefs: 'Réglages', lang: 'Langue', theme: 'Thème',
    auto: 'Auto', light: 'Clair', dark: 'Sombre',
    setup: 'Configurer le thermomètre', setupTitle: 'Page pvvx : intervalle d’annonce, unités, firmware',
    folderLabel: 'Dossier de données', folderTitle: 'Emplacement de history.csv et devices.csv. Cliquez pour choisir un autre dossier',
    sync: 'Synchroniser', open: 'Ouvrir les fichiers', back: '‹ Maison',
    metric: 'Mesure', temp: 'Température', hum: 'Humidité', pickAria: 'Pièces sur le graphique', period: 'Période',
    day: 'Jour', week: 'Semaine', month: 'Mois', year: 'Année', all: 'Tout',
    dragHint: 'Glissez sur le graphique pour zoomer', reset: 'Toute la période', chartEmpty: 'Aucune donnée pour cette période',
    addTitle: 'Nouveau thermomètre', connecting: 'Connexion…', roomName: 'Nom de la pièce', roomPh: 'Par ex. Cuisine',
    cancel: 'Annuler', refresh: 'Actualiser', addOk: 'C’est le mien — ajouter',
    justNow: 'à l’instant', noDataYet: 'Pas encore de données — synchronisez', dataAt: 'Données : {time}',
    addFirstTitle: 'Ajoutez votre premier thermomètre',
    addFirstText: 'Placez le thermomètre près de cet appareil. Chrome affichera les appareils à proximité — choisissez le vôtre, vérifiez les mesures et nommez-le.',
    addThermometer: 'Ajouter un thermomètre', noThermTitle: 'Ouvrez vos fichiers de données', noThermText: 'Les deux fichiers du dossier de données sont nécessaires — ouvrez-les ensemble ou l’un après l’autre. La synchronisation n’est pas disponible ici : elle fonctionne dans Chrome ou Edge sur ordinateur et dans Chrome sur Android.', fileDevices: 'liste des thermomètres', fileHistory: 'mesures',
    import: 'Ajouter depuis des fichiers', importTitle: 'Ajouter les mesures de history.csv et devices.csv venant d’un autre appareil. Rien de ce qui est déjà enregistré n’est perdu',
    save: 'Enregistrer les fichiers', saveTitle: 'Télécharger history.csv et devices.csv pour les ouvrir sur un autre appareil',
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
<p>Cette page affiche la température et l’humidité chez vous — sur un jour, une semaine, un mois ou un an. Les thermomètres enregistrent automatiquement leurs mesures selon un intervalle réglable (en général toutes les demi-heures) ; la page les récupère en Bluetooth et les enregistre dans des fichiers sur votre ordinateur. Les données ne vont nulle part ailleurs.</p>
<h3>Quels thermomètres sont compatibles</h3>
<p>Pour l’instant, la page ne fonctionne qu’avec un seul modèle : <b>Xiaomi Mijia LYWSD03MMC</b> — le petit thermomètre carré avec écran. Et seulement s’il utilise le firmware gratuit <b>pvvx</b> (appelé aussi ATC_MiThermometer) : le logiciel d’origine de Xiaomi ne permet pas de récupérer l’historique. Avec pvvx, le thermomètre apparaît dans la liste de Chrome sous un nom du type <b>ATC_A1B2C3</b>.</p>
<p>Le firmware pvvx existe aussi pour d’autres modèles (Qingping, Miaomiaoce, etc.), mais ils n’ont pas encore été testés avec cette page et n’apparaîtront pas dans la liste.</p>
<h3>Installer le firmware pvvx</h3>
<p>À faire une seule fois, en Bluetooth — sans fil ni démontage. Comptez quelques minutes.</p>
<ol>
<li>Mettez une pile neuve dans le thermomètre : en dessous de 40 %, la mise à jour peut échouer.</li>
<li>Sur votre ordinateur, ouvrez la <a href="https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html" target="_blank" rel="noopener">page du firmware</a> dans Chrome (c’est aussi « Configurer le thermomètre » dans le menu).</li>
<li>Appuyez sur <b>Connect</b> et choisissez <b>LYWSD03MMC</b> dans la liste.</li>
<li>Si un bouton <b>Do Activation</b> apparaît, appuyez dessus.</li>
<li>Appuyez sur le bouton <b>Custom Firmware</b> (avec un numéro de version), puis sur <b>Start Flashing</b>. Gardez le thermomètre à proximité et ne fermez pas l’onglet avant la fin.</li>
<li>Le thermomètre redémarre et s’appelle désormais <b>ATC_…</b>. Vous pouvez l’ajouter ici.</li>
</ol>
<p>Si l’étape 3 ou 4 échoue, votre thermomètre date probablement de 2025 — la première mise à jour nécessite alors une procédure particulière, décrite sur le <a href="https://github.com/pvvx/ATC_MiThermometer#readme" target="_blank" rel="noopener">site de l’auteur du firmware</a> (en anglais).</p>
<h3>Première utilisation sur ordinateur</h3>
<p>Il faut le navigateur <b>Google Chrome</b> : le Bluetooth ne fonctionne pas dans Safari.</p>
<ol>
<li><b>Autorisez Chrome à mémoriser vos thermomètres.</b> Sinon, il demandera à chaque fois à quel thermomètre se connecter. À faire une seule fois :
<ol type="a">
<li>Appuyez sur <button type="button" class="copy" data-copy="chrome://flags/#enable-web-bluetooth-new-permissions-backend">Copier l’adresse</button></li>
<li>Ouvrez un nouvel onglet dans Chrome (⌘T sur Mac, Ctrl+T sur Windows), cliquez dans la barre d’adresse en haut, collez (⌘V ou Ctrl+V) et appuyez sur Entrée.</li>
<li>La page des réglages avancés de Chrome s’ouvre, la bonne ligne est surlignée : « Use the new permissions backend for Web Bluetooth ». Dans la liste à droite, choisissez <b>Enabled</b>.</li>
<li>Un bouton <b>Relaunch</b> (« Relancer ») apparaît en bas. Appuyez dessus — Chrome redémarre et conserve vos onglets ouverts.</li>
</ol></li>
<li><b>Choisissez où enregistrer les données.</b> La page demande un dossier. Le plus simple : créer un dossier dans iCloud Drive, par exemple « Thermomètres » — les données seront alors visibles aussi sur votre iPhone. Quand Chrome demande si la page peut modifier les fichiers du dossier, acceptez.</li>
<li><b>Ajoutez un thermomètre.</b> Posez-le près de votre ordinateur et appuyez sur « + Thermomètre ». Chrome affiche les appareils à proximité — choisissez le vôtre et appuyez sur « Associer ». Soufflez ensuite sur le thermomètre et appuyez sur « Actualiser » : si l’humidité monte, c’est bien le vôtre et pas celui du voisin. Donnez-lui un nom, par exemple « Cuisine ».</li>
</ol>
<h3>Ensuite</h3>
<p>Environ une fois par semaine, ouvrez la page et appuyez sur « Synchroniser ». La mémoire du thermomètre est limitée : si vous attendez trop, les mesures les plus anciennes sont perdues.</p>
<p>Après un redémarrage de Chrome, la page peut demander « Autoriser l’accès » au dossier — appuyez simplement sur ce bouton.</p>
<h3>Ordinateurs et téléphones</h3>
<ul>
<li><b>Mac, Windows 10/11, Chromebook</b> — tout fonctionne dans Chrome ou Edge : synchronisation et graphiques.</li>
<li><b>Linux</b> — dans Chrome, le Bluetooth pour les sites est encore expérimental. Activez un indicateur de plus, comme à l’étape 1 ci-dessus : <button type="button" class="copy" data-copy="chrome://flags/#enable-experimental-web-platform-features">Copier l’adresse</button>. Ça ne marche pas sur tous les ordinateurs.</li>
<li><b>Android</b> — la synchronisation marche dans Chrome, mais on ne peut pas choisir de dossier : les données restent dans le navigateur. Le menu des réglages propose « Enregistrer les fichiers » (télécharger history.csv et devices.csv) et « Ajouter depuis des fichiers » (récupérer les mesures d’un autre appareil ; rien n’est perdu).</li>
<li><b>iPhone et iPad</b> — graphiques seulement : Apple ne donne pas le Bluetooth aux sites. Appuyez sur « Ouvrir les fichiers », trouvez le dossier de données et sélectionnez les deux fichiers : history.csv et devices.csv.</li>
<li><b>Firefox et Safari</b> sur n’importe quel ordinateur — graphiques seulement.</li>
</ul>
<p>Pour voir les données sur le téléphone, gardez le dossier dans un cloud présent aussi sur le téléphone : iCloud Drive (Mac, iPhone, Windows), OneDrive, Google Drive ou Dropbox.</p>
<h3>Lire le graphique</h3>
<ul>
<li>En haut, choisissez la mesure à afficher — température ou humidité — et sur quelle période.</li>
<li>Pour voir une zone de plus près, glissez le doigt dessus, ou maintenez le bouton de la souris enfoncé en déplaçant le curseur. Appuyez sur « Toute la période » pour revenir à la vue complète.</li>
<li>Pour comparer plusieurs pièces, sélectionnez-les au-dessus du graphique.</li>
</ul>
<h3>« Configurer le thermomètre »</h3>
<p>Cette option du menu ouvre le site de l’auteur du logiciel interne (firmware) du thermomètre. Vous pouvez y modifier, par exemple, la fréquence des mesures. Si tout fonctionne, inutile d’y aller.</p>`,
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
  document.title = t('home');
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
