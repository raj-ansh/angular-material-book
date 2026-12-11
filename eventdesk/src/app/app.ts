// src/app/app.ts
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListItem, MatListItemIcon, MatListItemTitle, MatNavList } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import {
  IsActiveMatchOptions,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { HttpActivity } from './api/http-activity';
import { FavoritesStore } from './core/favorites-store';
import { focusHeadingOnNavigation } from './core/page-focus';
import { SettingsMenu } from './core/settings-menu/settings-menu';

/** The application shell: toolbar, navigation and the routed page. */
@Component({
  selector: 'app-root',
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatNavList,
    MatListItem,
    MatListItemIcon,
    MatListItemTitle,
    MatSidenavModule,
    MatProgressBarModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    SettingsMenu,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly favoriteCount = inject(FavoritesStore).count;

  /** True while HTTP requests (other than background ones) are in flight. */
  protected readonly loadingData = inject(HttpActivity).busy;

  /** True while the router is loading the next page (e.g. a lazy chunk). */
  protected readonly navigating = toSignal(
    inject(Router).events.pipe(
      filter(
        (e) =>
          e instanceof NavigationStart ||
          e instanceof NavigationEnd ||
          e instanceof NavigationCancel ||
          e instanceof NavigationError,
      ),
      map((e) => e instanceof NavigationStart),
    ),
    { initialValue: false },
  );

  /** True on phones and small tablets (narrower than 960px). */
  protected readonly compact = toSignal(
    inject(BreakpointObserver)
      .observe([Breakpoints.XSmall, Breakpoints.Small])
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  /**
   * Mirrors the drawer's open state for aria-expanded. The drawer itself is
   * the single source of truth: this signal is only ever copied from
   * `drawer.opened`, never fed back into the drawer.
   */
  protected readonly drawerOpen = signal(false);

  private readonly sidenav = viewChild.required(MatSidenav);
  private readonly main =
    viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    focusHeadingOnNavigation(() => this.main().nativeElement);
  }

  /**
   * The skip link's href would resolve against <base href> and leave
   * the page, so the click moves focus to <main> itself.
   */
  protected skipToMain(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }

  /** "Events" is active on /events with any filters, but not on /events/new or /events/2. */
  protected readonly eventsLinkMatch: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  protected toggleNav(): void {
    void this.sidenav().toggle();
    this.syncDrawerState();
  }

  /** After choosing a destination on a phone, get the drawer out of the way. */
  protected closeIfCompact(): void {
    if (this.compact()) {
      void this.sidenav().close();
      this.syncDrawerState();
    }
  }

  /**
   * Called after we change the drawer, and when it closes itself (backdrop
   * click or Escape). Reading `opened` rather than trusting the event makes a
   * late-arriving close event harmless.
   */
  protected syncDrawerState(): void {
    this.drawerOpen.set(this.sidenav().opened);
  }
}
