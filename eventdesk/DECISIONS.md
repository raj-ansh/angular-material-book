# EventDesk — architecture decisions

## 2026-12-06 · Initial bundle budget raised to 600 kB (warning)

**Context.** Chapter 14 added a responsive shell: `mat-sidenav`, `mat-nav-list`, the CDK
`BreakpointObserver` and a settings menu. The production build's initial bundle grew from
440.6 kB to 636.1 kB (warning budget: 500 kB).

**What we measured** (`ng build --stats-json`, initial chunk, raw bytes):
CDK overlay ≈ 54 kB and `@angular/material/menu` ≈ 28 kB (settings menu);
`@angular/material/list` ≈ 32 kB plus `@angular/forms` ≈ 48 kB (pulled in by the list
module's selection list); `@angular/material/sidenav` ≈ 32 kB.

**What we changed.** The settings menu moved into `SettingsMenu`, loaded with
`@defer (on idle; on interaction)` → initial 559.0 kB (transfer ≈ 129 kB), menu chunk 27.7 kB.
Importing individual list classes instead of `MatListModule` saved nothing (same module file).

**Decision.** The navigation list and sidenav are needed on every page; deferring them would
delay the primary navigation. We accept ≈ 559 kB raw / ≈ 129 kB transferred and raise the
*warning* budget to 600 kB. The *error* budget stays at 1 MB.

**Revisit when** the initial bundle exceeds 600 kB, or Angular Material splits the list
entry point so the nav list no longer brings `@angular/forms`.

## 2026-12-07 · Navigation progress bar in, `matBadge` out of the shell

**Context.** Chapter 17 added an indeterminate `mat-progress-bar` while the router loads a page
(+12.5 kB initial) and a `matBadge` on the starred link (+9.3 kB). Initial: 596.7 kB, just under
the 600 kB warning budget.

**Decision.** Keep the progress bar: it gives feedback while lazy chunks download. Replace the
badge with a small CSS count (no library code), keeping the accessible label
"Starred events: N" on the link. `matBadge` is demonstrated in the book's snippets instead.

## 2026-12-07 · HTTP layer in the initial bundle; warning budget 650 kB

**Context.** Chapter 18 moved EventDesk's data to an HTTP API. `provideHttpClient` with three
functional interceptors (`trackHttpActivity`, `retryReads`, `mockApi`) is configured in
`app.config.ts`, so `HttpClient`, the fetch backend and the interceptors are in the initial
bundle: 588.7 kB → 601.2 kB (+12.5 kB raw).

**What we kept out.** The fake server (`mock-server.ts`) and its sample data are imported
dynamically by the `mockApi` interceptor on the first `/api/` request: a 5.7 kB lazy chunk.

**Decision.** Every page needs data, so the HTTP client belongs in the initial bundle. Raise the
*warning* budget to 650 kB (error stays at 1 MB). This is a deliberate, measured increase.

**Revisit when** the initial bundle passes 650 kB, or when the mock API is removed for a real
server (−0.4 kB initial, −5.7 kB lazy).
