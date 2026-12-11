// src/environments/environment.development.ts — replaces
// environment.ts in development builds (ng serve, ng test) through
// "fileReplacements".
export const environment = {
  mockApi: true,
  // Slow enough to see the loading states while you work on them.
  mockLatencyMs: 400,
};
