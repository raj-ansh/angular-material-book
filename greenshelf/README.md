# GreenShelf

GreenShelf is a houseplant-care tracker: the reference solution to the
exercises in *Angular Material — The Practical Guide*. Each chapter's
exercises build a piece of it, and Appendix D explains the solutions.
The file header of each source file names the exercises it answers.

## Requirements

- Node.js 22.22.3 or later 22.x, 24.15 or later 24.x, or 26
- npm 11
- Google Chrome or Chromium, for the accessibility tests only

## Commands

```bash
npm install
npm start          # http://localhost:4200
```

| Command | What it does |
|---|---|
| `npm run build` | Production build in `dist/greenshelf/browser` |
| `npm test` | Unit and component tests (Vitest, jsdom) in watch mode |
| `npm run test:ci` | The same tests, once |
| `npm run test:coverage` | Tests with a coverage report |
| `npm run test:tz` | The tests in three time zones (Exercise 19-5) |
| `npm run test:a11y` | axe-core tests of every page in headless Chromium |
| `npm run lint` | ESLint for TypeScript and templates |

To use the Chrome you already have for the accessibility tests:

```bash
CHROME_BIN=$(which google-chrome) npm run test:a11y
```

## What's where

| Feature | Files | Exercises |
|---|---|---|
| Plant model and helpers | `plants/plant.model.ts` | 1-5, 3-1 to 3-4 |
| Plant card, harness | `plants/plant-card/` | 4-1 to 4-5, 5-1, 5-2, 19-2 |
| Overdue directive, label pipe | `plants/overdue.ts`, `plants/watering-label-pipe.ts` | 5-4, 7-3 |
| Pinned plants | `core/pinned-store.ts` | 6-1, 6-2, 8-1, 8-2 |
| Plant list, filters in the URL | `plants/plant-list-page/`, `plants/plant-filter.ts` | 6-3, 7-1, 7-2, 7-4, 12-4, 13-2 |
| Store, clock, config, reminders | `plants/plant-store.ts`, `core/config.ts`, `plants/reminders.ts` | 8-1, 8-3, 8-4 |
| Theme | `styles.scss`, `core/theme-preference.ts` | 9-1, 9-3, 9-4 |
| Add plant form | `plants/plant-form/`, `plants/plant-draft.ts` | 10-1 to 10-3, 11-2 to 11-4, 12-1 to 12-3 |
| Routes, resolver, guard | `plants/plants.routes.ts`, `plants/plant-new-page/` | 13-1, 13-3, 13-4, 17-2 |
| Shell and settings menu | `app.ts`, `core/settings-menu/` | 14-1, 14-2, 17-5 |
| Plant page, tabs, dialogs | `plants/plant-detail-page/` | 15-1 to 15-3, 17-1, 17-3 |
| Watering history | `plants/watering.ts`, `plant-detail-page/tabs/history-tab.ts` | 15-4, 16-3, 18-5, 19-3 |
| API, mock server, retries | `api/`, `plants/plant-api.ts`, `plants/unique-name.ts` | 18-1 to 18-4 |
| Locale-aware date parsing | `plants/locale.spec.ts` | 12-5 |
| Accessibility | `a11y.browser.spec.ts`, `core/page-focus.ts` | 20-1 to 20-3 |

The remaining exercises are design questions, measurements or
variations; Appendix D answers them in the text. Six answers that need
code of their own (4-6, 5-5, 6-4, 6-5, 7-5, 8-5) are in the snippets
project, in `src/appd/`.

## The API

GreenShelf has no backend. An HTTP interceptor (`src/app/api/mock-api.ts`)
answers requests to `/api/` from an in-memory server with six sample
plants and twelve weeks of watering history. Set `mockApi: false` in
`src/environments/environment.ts` to use a real server that implements
the endpoints in `src/app/plants/plant-api.ts`.

Simulate an outage from the browser console:

```js
localStorage.setItem('greenshelf.simulateOutage', 'true'); // then reload
```
