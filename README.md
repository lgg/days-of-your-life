# Days of your life

A minimal calendar where each square represents one day of your life.

[Open the live demo](https://lgg.github.io/days-of-your-life/)

## Features

- Enter your birth date to see lived days, today, and future days on a configurable reference calendar (target age defaults to 80; accepts 1–150 years) — not a lifespan prediction.
- Two theme icons: light and true-black dark. The system theme is used automatically on every visit until you explicitly click either icon; that choice is saved locally. Clearing site data restores automatic detection.
- English and Russian, automatically selected from browser language until manually changed. Language choices are saved locally; additional languages can be added to the locale registry; the flag controls become a dropdown when more than two languages are registered.
- Days and years lived/remaining (one decimal place for years), plus remaining winter starts in Russian (December 1, inclusive of today, before the target birthday).
- Responsive layout, day details, keyboard navigation, and a shortcut to today.
- No account, analytics, network requests for calendar generation, or runtime dependencies.

The selected target age applies to the calendar, statistics, PDF, PNG, SVG, printing, and saved interactive HTML. If you have already passed the target age, the calendar still shows every lived day and the reference percentage can exceed 100%.

## Export and print

Open **Export** after generating a calendar.

| Format | Options |
| --- | --- |
| PDF | Vector output, A4/A3, portrait/landscape, single-page overview or larger multi-page layout |
| PNG | Full calendar at 2× resolution, mobile-safe layout, current/light/dark theme |
| SVG | Scalable full-calendar image, current/light/dark theme |
| HTML | Standalone interactive offline calendar; date markers update automatically |
| Print | Browser printing, with paper settings controlled by the print dialog |

**Highlight today** is off by default for PDF, PNG, SVG and Print. Today becomes an empty square, so printed calendars can be marked by hand without a permanently red day. Enable it if you want the red marker in a snapshot. Statistics are optional for static exports. All exports follow the selected language. PDF day squares remain vector; non-Latin PDF labels use high-resolution browser-rendered text masks. PDFs use an ink-friendly white background; image exports follow the selected image theme. The PDF controls show the page count and physical square size before downloading. If the automatic download is blocked, use the visible download link. For exceptionally large images, use SVG.

## Run locally

Open `index.html` in your browser. No build step or installation is required.

To run the calendar and export logic tests using Node.js 18 or newer:

```sh
npm test
```

Optional browser QA (Chromium, Firefox and WebKit; no runtime dependency):

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium firefox webkit
npm run test:browser
```

Set `BROWSER=chromium` to run a single engine and `SCREENSHOTS=1` to save local screenshots in `qa/screenshots/`.

## Remaining verification

- [ ] Verify on physical iOS and Android phones and tablets, including printing and downloads.
- [ ] Verify actual rendering and downloads in Chrome, Firefox and Safari.
- [ ] Update screenshots for both themes.

Track progress and acceptance criteria in [Roadmap #1](https://github.com/lgg/days-of-your-life/issues/1).

## Credits

MIT license · [lgg](https://github.com/lgg)

Original idea: [dexif/YourLife](https://github.com/dexif/YourLife).
Inspired by [36 by Vadim Makishvili](https://www.youtube.com/watch?v=xPPCzryZK44).
Thanks to [rndme/download](https://github.com/rndme/download), used by the original version.
