# Days of your life

A minimal calendar where each square represents one day of your life.

[Open the live demo](https://lgg.github.io/days-of-your-life/)

## Features

- Enter your birth date to see lived days, today, and future days on an 80-year reference calendar (not a lifespan prediction).
- Light, true-black dark, and system themes; your theme preference is remembered.
- Responsive layout, day details, keyboard navigation, and a shortcut to today.
- Save a self-contained HTML copy that works offline and recalculates the calendar as time passes.
- Print-friendly calendar.
- No account, analytics, network requests for calendar generation, or runtime dependencies.

## Run locally

Open `index.html` in your browser. No build step or installation is required.

To run the calendar logic tests using Node.js 18 or newer:

```sh
npm test
```

## Roadmap

- [ ] Print-ready PDF export (A4/A3, vector output, single- and multi-page layouts).
- [ ] Full-calendar image export (high-resolution PNG and scalable SVG, light/dark options).
- [ ] Verify on physical iOS and Android phones and tablets, including printing and downloads.
- [ ] Add export regression tests and update screenshots for both themes.

Track progress and acceptance criteria in [Roadmap #1](https://github.com/lgg/days-of-your-life/issues/1).

## Credits

MIT license · [lgg](https://github.com/lgg)

Original idea: [dexif/YourLife](https://github.com/dexif/YourLife).
Inspired by [36 by Vadim Makishvili](https://www.youtube.com/watch?v=xPPCzryZK44).
Thanks to [rndme/download](https://github.com/rndme/download), used by the original version.
