// vitest.config.mts — extra settings for `ng test` (see angular.json "runnerConfig")
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Router + Material + jsdom tests can exceed Vitest's 5 s default on a busy machine.
    testTimeout: 15_000,
  },
});
