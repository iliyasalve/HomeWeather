# HomeWeather — home thermometer history

A web page that shows the temperature and humidity history of Xiaomi LYWSD03MMC thermometers running the [pvvx](https://github.com/pvvx/ATC_MiThermometer) firmware. The data lives in CSV files in a folder you choose. No server, no database, no accounts.

**Open it: https://iliyasalve.github.io/HomeWeather/** (GitHub Pages, served over HTTPS, so Web Bluetooth works).

- **Chrome or Edge on a computer** connects to the thermometers over Web Bluetooth, downloads their history and appends it to the folder.
- **Chrome on Android** syncs too, but keeps the CSV files inside the browser (files go in and out through the menu).
- **Safari on iPhone and other browsers without Bluetooth** only show charts from CSV files opened by hand.

## Where it works

Sync needs two browser features: Web Bluetooth and folder access (File System Access API). Without folder access the page keeps the files in IndexedDB; without Bluetooth it only shows charts.

| System | Browser | Sync | Charts | Tested |
|---|---|---|---|---|
| macOS | Chrome, Edge | ✅ to a folder | ✅ | ✅ on a Mac |
| iOS, iPadOS | any | ❌ Apple gives websites no Bluetooth | ✅ from files | ✅ on an iPhone |
| Windows 10/11 | Chrome, Edge | ✅ to a folder | ✅ | ❌ |
| ChromeOS | Chrome | ✅ to a folder | ✅ | ❌ |
| Linux | Chrome | ⚠️ only with the `#enable-experimental-web-platform-features` flag, needs BlueZ ≥ 5.41 | ✅ | ❌ |
| Android 6+ | Chrome, Samsung Internet | ✅ inside the browser; files via “Save files” and “Add from files” | ✅ | ❌, only simulated in Chrome on a Mac |
| any | Firefox, Safari | ❌ no Web Bluetooth | ✅ from files | ✅ (Safari) |

Support is based on [caniuse: Web Bluetooth](https://caniuse.com/web-bluetooth), [caniuse: File System Access](https://caniuse.com/native-filesystem-api) and the [Web Bluetooth implementation status](https://github.com/WebBluetoothCG/web-bluetooth/blob/main/implementation-status.md). The `#enable-web-bluetooth-new-permissions-backend` flag (sync without the chooser) exists in Chrome on every system.

To see the data on a phone, keep the folder in a synced cloud drive: iCloud Drive (Mac, iPhone, Windows), OneDrive, Google Drive, Dropbox.

The page is in English, French or Russian, with an auto, light or dark theme. The user guide opens from the settings menu, “How to use”.

## Supported thermometers

Tested with one model: **Xiaomi Mijia LYWSD03MMC** with the [pvvx ATC_MiThermometer](https://github.com/pvvx/ATC_MiThermometer) firmware. The stock Xiaomi firmware won’t work: it has neither the 0x1F10/0x1F1F protocol nor the history.

- In the device chooser, `src/ble.js` filters devices by the names `ATC*` and `LYWSD03*`. The second prefix is there because Chrome on macOS may remember the stock name after reflashing.
- pvvx firmware also exists for other models: MHO-C401/C401N, CGG1, CGDK2, MJWSD05MMC and more. According to the pvvx README they use the same commands, but they haven’t been tested with this page and don’t pass the name filter.
- The firmware is installed over the air with [TelinkMiFlasher](https://pvvx.github.io/ATC_MiThermometer/TelinkMiFlasher.html): Connect → Do Activation → Custom Firmware → Start Flashing. The battery should be above 40%. LYWSD03MMC units on board B1.6 (made in 2025) and units with stock firmware 2.1.1_0159 need a separate first-time procedure, described in the pvvx README.

## Running

No build step and no dependencies: plain HTML, CSS and ES modules. ECharts comes from a CDN and is checked with an SRI hash.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open http://localhost:8000/ in Chrome. Web Bluetooth only works on `localhost` or over HTTPS.

To make Chrome remember the thermometers between reloads, turn on the `chrome://flags/#enable-web-bluetooth-new-permissions-backend` flag once. Without it `navigator.bluetooth.getDevices()` returns an empty list and the device chooser shows up on every sync.

The plain `http.server` sends no cache headers, so Chrome sometimes serves stale modules. Cmd+Shift+R or a server that sends `Cache-Control: no-cache` fixes it.

## Tests

```bash
npm test
```

This runs `node --test` with `TZ=Europe/Paris`. No external packages.

## Data

Both files are the exchange format between this page and a future Raspberry Pi hub. They are described in `src/csv.js`.

`devices.csv` lists only the thermometers a person added and confirmed. Sync never touches other devices, even nearby ones.

```
device,label,added_utc
ATC_A2B0BD,By the window,2026-12-13T04:45:38Z
```

`history.csv` is append-only. A record whose `(device, ts_utc)` pair is already there is not added again.

```
device,ts_utc,temp_c,humidity,battery_mv
ATC_A2B0BD,2026-12-12T18:17:04Z,23.15,50.97,2816
```

## Code layout

| File | What it does |
|------|--------------|
| `index.html`, `styles.css` | Markup and style (Apple Home look). The theme is set with `data-theme` on `<html>`. |
| `src/app.js` | Ties it all together: room cards, chart, adding a thermometer, sync, menu. |
| `src/prefs.js` | EN/FR/RU dictionaries, `t()`, number format, language and theme choice. |
| `src/chart.js` | Card sparklines (SVG) and the main chart (ECharts): drag to zoom, smooth switching. |
| `src/aggregate.js` | Period window, averaging into buckets, gaps in the data, low battery. |
| `src/csv.js` | Reading and writing CSV, dropping duplicates, merging imported files (`mergeFiles`). |
| `src/storage.js` | Folder via the File System Access API, its handle kept in IndexedDB. Without folder access (Android) the CSV files themselves live in IndexedDB and leave as downloads. Without Bluetooth: picking files only. |
| `src/ble.js` | Web Bluetooth: choosing a thermometer, live readings, downloading history. |
| `src/pvvx.js` | pvvx protocol: commands and reply parsing. Service `0x1F10`, characteristic `0x1F1F`. |
| `tests/` | Tests for `aggregate`, `csv`, `pvvx`. |

## Adding a language

1. In `src/prefs.js`, add an object to `D`, for example `de: {...}`, with the same keys as `en`. A key without a translation falls back to `en`.
2. Add the language to `LANGS` and it shows up in the menu.

Texts in the markup are marked with the `data-i18n` (text), `data-i18n-title`, `data-i18n-aria` and `data-i18n-ph` attributes.

## Web Bluetooth quirks (macOS, Chrome)

- After `startNotifications` the page waits about 1.5 s, otherwise macOS drops the first replies.
- Simultaneous connections to one thermometer hang, so sync goes one device at a time.
- A connection attempt times out after 20 s.
- `requestDevice()` may only be called inside a click handler, before any `await`.

## Moving to a Raspberry Pi

The page is static, so any web server can host it. On a Pi, a service would collect the data and write the same `history.csv` and `devices.csv`. The page then just reads the files and needs no Bluetooth in the browser.

## License

[MIT](LICENSE). The pvvx firmware and ECharts are distributed under their own licenses.
