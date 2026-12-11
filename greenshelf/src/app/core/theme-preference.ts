// src/app/core/theme-preference.ts
import {
  DOCUMENT,
  effect,
  inject,
  Service,
  signal,
} from '@angular/core';
import { BROWSER_STORAGE } from './browser-storage';

export type ThemeMode = 'system' | 'light' | 'dark';

const THEME_KEY = 'greenshelf.theme';
const MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

/** The user's light/dark choice, applied to <html data-theme="…">. */
@Service()
export class ThemePreference {
  private readonly storage = inject(BROWSER_STORAGE);
  private readonly root = inject(DOCUMENT).documentElement;

  readonly #mode = signal<ThemeMode>(this.read());
  readonly mode = this.#mode.asReadonly();

  constructor() {
    this.apply(this.#mode()); // before first render: no flash of the wrong theme
    effect(() => {
      const mode = this.#mode();
      this.apply(mode);
      try {
        this.storage?.setItem(THEME_KEY, mode);
      } catch {
        // Ignore storage failures; the choice still applies for this session.
      }
    });
  }

  set(mode: ThemeMode): void {
    this.#mode.set(mode);
  }

  /** system → light → dark → system */
  cycle(): void {
    const next =
      MODES[(MODES.indexOf(this.#mode()) + 1) % MODES.length];
    this.#mode.set(next);
  }

  private apply(mode: ThemeMode): void {
    if (mode === 'system') {
      this.root.removeAttribute('data-theme');
    } else {
      this.root.setAttribute('data-theme', mode);
    }
  }

  private read(): ThemeMode {
    try {
      const saved = this.storage?.getItem(THEME_KEY);
      return MODES.includes(saved as ThemeMode)
        ? (saved as ThemeMode)
        : 'system';
    } catch {
      return 'system';
    }
  }
}
