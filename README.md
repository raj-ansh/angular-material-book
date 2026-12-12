# Angular Material — The Practical Guide: companion code

Source code for *Angular Material — The Practical Guide: Build Modern,
Accessible Web Interfaces with Angular 22, Signals and Material 3* by
Rajkumar Panda.

| Folder | What it is | Book |
|---|---|---|
| [`eventdesk/`](eventdesk/) | EventDesk, the event-planning app built through the book | Chapters 2–21 |
| [`greenshelf/`](greenshelf/) | GreenShelf, a houseplant tracker: the solutions to the exercises | Appendix D |
| [`snippets/`](snippets/) | Short examples that are not part of EventDesk, one folder per chapter | Chapters 3–20, Appendices A and D |
| [`migration-example/`](migration-example/) | An NgModule-era app before and after the Angular 22 migrations | Appendix A |

Each folder is a separate project with its own README. To try one:

```bash
cd eventdesk
npm install
npm start          # http://localhost:4200
```

## Versions

| | Version |
|---|---|
| Angular, Angular Material, CDK | 22.3 (EventDesk 22.3.2; GreenShelf and snippets 22.3.3) |
| Angular CLI | 22.3 |
| TypeScript | 6.0 |
| Vitest | 5.1 |
| Node.js | 22.22.3+, 24.15+ or 26 (tested with 26.13) |

Each project's `package-lock.json` pins the exact versions it was tested
with. EventDesk, GreenShelf and the snippets each pass `npm run lint`,
their tests and `npm run build`; the migration example's README explains
how to build its reference copies.

## The code in the book and the code here

EventDesk grows chapter by chapter. The folder holds the finished
application from Chapter 21; listings in earlier chapters show the code
as it was at that point in the book, so some differ from the final
files. Chapter 21 and Appendix D match this code.

## License

The code in this repository is released under the [MIT License](LICENSE).
The book's text and figures are not covered by this license; they remain
© 2026 Rajkumar Panda, all rights reserved.

Found a problem? Please open an issue.
