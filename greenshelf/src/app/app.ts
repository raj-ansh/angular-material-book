// src/app/app.ts — Exercises 14-1, 17-5, 20-2
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import {
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  MatSidenav,
  MatSidenavModule,
} from '@angular/material/sidenav';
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
import { focusHeadingOnNavigation } from './core/page-focus';
import { PinnedStore } from './core/pinned-store';
import { SettingsMenu } from './core/settings-menu/settings-menu';

/** The application shell: toolbar, navigation and the routed page. */
@Component({
  selector: 'app-root',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatProgressBarModule,
    MatSidenavModule,
    MatToolbarModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    SettingsMenu,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly pinnedCount = inject(PinnedStore).count;
  protected readonly loadingData = inject(HttpActivity).busy;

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

  protected readonly compact = toSignal(
    inject(BreakpointObserver)
      .observe([Breakpoints.XSmall, Breakpoints.Small])
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  /** Copied from the drawer's `opened`, for aria-expanded. */
  protected readonly drawerOpen = signal(false);

  /** "My plants" is active on /plants with any filters only. */
  protected readonly plantsLinkMatch: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  private readonly sidenav = viewChild.required(MatSidenav);
  private readonly main =
    viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    focusHeadingOnNavigation(() => this.main().nativeElement);
  }

  protected skipToMain(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }

  protected toggleNav(): void {
    void this.sidenav().toggle();
    this.syncDrawerState();
  }

  protected closeIfCompact(): void {
    if (this.compact()) {
      void this.sidenav().close();
      this.syncDrawerState();
    }
  }

  protected syncDrawerState(): void {
    this.drawerOpen.set(this.sidenav().opened);
  }
}
