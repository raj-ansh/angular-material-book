# Migration example (Appendix A)

`before/` is a small application in the NgModule style of Angular 14–18
(as `ng update` leaves it in Angular 22, with `standalone: false`).
`after/` is the same code after the migrations in Appendix A, run with
Angular 22.3.2 in this order:

    ng generate @angular/core:control-flow
    ng generate @angular/core:standalone      (three modes, in order)
    ng generate @angular/core:inject
    ng generate @angular/core:signal-inputs --best-effort-mode
    ng generate @angular/core:outputs
    ng generate @angular/core:signal-queries
    ng generate @schematics/angular:refactor-jasmine-vitest

followed by Prettier (`.prettierrc`: 72 columns, for the book). Both versions were built with `ng build`, and the
migrated test passed with `ng test`. The files are reference copies; build
them inside an Angular 22 workspace (for example by copying them into
`src/` of a new project).

`final/` adds the manual steps that no migration performs: state moved to a
signal (`toSignal`), `track plant.id`, and a `main.ts` without
`importProvidersFrom(BrowserModule)`. Without the first step the migrated
`after/` code compiles but never shows the plants in a zoneless application;
`final/app/app.component.spec.ts` checks that it does.

Measured main JavaScript bundle (ng build, Angular 22.3.2): before 162.52 kB,
after the migrations 160.39 kB, final 156.38 kB.
