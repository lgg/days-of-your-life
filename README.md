# Days of your life

**One square. One day.**

A minimalist, interactive calendar of your life. See the days you've lived and the time ahead, one square at a time.

[**Open the live app →**](https://lgg.github.io/days-of-your-life/)

Version 2.6.1 · [MIT License](LICENSE) · English / Русский

## How it works

Enter your birth date and a target age (80 by default, configurable from 1 to 150). Each square represents a calendar day. Filled squares are lived days, empty squares are days ahead, and a red square marks today.

The calendar includes days and years lived and remaining, the percentage of your chosen reference span, and, in Russian, the number of remaining winter starts (December 1). Years are shown to one decimal place, using actual birthday intervals. If you have already passed your target age, every lived day is still shown and the percentage may exceed 100%.

The target is a personal reference, not a prediction of lifespan.

## Features

| | |
| --- | --- |
| **Personal calendar** | Configurable target age, leap-year-aware calculations, individual day details, keyboard navigation, and direct navigation to today, any date or a numbered day. |
| **Light & dark** | White and true-black themes. The sun or moon switches to the opposite theme. System preference is followed until you manually choose. |
| **English & Russian** | Browser-language detection, a single flag to switch languages, and localized dates, numbers, statistics and exports. |
| **Population comparison** | Optional sex and region selection, with a sourced life-expectancy benchmark independent of your target. |
| **Save & print** | Download a PDF, PNG, SVG or standalone interactive HTML file, or print directly from the browser. |
| **Local preferences** | Your last valid calendar and settings are restored automatically. No account or tracking. |
| **Responsive & offline** | Designed for desktop and mobile; one self-contained HTML file, no build step or runtime dependencies. |

The compact form keeps birth date, target age, sex and region together on desktop. The question-mark button opens explanations, privacy information and data sources. **Go to day** accepts a calendar date or a 1-based day number (birth date = day 1), shows both inputs without a mode switch, previews the matching day, rejects values outside the displayed calendar and highlights the selected square. If both inputs contain values, the last edited nonempty field takes precedence (invalid input is never silently ignored). The search state is remembered while the page is open, reset on reload or a different birth date, and never written to browser storage. Both dialogs support a close icon, Escape and clicking outside.

## Export & print

Select **Export** after generating a calendar.

| Format | Options |
| --- | --- |
| **PDF** | A4 or A3, portrait or landscape, compact single-page overview or readable multi-page layout. Page count and physical square size are shown before export. |
| **PNG** | Full calendar at 2× resolution, light, dark or current theme. |
| **SVG** | Scalable full-calendar image, light, dark or current theme. |
| **HTML** | Standalone interactive calendar that works offline and updates as days pass. |
| **Print** | Browser print dialog with ink-friendly styling. |

Static exports include the complete calendar, not just the visible area. Statistics are optional. PDF squares are vector graphics; non-Latin PDF labels use high-resolution text masks. For exceptionally large images, choose SVG. If an automatic download is blocked, use the displayed download link.

**Highlight today is off by default.** Today stays empty in PDF, PNG, SVG and printed calendars, ready to be marked by hand. Enable the option to include the red marker in a snapshot. The live calendar and interactive HTML continue to highlight today automatically.

## Population comparison

Choose an optional sex (not specified, male or female) and a comparison region. Without a sex selection, the published both-sex population figure is used.

The default region follows the interface language: Russia and CIS for Russian, US and EU for English. You can override it at any time.

| Region | Data year | Both sexes | Male | Female |
| --- | ---: | ---: | ---: | ---: |
| Russia & CIS (8 countries) | 2023 | 74.7 | 71.3 | 78.2 |
| Russia | 2023 | 73.4 | 68.0 | 78.7 |
| US & EU | 2024 | 80.3 | 77.7 | 82.8 |
| United States | 2024 | 79.0 | 76.5 | 81.4 |
| European Union | 2024 | 81.5 | 78.9 | 84.1 |

Values are period life expectancy at birth, in years. They are population statistics, not an estimate of your personal remaining years. The **Use as target** button explicitly applies the rounded benchmark; otherwise your chosen target is unchanged.

<details>
<summary>Data sources and methodology</summary>

- [CIS-Stat 2020–2023, p. 53](https://new.cisstat.org/documents/20143/870676/Monitoring%2Bof%2Blife%2Bquality%2Bindicators%2Bin%2Bthe%2Bcountries%2Bof%2Bthe%2BCom-monwealth%2Bof%2BIndependent%2BStates%2B2020-2023%2B%28statistical%2Babstract%2C%2Benglish%29.pdf/3932d6e6-530e-d738-e504-69cbe0bbf629?download=true&t=1733395231662&version=1.1#page=55) — arithmetic mean of eight available complete national rows: Russia, Azerbaijan, Armenia, Kazakhstan, Kyrgyzstan, Moldova, Tajikistan and Uzbekistan.
- [CDC/NCHS, Mortality in the United States, 2024](https://www.cdc.gov/nchs/products/databriefs/db548.htm) — US 2024 values.
- [Eurostat, Mortality and life expectancy statistics](https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Mortality_and_life_expectancy_statistics) — EU 2024 values.

The combined Russia & CIS and US & EU benchmarks are unweighted arithmetic means, not official pooled population estimates. The data are bundled in the app as a dated snapshot; no external API or geolocation lookup is used.

</details>

## Privacy & preferences

Calendar calculations and file generation happen entirely on your device. Your last valid birth date and target age, sex, comparison region, language, theme and export preferences are stored locally in your browser. Refreshing or reopening the app restores the calendar automatically. Invalid edits do not replace the last valid calendar.

The highlight-today option always starts unchecked. Use the reset icon in the header to clear the app’s saved preferences and return to automatic theme and language detection (other apps on the same origin are unaffected). Standalone HTML files contain their own calendar data and do not overwrite the website's saved calendar profile; share them only if you intend to share that information.

## Run locally

Download or clone this repository and open [`index.html`](index.html) in your browser.

```sh
git clone https://github.com/lgg/days-of-your-life.git
cd days-of-your-life
```

No installation, server or build step is required to use the app.

## Development

The application is plain HTML, CSS and JavaScript. Translations are centralized in the locale registry in `index.html`; adding a third language automatically changes the flag switch to a language menu. The `master` and `gh-pages` branches are kept synchronized.

**Unit and regression tests** (Node.js 18+):

```sh
npm test
```

**Optional browser QA** (Chromium, Firefox and WebKit):

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium firefox webkit
npm run test:browser
```

Use `BROWSER=chromium` to select one engine, or `SCREENSHOTS=1` to capture screenshots under `qa/screenshots/`. Playwright is a development-only tool, not an app dependency.

See [Roadmap & verification #1](https://github.com/lgg/days-of-your-life/issues/1) for remaining browser, device and screenshot checks.

## Credits & license

Created by [lgg](https://github.com/lgg). Original idea: [dexif/YourLife](https://github.com/dexif/YourLife). Inspired by [36 by Vadim Makishvili](https://www.youtube.com/watch?v=xPPCzryZK44).

Thanks to [rndme/download](https://github.com/rndme/download), used by the original version.

Released under the [MIT License](LICENSE).
