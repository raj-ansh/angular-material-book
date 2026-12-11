// src/browser-test-setup.ts — browser tests only: load the fonts index.html loads.
// axe recognizes icon-font ligatures ("eco") by how they render; without the
// Material Symbols font they look like visible words.
const FONT_CSS = [
  'https://fonts.googleapis.com/css2?family=Archivo:wght@500;700&family=Roboto:wght@300;400;500;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&display=block',
];

await Promise.all(
  FONT_CSS.map(
    (href) =>
      new Promise<void>((resolve, reject) => {
        const link = Object.assign(document.createElement('link'), {
          rel: 'stylesheet',
          href,
        });
        link.onload = () => resolve();
        link.onerror = () =>
          reject(new Error(`Could not load ${href}`));
        document.head.append(link);
      }),
  ),
);
// Ask for the icon font now and wait for it, before any test renders an icon.
await document.fonts.load('24px "Material Symbols Outlined"', 'eco');
await document.fonts.ready;

export {}; // a module, so top-level await is allowed
