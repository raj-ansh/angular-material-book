// src/app/core/settings-menu/settings-menu.ts — Exercise 14-2
import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Reminders } from '../../plants/reminders';
import { ThemeMode, ThemePreference } from '../theme-preference';

/** The toolbar's settings button and its menus. Loaded lazily by the shell. */
@Component({
  selector: 'app-settings-menu',
  imports: [
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
  ],
  template: `
    <button
      matIconButton
      type="button"
      aria-label="Settings"
      [matMenuTriggerFor]="settingsMenu"
    >
      <mat-icon>settings</mat-icon>
    </button>

    <mat-menu #settingsMenu="matMenu" aria-label="Settings">
      <button
        mat-menu-item
        type="button"
        [matMenuTriggerFor]="themeMenu"
      >
        <mat-icon>{{ themeIcon() }}</mat-icon>
        <span>Theme</span>
      </button>
      <mat-divider />
      <button
        mat-menu-item
        type="button"
        role="menuitemcheckbox"
        [attr.aria-checked]="reminders.enabled()"
        (click)="reminders.enabled.set(!reminders.enabled())"
      >
        <mat-icon>
          {{
            reminders.enabled()
              ? 'check_box'
              : 'check_box_outline_blank'
          }}
        </mat-icon>
        <span>Show watering reminders</span>
      </button>
    </mat-menu>

    <mat-menu #themeMenu="matMenu" aria-label="Theme">
      @for (option of themeOptions; track option.mode) {
        <button
          mat-menu-item
          type="button"
          role="menuitemradio"
          [attr.aria-checked]="theme.mode() === option.mode"
          (click)="theme.set(option.mode)"
        >
          <mat-icon>
            {{ theme.mode() === option.mode ? 'check' : option.icon }}
          </mat-icon>
          <span>{{ option.label }}</span>
        </button>
      }
    </mat-menu>
  `,
})
export class SettingsMenu {
  protected readonly theme = inject(ThemePreference);
  protected readonly reminders = inject(Reminders);

  protected readonly themeOptions: readonly {
    mode: ThemeMode;
    label: string;
    icon: string;
  }[] = [
    {
      mode: 'system',
      label: 'Use system setting',
      icon: 'brightness_auto',
    },
    { mode: 'light', label: 'Light', icon: 'light_mode' },
    { mode: 'dark', label: 'Dark', icon: 'dark_mode' },
  ];

  protected readonly themeIcon = computed(
    () =>
      this.themeOptions.find((o) => o.mode === this.theme.mode())
        ?.icon ?? 'brightness_auto',
  );
}
