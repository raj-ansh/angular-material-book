// src/app/app.spec.ts — Exercises 14-1, 20-2: the shell
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appTestProviders } from './testing/test-providers';

/** The shell on the plant list, attached to the document for focus. */
async function onPlantList() {
  localStorage.clear();
  TestBed.configureTestingModule({
    imports: [App],
    providers: appTestProviders(),
  });
  const fixture = TestBed.createComponent(App);
  const host = fixture.nativeElement as HTMLElement;
  document.body.appendChild(host);
  const router = TestBed.inject(Router);
  await router.navigateByUrl('/plants');
  await fixture.whenStable();
  return { fixture, host, router };
}

describe('App shell', () => {
  afterEach(() =>
    document.querySelectorAll('app-root').forEach((n) => n.remove()),
  );

  it('marks the current page in the navigation', async () => {
    const { host } = await onPlantList();
    const current = host.querySelectorAll('nav [aria-current="page"]');
    expect([...current].map((a) => a.textContent?.trim())).toEqual([
      'potted_plantMy plants',
    ]);
  });

  it('moves focus to the new page’s heading after navigating', async () => {
    const { fixture, host, router } = await onPlantList();
    host
      .querySelector<HTMLAnchorElement>(
        'app-plant-card a[href="/plants/1"]',
      )!
      .click();
    await fixture.whenStable();
    expect(router.url).toBe('/plants/1/care');
    const heading = host.querySelector('main h1');
    expect(heading?.textContent).toBe('Monty');
    expect(document.activeElement).toBe(heading);
  });

  it('shows the pinned count in the toolbar', async () => {
    localStorage.setItem('greenshelf.pinned', '[1, 2]');
    TestBed.configureTestingModule({
      imports: [App],
      providers: appTestProviders(),
    });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const pinned = fixture.nativeElement.querySelector('.pinned');
    expect(pinned.getAttribute('aria-label')).toBe('Pinned plants: 2');
  });
});
