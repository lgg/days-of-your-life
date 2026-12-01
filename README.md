# Days of your life

A minimal calendar where each square represents one day of your life.

[Open the live demo](https://lgg.github.io/days-of-your-life/)

## Features

- Enter your birth date to see lived days, today, and future days on a configurable reference calendar (target age defaults to 80; accepts 1–150 years) — not a lifespan prediction.
- A single borderless theme toggle shows the opposite theme (sun for light, moon for true-black dark). The system theme is used automatically on every visit until you click the toggle; that choice is saved locally. Clearing site data restores automatic detection.
- English and Russian, automatically selected from browser language until manually changed. Language choices are saved locally; additional languages can be added to the locale registry; a single borderless flag shows the other language and switches on click. With more than two registered languages it becomes a dropdown.
- Days and years lived/remaining (one decimal place for years), plus remaining winter starts in Russian (December 1, inclusive of today, before the target birthday).
- Automatically restores the last valid generated calendar (birth date and target age), optional sex, comparison region, and export preferences from local storage. Today highlighting always starts off; invalid edits never replace the last valid calendar. Clearing site data removes these saved settings.
- Responsive layout, day details, keyboard navigation, and a shortcut to today.
- No account, analytics, network requests for calendar generation, or runtime dependencies.

The selected target age applies to the calendar, statistics, PDF, PNG, SVG, printing, and saved interactive HTML. If you have already passed the target age, the calendar still shows every lived day and the reference percentage can exceed 100%.

## Population comparison

Optional sex (not specified / male / female) and comparison region provide an independent life-expectancy-at-birth benchmark. The default region follows the interface language: Russian uses the eight CIS-Stat countries with complete 2023 data, including Russia; English uses the arithmetic mean of US and EU 2024 figures. The region can also be chosen explicitly. The default calendar target stays 80; the **Use as target** button explicitly applies the rounded population figure.

Sources (period life expectancy at birth, not an individual prognosis):

- [CIS-Stat 2020–2023, p. 53](https://new.cisstat.org/documents/20143/870676/Monitoring%2Bof%2Blife%2Bquality%2Bindicators%2Bin%2Bthe%2Bcountries%2Bof%2Bthe%2BCom-monwealth%2Bof%2BIndependent%2BStates%2B2020-2023%2B%28statistical%2Babstract%2C%2Benglish%29.pdf/3932d6e6-530e-d738-e504-69cbe0bbf629?download=true&t=1733395231662&version=1.1#page=55) — 2023 country values for Russia, Azerbaijan, Armenia, Kazakhstan, Kyrgyzstan, Moldova, Tajikistan, Uzbekistan; the benchmark is the unweighted arithmetic mean of these eight rows. Other countries lack comparable values in this table.
- [CDC/NCHS, Mortality in the United States, 2024](https://www.cdc.gov/nchs/products/databriefs/db548.htm) — total 79.0, male 76.5, female 81.4.
- [Eurostat, Mortality and life expectancy statistics](https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Mortality_and_life_expectancy_statistics) — EU 2024 total 81.5, male 78.9, female 84.1.

The US+EU value is the unweighted average of the two published aggregates, not an official combined population estimate. All data are bundled; no location lookup or external request is made. Sex and comparison region are saved locally in the browser and in exported interactive HTML, not on a server. Standalone HTML restores its own embedded calendar rather than the site's saved profile. Static exports include the benchmark when statistics are enabled.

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
