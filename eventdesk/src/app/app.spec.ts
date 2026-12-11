// src/app/app.spec.ts — the application shell
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestKey } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { MatSidenavHarness } from '@angular/material/sidenav/testing';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { App } from './app';
import { appTestProviders } from './testing/test-providers';

/** A BreakpointObserver whose answer the test controls. */
class FakeBreakpoints {
  readonly state = new BehaviorSubject<BreakpointState>({ matches: false, breakpoints: {} });
  observe() {
    return this.state.asObservable();
  }
  setCompact(matches: boolean) {
    this.state.next({ matches, breakpoints: {} });
  }
}

async function setup() {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  const breakpoints = new FakeBreakpoints();
  await TestBed.configureTestingModule({
    imports: [App],
    providers: [...appTestProviders(), { provide: BreakpointObserver, useValue: breakpoints }],
  }).compileComponents();
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  const overlay = TestBed.inject(OverlayContainer).getContainerElement();
  return { fixture, host, overlay, breakpoints, router: TestBed.inject(Router) };
}

describe('App shell', () => {
  it('shows the main navigation in the side panel on wide screens', async () => {
    const { host } = await setup();
    const links = [...host.querySelectorAll('mat-sidenav nav[aria-label="Main"] a')].map((a) =>
      a.textContent?.trim(),
    );
    expect(links).toEqual(['eventEvents', 'add_circleNew event']);
    expect(host.querySelector('mat-sidenav')?.classList).toContain('mat-drawer-side');
    expect(host.querySelector('button[aria-label="Navigation"]')).toBeNull();
  });

  it('marks the current page, including on a filtered list', async () => {
    const { fixture, host, router } = await setup();
    await router.navigateByUrl('/events?category=talk');
    await fixture.whenStable();
    const current = host.querySelector('nav a[aria-current="page"]');
    expect(current?.textContent).toContain('Events');
    expect(current?.classList).toContain('mdc-list-item--activated');

    await router.navigateByUrl('/events/new');
    await fixture.whenStable();
    expect(host.querySelector('nav a[aria-current="page"]')?.textContent).toContain('New event');
  });

  it('becomes a drawer with a menu button on compact screens', async () => {
    const { fixture, host, breakpoints } = await setup();
    breakpoints.setCompact(true);
    await fixture.whenStable();
    const sidenav = host.querySelector('mat-sidenav')!;
    const menuButton = host.querySelector<HTMLButtonElement>('button[aria-label="Navigation"]')!;
    expect(sidenav.classList).toContain('mat-drawer-over');
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');

    menuButton.click();
    await fixture.whenStable();
    expect(menuButton.getAttribute('aria-expanded')).toBe('true');
    expect(sidenav.classList).toContain('mat-drawer-opened');

    host.querySelector<HTMLAnchorElement>('nav a')!.click(); // choose a destination
    await fixture.whenStable();
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps the menu button in sync when the drawer closes itself (Escape)', async () => {
    const { fixture, host, breakpoints } = await setup();
    breakpoints.setCompact(true);
    await fixture.whenStable();
    const menuButton = host.querySelector<HTMLButtonElement>('button[aria-label="Navigation"]')!;
    menuButton.click();
    await fixture.whenStable();
    // The harness sends a complete keyboard event (key and keyCode).
    const sidenav = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatSidenavHarness);
    await (await sidenav.host()).sendKeys(TestKey.ESCAPE);
    // The drawer emits closedStart from a setTimeout; let that task run.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');
  });

  it('changes the theme through the lazily loaded settings menu', async () => {
    const { fixture, host, overlay } = await setup();
    const [settingsBlock] = await fixture.getDeferBlocks();
    await settingsBlock.render(DeferBlockState.Complete);
    host.querySelector<HTMLButtonElement>('button[aria-label="Settings"]')!.click();
    await fixture.whenStable();
    const themeItem = [...overlay.querySelectorAll<HTMLButtonElement>('[mat-menu-item]')].find((i) =>
      i.textContent?.includes('Theme'),
    )!;
    themeItem.click();
    await fixture.whenStable();
    const dark = [...overlay.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')].find((i) =>
      i.textContent?.includes('Dark'),
    )!;
    expect(dark.getAttribute('aria-checked')).toBe('false');
    dark.click();
    await fixture.whenStable();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('shows the starred count on a link to starred events', async () => {
    localStorage.setItem('eventdesk.favorites', '[2, "x", 3]');
    await TestBed.configureTestingModule({ imports: [App], providers: appTestProviders() }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('a.favorites')!;
    expect(link.getAttribute('aria-label')).toBe('Starred events: 2');
    expect(link.getAttribute('href')).toBe('/events?starred=true');
    expect(link.querySelector('.count')?.textContent).toBe('2');
  });

  it('hides the count when nothing is starred', async () => {
    const { host } = await setup();
    expect(host.querySelector('a.favorites .count')).toBeNull();
  });
});

describe('App shell: keyboard and screen-reader support', () => {
  afterEach(() => document.body.querySelectorAll('app-root').forEach((n) => n.remove()));

  /** The shell on the event list, attached to the document so focus works. */
  async function onEventList() {
    const shell = await setup();
    document.body.appendChild(shell.host);
    await shell.router.navigateByUrl('/events');
    await shell.fixture.whenStable();
    return shell;
  }

  it('moves focus to the new page’s heading after navigating', async () => {
    const { fixture, host, router } = await onEventList();
    const card = host.querySelector('app-event-card')!;
    const title = card.querySelector('h2')!.textContent;
    card.querySelector<HTMLAnchorElement>('a[href^="/events/"]')!.click();
    await fixture.whenStable();
    expect(router.url).toMatch(/^\/events\/\d+\/overview$/);
    const heading = host.querySelector('main h1');
    expect(heading?.textContent).toBe(title);
    expect(document.activeElement).toBe(heading);
  });

  it('leaves focus in the page when only the filters change', async () => {
    const { fixture, host, router } = await onEventList();
    const search = host.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.focus();
    search.value = 'signals';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(router.url).toContain('?');
    expect(document.activeElement).toBe(search);
  });

  it('offers a skip link that moves focus to the main content', async () => {
    const { host, router } = await onEventList();
    const skip = host.querySelector<HTMLAnchorElement>('a.skip-link')!;
    expect(host.firstElementChild).toBe(skip); // first stop for the Tab key
    expect(host.querySelector('header mat-toolbar')).not.toBeNull();
    skip.click();
    expect(document.activeElement).toBe(host.querySelector('main'));
    expect(router.url).toBe('/events'); // the link did not navigate
  });
});
