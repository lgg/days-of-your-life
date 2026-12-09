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
    <a href="package.json"><img src="https://img.shields.io/badge/version-v2.7.1-555555" alt="Version 2.7.1"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-007ec6" alt="MIT license"></a>
    <a href="https://lgg.github.io/days-of-your-life/"><img src="https://img.shields.io/badge/platform-browser-555555" alt="Browser"></a>
    <img src="https://img.shields.io/badge/runtime%20dependencies-0-43853d" alt="Zero runtime dependencies">
  </p>

  <p>
    <a href="#how-it-works">How it works</a> ·
    <a href="#features">Features</a> ·
    <a href="#add-to-calendar">Add to calendar</a> ·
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
| **Calendar events** | Add any explicitly selected day as a localized, all-day event in Google Calendar, Outlook, Microsoft 365, Apple Calendar or another calendar via `.ics`. Remember your preferred calendar. |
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

## Add to calendar

Select any square (past, today or future), use the arrow keys, or use **Go to day** to find a milestone such as day 10,000. **Go to today** explicitly selects today. The **Add to calendar** action is always available in the sticky calendar toolbar, alongside the other actions. The automatically displayed current day is not an explicit selection: if no day has been chosen, a short notification explains how to select one instead of silently creating an event.

- Google Calendar, Outlook.com and Microsoft 365 open a prefilled event editor in a new tab; choose your calendar/account and save the event there.
- Apple Calendar and other calendar apps can import the downloaded `.ics` file (iCalendar / RFC 5545). On browsers supporting file sharing, **Share calendar file** also opens the device's share sheet.
- Events are single-day, all-day and non-recurring. The title and description use the current app language and selected day number.
- Your choice is remembered locally. The arrow beside the action lets you select another calendar or choose every time. The bottom date line stays compact and contains only the selected-day details.

No calendar API, account access or server integration is used. Importing an `.ics` file works without internet access; web calendar editors require connectivity and may require signing in. The browser cannot reliably detect your default calendar app. External editors and file associations vary by device; use the universal `.ics` option if a direct link is unavailable.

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

All calculations and file generation happen on your device. No account, analytics, location lookup or server-side processing is required. When you explicitly open a web calendar or share an event file, its date, day number, title and description are provided to the selected service/app. The birth date is not sent as a separate field, although it can be inferred from the day number and event date.

Birth date, target age, sex, region, language, theme, preferred calendar and export preferences are saved in local browser storage. Invalid edits do not replace the last valid calendar. If the browser blocks storage writes, a transient notification is shown. Validation errors, calendar feedback and export results use the same accessible, localized notifications. Notifications appear above the bottom detail line without intercepting clicks outside the close button. They can be dismissed manually, expire after 8 seconds (10 for errors), and stay open while hovered or keyboard-focused. Data previews and the export download link remain available as controls, not status messages. The reset icon clears this application's saved preferences without affecting other applications on the same origin. Highlight today always starts unchecked.

Standalone HTML exports contain their own calendar data and use separate language, theme and preferred-calendar storage keys. Resetting an exported file does not erase the website's calendar profile. Share them only if you intend to share that information.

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

Set `BROWSER=chromium` to select an engine and `SCREENSHOTS=1` to save screenshots in `qa/screenshots/`. Playwright is a development-only tool, not a runtime dependency. The QA workflow runs the regression suite and all three browser engines on pull requests into `master`, using the matching Playwright container image.

</details>

See [completed roadmap #1](https://github.com/lgg/days-of-your-life/issues/1) for implementation history. Browser QA remains available as an optional development check.

## Credits and license

Created by [lgg](https://github.com/lgg). Based on the original idea by [dexif/YourLife](https://github.com/dexif/YourLife) and inspired by [36 by Vadim Makishvili](https://www.youtube.com/watch?v=xPPCzryZK44).

Thanks to [rndme/download](https://github.com/rndme/download), used by the original version. Unicode PDF text uses [Roboto Regular](https://github.com/googlefonts/roboto-classic), licensed under the SIL Open Font License 1.1 (included in the standalone HTML source).

Released under the [MIT License](LICENSE).
