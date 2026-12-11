// src/app/core/theme-preference.spec.ts
import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BROWSER_STORAGE } from './browser-storage';
import { ThemePreference } from './theme-preference';

describe('ThemePreference', () => {
  let saved: Record<string, string>;
  let root: HTMLElement;

  beforeEach(() => {
    saved = {};
    TestBed.configureTestingModule({
      providers: [
        {
          provide: BROWSER_STORAGE,
          useValue: {
            getItem: (k: string) => saved[k] ?? null,
            setItem: (k: string, v: string) => (saved[k] = v),
          } as Partial<Storage>,
        },
      ],
    });
    root = TestBed.inject(DOCUMENT).documentElement;
    root.removeAttribute('data-theme');
  });

  it('follows the system by default', () => {
    const theme = TestBed.inject(ThemePreference);
    expect(theme.mode()).toBe('system');
    expect(root.hasAttribute('data-theme')).toBe(false);
  });

  it('applies a saved choice immediately', () => {
    saved['greenshelf.theme'] = 'dark';
    TestBed.inject(ThemePreference);
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('cycles through the modes and saves the choice', () => {
    const theme = TestBed.inject(ThemePreference);
    theme.cycle();
    TestBed.tick();
    expect(root.getAttribute('data-theme')).toBe('light');
    theme.cycle();
    TestBed.tick();
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(saved['greenshelf.theme']).toBe('dark');
    theme.cycle();
    TestBed.tick();
    expect(root.hasAttribute('data-theme')).toBe(false);
  });

  it('ignores unknown saved values', () => {
    saved['greenshelf.theme'] = 'purple';
    expect(TestBed.inject(ThemePreference).mode()).toBe('system');
  });
});
