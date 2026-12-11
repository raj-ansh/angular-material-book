// src/test-providers.ts — providers for every unit test (see angular.json "providersFile")
import { MATERIAL_ANIMATIONS } from '@angular/material/core';

export default [
  // jsdom never finishes CSS animations, so Material components would wait forever
  // for enter/exit animations. Turn them off, as users who prefer reduced motion get.
  {
    provide: MATERIAL_ANIMATIONS,
    useValue: { animationsDisabled: true },
  },
];
