// src/ch20/ch20.spec.ts
import { InteractivityChecker } from '@angular/cdk/a11y';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { SearchPanel } from './search-panel';
import { VenuePhotos } from './venue-photos';

/** jsdom does no layout, so tell the CDK every element is visible. */
class EverythingVisible extends InteractivityChecker {
  override isVisible(): boolean {
    return true;
  }
}

describe('SearchPanel (cdkTrapFocus)', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        { provide: InteractivityChecker, useClass: EverythingVisible },
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      ],
    });
    const fixture = TestBed.createComponent(SearchPanel);
    const host = fixture.nativeElement as HTMLElement;
    document.body.appendChild(host); // focus only works in the document
    await fixture.whenStable();
    const opener = host.querySelector('button')!;
    opener.focus();
    opener.click();
    await fixture.whenStable();
    return { fixture, host, opener };
  }

  afterEach(() => document.body.querySelectorAll('app-search-panel').forEach((n) => n.remove()));

  it('moves focus into the panel when it opens', async () => {
    const { host } = await setup();
    expect(document.activeElement).toBe(host.querySelector('input'));
  });

  it('wraps Tab and Shift+Tab around inside the panel', async () => {
    const { host } = await setup();
    // The trap adds invisible anchors before and after the panel's content;
    // tabbing onto one sends focus to the other end.
    const [start, end] = host.querySelectorAll<HTMLElement>('.cdk-focus-trap-anchor');
    end.focus();
    expect(document.activeElement).toBe(host.querySelector('input'));
    start.focus();
    expect(document.activeElement?.textContent?.trim()).toBe('Close');
  });

  it('closes with Escape and returns focus to the button that opened it', async () => {
    const { fixture, host, opener } = await setup();
    const input = host.querySelector('input')!;
    expect(document.activeElement).toBe(input); // focus is in the panel…
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(host.querySelector('.panel')).toBeNull();
    expect(document.activeElement).toBe(opener); // …and back on the opener
  });
});

describe('VenuePhotos (NgOptimizedImage)', () => {
  async function images() {
    const fixture = TestBed.createComponent(VenuePhotos);
    await fixture.whenStable();
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll('img')];
  }

  it('loads the main image first, at two densities', async () => {
    const [hall] = await images();
    expect(hall.getAttribute('loading')).toBe('eager');
    expect(hall.getAttribute('fetchpriority')).toBe('high');
    expect(hall.getAttribute('src')).toBe('/venues/hall.jpg');
    expect(hall.getAttribute('srcset')).toBe(
      '/venues/hall.jpg?w=1200 1x, /venues/hall.jpg?w=2400 2x',
    );
    expect(hall.getAttribute('width')).toBe('1200'); // space reserved: no layout shift
  });

  it('loads the room photos lazily, in widths that match the layout', async () => {
    const [, room] = await images();
    expect(room.getAttribute('loading')).toBe('lazy');
    expect(room.getAttribute('fetchpriority')).toBe('auto');
    expect(room.getAttribute('sizes')).toBe('auto, (min-width: 720px) 33vw, 100vw');
    const widths = room.getAttribute('srcset')!.split(', ').map((s) => s.split(' ')[1]);
    expect(widths).toContain('640w');
    expect(widths).toContain('1920w');
    expect(room.hasAttribute('width')).toBe(false); // fill: sized by its parent
  });
});
