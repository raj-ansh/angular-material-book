// src/app/a11y.browser.spec.ts — every page, in the real shell,
// checked by axe-core in a real browser:
// ng test --configuration browser
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { axeViolations } from './testing/axe';
import { appTestProviders } from './testing/test-providers';

const PAGES = [
  '/events',
  '/events/1/overview',
  '/events/1/agenda',
  '/events/1/attendees',
  '/events/new',
  '/no-such-page',
];

describe('Accessibility (axe-core, real browser)', () => {
  afterEach(() => {
    document.querySelectorAll('app-root').forEach((n) => n.remove());
  });

  for (const theme of ['light', 'dark']) {
    for (const url of PAGES) {
      it(`finds no violations on ${url} (${theme} theme)`, async () => {
        localStorage.clear();
        localStorage.setItem('eventdesk.theme', theme);
        TestBed.configureTestingModule({
          imports: [App],
          providers: appTestProviders(),
        });
        const fixture = TestBed.createComponent(App);
        document.body.appendChild(fixture.nativeElement);
        await TestBed.inject(Router).navigateByUrl(url);
        await fixture.whenStable();
        expect(await axeViolations()).toEqual([]);
      });
    }
  }
});
