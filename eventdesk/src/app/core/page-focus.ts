// src/app/core/page-focus.ts
import {
  afterNextRender,
  DOCUMENT,
  inject,
  Injector,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/** The part of a URL that names a page: no query, no fragment. */
function pathOf(url: string): string {
  return url.split(/[?#]/)[0];
}

/**
 * After the router moves to a different page, puts keyboard focus on
 * the new page's <h1>. Screen readers then announce where the user
 * arrived, and the next Tab starts from the page instead of from a
 * link that is gone.
 *
 * Focus stays where it is when only the query string changes
 * (filters) and when the focused element is still inside the page
 * (for example a tab). Call it from the shell's constructor.
 */
export function focusHeadingOnNavigation(
  main: () => HTMLElement,
): void {
  const document = inject(DOCUMENT);
  const injector = inject(Injector);
  let previousPath: string | null = null;

  inject(Router)
    .events.pipe(
      filter((e) => e instanceof NavigationEnd),
      takeUntilDestroyed(),
    )
    .subscribe((e) => {
      const path = pathOf(e.urlAfterRedirects);
      const changed = previousPath !== null && path !== previousPath;
      previousPath = path;
      if (changed) {
        // Wait until the new page has been rendered.
        afterNextRender(() => moveFocus(main(), document), {
          injector,
        });
      }
    });
}

function moveFocus(main: HTMLElement, document: Document): void {
  const active = document.activeElement;
  if (active && active !== document.body && main.contains(active)) {
    return; // the user is working inside the page, e.g. on a tab
  }
  const target = main.querySelector<HTMLElement>('h1') ?? main;
  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1'); // focusable from code only
  }
  target.focus();
}
