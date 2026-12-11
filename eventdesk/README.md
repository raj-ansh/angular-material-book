# EventDesk

The running example of *Angular Material — The Practical Guide* (Rajkumar Panda):
an internal tool for planning company events, built with Angular 22.3, Angular
Material 22.3 (Material 3), signals and Signal Forms. Chapter 21 of the book walks
through the whole application.

## Requirements

- Node.js 22.22.3+, 24.15+ or 26 (tested with Node.js 26.13)
- npm 11 (any npm 8 or later works)
- Google Chrome or Chromium, for the accessibility tests only

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs the exact dependency versions from `package-lock.json` |
| `npm start` | Development server at <http://localhost:4200/> with the mock API (400 ms latency) |
| `npm run build` | Production build in `dist/eventdesk/browser` |
| `npm test` | Unit and component tests (Vitest, jsdom) in watch mode |
| `npm run test:ci` | The same tests, once |
| `npm run test:coverage` | Tests with a coverage report in `coverage/eventdesk/` |
| `npm run test:a11y` | axe-core accessibility tests in headless Chromium (see below) |
| `npm run lint` | ESLint for TypeScript and templates |

The accessibility tests use Vitest's browser mode with Playwright. To use the
Chrome you already have instead of downloading Playwright's browsers:

```bash
CHROME_BIN=$(which google-chrome) npm run test:a11y
```

## The API

EventDesk has no backend. In every build, an HTTP interceptor (`src/app/api/mock-api.ts`)
answers requests to `/api/` from an in-memory server that is loaded on first use.
To use a real server, set `mockApi: false` in `src/environments/environment.ts`
and implement the endpoints listed in `src/app/events/event-api.ts` and
`src/app/attendees/attendee-api.ts`.

Simulate an outage from the browser console:

```js
localStorage.setItem('eventdesk.simulateOutage', 'true'); // then reload
```

## Deploying

`deploy/nginx.conf` serves the build with a fallback to `index.html` for every
route and long-lived caching for the hashed scripts and styles. For a subpath,
build with `ng build --base-href /your-path/`.

## Decisions

`DECISIONS.md` records the bundle-budget decisions and the measurements behind them.
