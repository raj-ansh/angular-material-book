// src/environments/environment.ts — the default, used by production
// builds. Everything here ends up in the JavaScript bundle: never put
// secrets in it.
export const environment = {
  /**
   * Answer /api/ requests with the in-browser mock server. EventDesk's
   * demo has no backend; a deployment with a real API sets this to
   * false.
   */
  mockApi: true,
  /** The mock server's simulated network delay, in milliseconds. */
  mockLatencyMs: 150,
};
