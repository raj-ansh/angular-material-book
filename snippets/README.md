# Snippets

The short examples from *Angular Material — The Practical Guide* that are
not part of EventDesk, one folder per chapter (`src/ch03` … `src/ch20`),
plus `src/appa` (Appendix A) and `src/appd` (the six Appendix D
solutions that don't belong in an application). Each folder has a spec
that exercises its examples.

The project is a test bed, not an application: `npm start` shows a
placeholder page, and the examples are checked by the tests, the type
checker and the linter.

## Requirements

- Node.js 22.22.3 or later 22.x, 24.15 or later 24.x, or 26
- npm 11

## Commands

```bash
npm install
npm test -- --watch=false     # all chapter specs, once (Vitest, jsdom)
npm run lint                  # ESLint for TypeScript and templates
npm run build                 # type-checks every example
```

Run one chapter's tests with `npx ng test --watch=false --include src/ch08`.
