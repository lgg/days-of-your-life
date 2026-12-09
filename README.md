<div align="center">
  <img src="assets/icon.svg" width="88" height="88" alt="Days of your life icon">

  <h1>Days of your life</h1>

  <p><strong>One square. One day.</strong></p>

  <p>A minimalist calendar of your life.<br>
  See the days you've lived and the time ahead, one square at a time.</p>

  <p>
    <a href="https://lgg.github.io/days-of-your-life/"><img src="https://img.shields.io/badge/OPEN%20CALENDAR-B52D34?style=for-the-badge" alt="Open calendar"></a>
  </p>

  <p>
    <a href="package.json"><img src="https://img.shields.io/badge/version-v2.6.5-555555" alt="Version 2.6.5"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-007ec6" alt="MIT license"></a>
    <a href="https://lgg.github.io/days-of-your-life/"><img src="https://img.shields.io/badge/platform-browser-555555" alt="Browser"></a>
    <img src="https://img.shields.io/badge/runtime%20dependencies-0-43853d" alt="Zero runtime dependencies">
  </p>

  <p>
    <a href="#how-it-works">How it works</a> ·
    <a href="#features">Features</a> ·
    <a href="#export-and-print">Export</a> ·
    <a href="#population-comparison">Statistics</a> ·
    <a href="#run-locally">Run locally</a> ·
    <a href="#development">Development</a>
  </p>
</div>

---

## How it works

Enter your birth date and a target age. The default is **80 years**, but you can choose any whole age from 1 to 150.

| Square | Meaning |
| :---: | --- |
| ■ | A day you've lived |
| □ | A day ahead |
| 🟥 | Today |

The calendar uses actual dates, including leap years. If you've already passed your target age, every lived day is still shown and the reference percentage can exceed 100%.

Your target age is a personal reference, not a prediction of lifespan.

## Features

| | |
| --- | --- |
| **Life statistics** | Days and years lived and remaining, reference percentage, and remaining winters in Russian. Years are displayed to one decimal place. |
| **Calendar navigation** | Select any square, navigate with the keyboard, jump to today, or find a date or numbered day (birth date = day 1). |
| **Light and dark themes** | White and true-black themes, automatically matching your system until you manually switch. |
| **Localization** | English and Russian, automatic browser-language detection, bundled SVG flag icons, localized dates, numbers and exports. The locale registry is designed for additional languages. |
| **Population comparison** | Optional sex and region, with a sourced life-expectancy benchmark independent of your target. |
| **Export and print** | Download PDF, PNG, SVG or standalone HTML; print directly from the browser. |
| **Local preferences** | Restore your last valid calendar and preferences automatically. Reset them with the header icon. |
| **Responsive and offline** | A self-contained HTML app for desktop and mobile, without a build step or runtime dependencies. |

<details>
<summary>Calendar navigation and controls</summary>

- **Go to today** scrolls to the current day.
- **Go to day** accepts a day number or a date, with a live preview and range validation. Both inputs are available immediately; the last edited nonempty field takes precedence. Invalid active input is never silently ignored.
- Search values are remembered while the page is open and reset when the page reloads or the birth date changes.
- The question-mark button opens explanations and data sources. Dialogs can be closed using the close icon, Escape or a click outside.

</details>

## Export and print

Select **Export** after generating your calendar.

| Format | Options |
| --- | --- |
| **PDF** | Vector day squares, A4/A3, portrait/landscape, single-page or multi-page layout; page count and square size shown before export. |
| **PNG** | Full calendar at 2× resolution, light/dark/current theme. |
| **SVG** | Scalable full-calendar image, light/dark/current theme. |
| **HTML** | Standalone interactive calendar that works offline and updates as days pass. |
| **Print** | Browser print dialog with ink-friendly styling. |

All static exports include the complete calendar, not just the visible area. Statistics are optional.

> **Printing tip:** Highlight today is off by default. The current square stays empty in PDF, PNG, SVG and print, so you can mark it by hand. The interactive calendar continues to highlight today automatically.

<details>
<summary>Export details</summary>

PDF labels use selectable text, with an embedded Unicode font for Cyrillic; day squares remain vector graphics. For exceptionally large images, choose SVG. If an automatic download is blocked, use the displayed download link. Changing export settings clears the previous download to prevent accidental reuse.

</details>

## Population comparison

Select an optional sex and comparison region to see the population's life expectancy at birth. Without a sex selection, the both-sex figure is used. The default region follows the interface language but can be overridden.

| Region | Data year | Both sexes | Male | Female |
| --- | ---: | ---: | ---: | ---: |
| Russia & CIS (8 countries) | 2023 | 74.7 | 71.3 | 78.2 |
| Russia | 2023 | 73.4 | 68.0 | 78.7 |
| US & EU | 2024 | 80.3 | 77.7 | 82.8 |
| United States | 2024 | 79.0 | 76.5 | 81.4 |
| European Union | 2024 | 81.5 | 78.9 | 84.1 |

Values are in years and describe populations, not personal remaining life expectancy. **Use as target** applies the rounded benchmark only when explicitly selected.

<details>
<summary>Data sources and methodology</summary>

- [CIS-Stat 2020–2023, p. 53](https://new.cisstat.org/documents/20143/870676/Monitoring%2Bof%2Blife%2Bquality%2Bindicators%2Bin%2Bthe%2Bcountries%2Bof%2Bthe%2BCom-monwealth%2Bof%2BIndependent%2BStates%2B2020-2023%2B%28statistical%2Babstract%2C%2Benglish%29.pdf/3932d6e6-530e-d738-e504-69cbe0bbf629?download=true&t=1733395231662&version=1.1#page=55) — arithmetic mean of eight available complete national rows: Russia, Azerbaijan, Armenia, Kazakhstan, Kyrgyzstan, Moldova, Tajikistan and Uzbekistan.
- [CDC/NCHS, Mortality in the United States, 2024](https://www.cdc.gov/nchs/products/databriefs/db548.htm) — US 2024 values.
- [Eurostat, Mortality and life expectancy statistics](https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Mortality_and_life_expectancy_statistics) — EU 2024 values.

The combined Russia & CIS and US & EU benchmarks are unweighted arithmetic means, not official pooled population estimates. The data are bundled in the app as a dated snapshot; no external API or geolocation lookup is used.

</details>

## Privacy and preferences

All calculations and file generation happen on your device. No account, analytics, location lookup or server-side processing is required.

Birth date, target age, sex, region, language, theme and export preferences are saved in local browser storage. Invalid edits do not replace the last valid calendar. If the browser blocks storage writes, a warning is shown. The reset icon clears this application's saved preferences without affecting other applications on the same origin. Highlight today always starts unchecked.

Standalone HTML exports contain their own calendar data and use a separate language/theme preference namespace. Resetting an exported file does not erase the website's calendar profile. Share them only if you intend to share that information.

## Run locally

```sh
git clone https://github.com/lgg/days-of-your-life.git
cd days-of-your-life
```

Open [`index.html`](index.html) in your browser. No installation, server or build step is required.

## Development

The application is plain HTML, CSS and JavaScript. Translations are centralized in the locale registry in `index.html`. With more than two registered languages, the flag toggle becomes a language menu. The static site can be published directly from the root of `master` using GitHub Pages; no build or separate publishing branch is required.

**Unit and regression tests** (Node.js 18+):

```sh
npm test
```

<details>
<summary>Optional browser QA (Chromium, Firefox and WebKit)</summary>

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium firefox webkit
npm run test:browser
```

Set `BROWSER=chromium` to select an engine and `SCREENSHOTS=1` to save screenshots in `qa/screenshots/`. Playwright is a development-only tool, not a runtime dependency.

</details>

See [completed roadmap #1](https://github.com/lgg/days-of-your-life/issues/1) for implementation history. Browser QA remains available as an optional development check.

## Credits and license

Created by [lgg](https://github.com/lgg). Based on the original idea by [dexif/YourLife](https://github.com/dexif/YourLife) and inspired by [36 by Vadim Makishvili](https://www.youtube.com/watch?v=xPPCzryZK44).

Thanks to [rndme/download](https://github.com/rndme/download), used by the original version. Unicode PDF text uses [Roboto Regular](https://github.com/googlefonts/roboto-classic), licensed under the SIL Open Font License 1.1 (included in the standalone HTML source).

Released under the [MIT License](LICENSE).
