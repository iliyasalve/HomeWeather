// Language and theme. Both are remembered in localStorage; language defaults to the browser's, theme to the system's.
const D = {
  ru: {
    home: 'Дом', rooms: 'Комнаты', prefs: 'Настройки', lang: 'Язык', theme: 'Тема',
    auto: 'Авто', light: 'Светлая', dark: 'Тёмная',
    setup: 'Настроить термометр', setupTitle: 'Страница pvvx: интервал рекламы, единицы, прошивка',
    folder: 'Папка с данными: «{name}»', folderTitle: 'Где лежат history.csv и devices.csv. Нажмите, чтобы выбрать другую папку',
    sync: 'Синхронизировать', open: 'Открыть файлы', back: '‹ Дом',
    metric: 'Показатель', temp: 'Температура', hum: 'Влажность', pickAria: 'Комнаты на графике', period: 'Период',
    day: 'Сутки', week: 'Неделя', month: 'Месяц', year: 'Год', all: 'Всё',
    dragHint: 'Проведите по графику, чтобы приблизить участок', reset: 'Весь период', chartEmpty: 'Нет данных за этот период',
    addTitle: 'Новый термометр', connecting: 'Подключаюсь…', roomName: 'Название комнаты', roomPh: 'Например, Кухня',
    cancel: 'Отмена', refresh: 'Обновить', addOk: 'Это мой, добавить',
    justNow: 'только что', noDataYet: 'Данных пока нет — синхронизируйте', dataAt: 'Данные на {time}',
    addFirstTitle: 'Добавьте первый термометр',
    addFirstText: 'Включите термометр рядом с компьютером. Chrome покажет список устройств — выберите свой, проверьте показания и дайте ему название.',
    addThermometer: 'Добавить термометр', noThermTitle: 'Нет термометров', noThermText: 'Откройте history.csv и devices.csv из папки с данными.',
    noData: 'Нет данных', lowBattery: 'Замените батарейку', addCard: '+ Термометр', compare: 'Сравнение',
    min: 'Мин', avg: 'Ср', max: 'Макс',
    pickInChrome: 'Выберите термометр в окне Chrome. Если их несколько, выберите тот, у которого сигнал сильнее.',
    alreadyAdded: 'Этот термометр уже добавлен как «{label}».',
    breathe: 'Подышите на термометр и нажмите «Обновить»: влажность должна вырасти. Так видно, что это ваш, а не соседский.',
    connectFailed: 'Не удалось подключиться: {msg}', humUp: 'Влажность выросла на {n} % — это ваш термометр',
    humDelta: 'Изменение влажности: {n} %', readFailed: 'Не удалось прочитать: {msg}', saveFailed: 'Не удалось сохранить: {msg}',
    added: '«{label}» добавлен. Нажмите «Синхронизировать», чтобы загрузить историю.',
    chooseInChrome: 'Выберите термометр в окне Chrome', syncing: 'Синхронизация…', syncingN: 'Синхронизация ({done}/{all})…',
    received: '{label}: получено {n}…', notFound: '{label}: не найден', nothing: 'Нечего синхронизировать',
    syncFailed: 'Синхронизация не удалась: {msg}',
    permTitle: 'Разрешите доступ к папке «{name}»',
    permText: 'Chrome спрашивает об этом после перезапуска. Данные остаются в папке, страница только читает и дописывает их.',
    allow: 'Разрешить доступ', whereTitle: 'Где хранить данные?',
    whereText: 'Выберите папку: страница будет хранить в ней историю (history.csv) и список термометров (devices.csv). Это обычные файлы — их можно открыть в Numbers или Excel.',
    chooseFolder: 'Выбрать папку',
    errTimeout: 'термометр не ответил за 20 с — поднесите ближе или проверьте батарейку',
    errConfig: 'Нет ответа на запрос настроек (55): прошивка не pvvx или термометр занят другим приложением',
    errMac: 'Термометр не сообщил MAC', errLive: 'Термометр не прислал показания',
  },
  en: {
    home: 'Home', rooms: 'Rooms', prefs: 'Settings', lang: 'Language', theme: 'Theme',
    auto: 'Auto', light: 'Light', dark: 'Dark',
    setup: 'Thermometer settings', setupTitle: 'pvvx page: advertising interval, units, firmware',
    folder: 'Data folder: “{name}”', folderTitle: 'Where history.csv and devices.csv live. Click to choose another folder',
    sync: 'Sync', open: 'Open files', back: '‹ Home',
    metric: 'Metric', temp: 'Temperature', hum: 'Humidity', pickAria: 'Rooms on the chart', period: 'Period',
    day: 'Day', week: 'Week', month: 'Month', year: 'Year', all: 'All',
    dragHint: 'Drag across the chart to zoom in', reset: 'Full range', chartEmpty: 'No data for this period',
    addTitle: 'New thermometer', connecting: 'Connecting…', roomName: 'Room name', roomPh: 'e.g. Kitchen',
    cancel: 'Cancel', refresh: 'Refresh', addOk: 'It’s mine, add it',
    justNow: 'just now', noDataYet: 'No data yet — sync to load it', dataAt: 'Data as of {time}',
    addFirstTitle: 'Add your first thermometer',
    addFirstText: 'Put the thermometer near the computer. Chrome will list nearby devices — pick yours, check the readings and give it a name.',
    addThermometer: 'Add thermometer', noThermTitle: 'No thermometers', noThermText: 'Open history.csv and devices.csv from your data folder.',
    noData: 'No data', lowBattery: 'Replace the battery', addCard: '+ Thermometer', compare: 'Comparison',
    min: 'Min', avg: 'Avg', max: 'Max',
    pickInChrome: 'Pick the thermometer in Chrome’s window. If there are several, pick the one with the strongest signal.',
    alreadyAdded: 'This thermometer is already added as “{label}”.',
    breathe: 'Breathe on the thermometer and press “Refresh”: humidity should rise. That shows it’s yours, not a neighbour’s.',
    connectFailed: 'Couldn’t connect: {msg}', humUp: 'Humidity rose by {n} % — this is your thermometer',
    humDelta: 'Humidity change: {n} %', readFailed: 'Couldn’t read: {msg}', saveFailed: 'Couldn’t save: {msg}',
    added: '“{label}” added. Press “Sync” to load its history.',
    chooseInChrome: 'Pick the thermometer in Chrome’s window', syncing: 'Syncing…', syncingN: 'Syncing ({done}/{all})…',
    received: '{label}: {n} received…', notFound: '{label}: not found', nothing: 'Nothing to sync',
    syncFailed: 'Sync failed: {msg}',
    permTitle: 'Allow access to folder “{name}”',
    permText: 'Chrome asks again after a restart. The data stays in the folder; the page only reads it and appends to it.',
    allow: 'Allow access', whereTitle: 'Where should data be kept?',
    whereText: 'Choose a folder: the page will keep the history (history.csv) and the thermometer list (devices.csv) there. They are plain files you can open in Numbers or Excel.',
    chooseFolder: 'Choose folder',
    errTimeout: 'the thermometer did not answer within 20 s — bring it closer or check the battery',
    errConfig: 'No answer to the settings request (55): not pvvx firmware, or another app is using the thermometer',
    errMac: 'The thermometer did not report its MAC', errLive: 'The thermometer sent no readings',
  },
  fr: {
    home: 'Maison', rooms: 'Pièces', prefs: 'Réglages', lang: 'Langue', theme: 'Thème',
    auto: 'Auto', light: 'Clair', dark: 'Sombre',
    setup: 'Réglages du thermomètre', setupTitle: 'Page pvvx : intervalle d’annonce, unités, firmware',
    folder: 'Dossier de données : « {name} »', folderTitle: 'Emplacement de history.csv et devices.csv. Cliquez pour choisir un autre dossier',
    sync: 'Synchroniser', open: 'Ouvrir les fichiers', back: '‹ Maison',
    metric: 'Mesure', temp: 'Température', hum: 'Humidité', pickAria: 'Pièces sur le graphique', period: 'Période',
    day: 'Jour', week: 'Semaine', month: 'Mois', year: 'Année', all: 'Tout',
    dragHint: 'Faites glisser sur le graphique pour zoomer', reset: 'Toute la période', chartEmpty: 'Aucune donnée pour cette période',
    addTitle: 'Nouveau thermomètre', connecting: 'Connexion…', roomName: 'Nom de la pièce', roomPh: 'Par ex. Cuisine',
    cancel: 'Annuler', refresh: 'Actualiser', addOk: 'C’est le mien, ajouter',
    justNow: 'à l’instant', noDataYet: 'Pas encore de données — synchronisez', dataAt: 'Données à {time}',
    addFirstTitle: 'Ajoutez votre premier thermomètre',
    addFirstText: 'Placez le thermomètre près de l’ordinateur. Chrome affichera les appareils à proximité — choisissez le vôtre, vérifiez les valeurs et nommez-le.',
    addThermometer: 'Ajouter un thermomètre', noThermTitle: 'Aucun thermomètre', noThermText: 'Ouvrez history.csv et devices.csv depuis le dossier de données.',
    noData: 'Aucune donnée', lowBattery: 'Remplacez la pile', addCard: '+ Thermomètre', compare: 'Comparaison',
    min: 'Min', avg: 'Moy', max: 'Max',
    pickInChrome: 'Choisissez le thermomètre dans la fenêtre de Chrome. S’il y en a plusieurs, prenez celui au signal le plus fort.',
    alreadyAdded: 'Ce thermomètre est déjà ajouté sous le nom « {label} ».',
    breathe: 'Soufflez sur le thermomètre et appuyez sur « Actualiser » : l’humidité doit monter. Cela prouve que c’est le vôtre, pas celui du voisin.',
    connectFailed: 'Connexion impossible : {msg}', humUp: 'L’humidité a augmenté de {n} % — c’est votre thermomètre',
    humDelta: 'Variation d’humidité : {n} %', readFailed: 'Lecture impossible : {msg}', saveFailed: 'Enregistrement impossible : {msg}',
    added: '« {label} » ajouté. Appuyez sur « Synchroniser » pour charger l’historique.',
    chooseInChrome: 'Choisissez le thermomètre dans la fenêtre de Chrome', syncing: 'Synchronisation…', syncingN: 'Synchronisation ({done}/{all})…',
    received: '{label} : {n} reçus…', notFound: '{label} : introuvable', nothing: 'Rien à synchroniser',
    syncFailed: 'Échec de la synchronisation : {msg}',
    permTitle: 'Autorisez l’accès au dossier « {name} »',
    permText: 'Chrome le redemande après un redémarrage. Les données restent dans le dossier ; la page se contente de les lire et d’y ajouter des lignes.',
    allow: 'Autoriser l’accès', whereTitle: 'Où garder les données ?',
    whereText: 'Choisissez un dossier : la page y gardera l’historique (history.csv) et la liste des thermomètres (devices.csv). Ce sont des fichiers ordinaires, lisibles dans Numbers ou Excel.',
    chooseFolder: 'Choisir un dossier',
    errTimeout: 'le thermomètre n’a pas répondu en 20 s — rapprochez-le ou vérifiez la pile',
    errConfig: 'Pas de réponse à la demande de réglages (55) : firmware autre que pvvx, ou thermomètre utilisé par une autre app',
    errMac: 'Le thermomètre n’a pas donné son adresse MAC', errLive: 'Le thermomètre n’a envoyé aucune valeur',
  },
};
export const LANGS = { ru: 'Русский', en: 'English', fr: 'Français' };

const saved = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const lang = saved('lang') in D ? saved('lang')
  : (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2)).find((l) => l in D) ?? 'en';

/** Translated string with {name} placeholders filled from vars. */
export const t = (key, vars = {}) => (D[lang][key] ?? D.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
export const num = (x, d = 1) => x.toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d });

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
