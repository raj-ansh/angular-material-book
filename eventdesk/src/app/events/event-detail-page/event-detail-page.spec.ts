// src/app/events/event-detail-page/event-detail-page.spec.ts — delete, undo and share
import { Clipboard } from '@angular/cdk/clipboard';
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ConfirmRequest } from '../../core/confirm';
import { EventStore } from '../event-store';
import { appTestProviders } from '../../testing/test-providers';

async function openEvent(id: number, answer: boolean, copied = true) {
  const asked: ConfirmRequest[] = [];
  TestBed.configureTestingModule({
    providers: [
      ...appTestProviders({ confirm: (request) => (asked.push(request), answer) }),
      { provide: Clipboard, useValue: { copy: () => copied } },
    ],
  });
  const harness = await RouterTestingHarness.create(`/events/${id}`);
  await harness.fixture.whenStable();
  const overlay = TestBed.inject(OverlayContainer).getContainerElement();
  const button = (label: string, root: ParentNode = harness.routeNativeElement!) =>
    [...root.querySelectorAll<HTMLElement>('button')].find((b) => b.textContent?.includes(label))!;
  const settle = async () => {
    await harness.fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    await harness.fixture.whenStable();
  };
  return { harness, overlay, asked, button, settle, router: TestBed.inject(Router) };
}

describe('EventDetailPage actions', () => {
  afterEach(() => TestBed.inject(OverlayContainer).ngOnDestroy());

  it('keeps the event when deletion is not confirmed', async () => {
    const { button, settle, asked, router } = await openEvent(1, false);
    button('Delete').click();
    await settle();
    expect(asked[0].title).toBe('Delete this event?');
    expect(asked[0].message).toContain('31 registrations');
    expect(router.url).toBe('/events/1/overview');
    expect(TestBed.inject(EventStore).find(1)).toBeDefined();
  });

  it('deletes, returns to the list and offers Undo', async () => {
    const { button, settle, router, harness } = await openEvent(1, true);
    button('Delete').click();
    await settle();
    expect(router.url).toBe('/events');
    expect(TestBed.inject(EventStore).find(1)).toBeUndefined();

    // Snack bars live in the overlay container, outside the fixture:
    // the document-root loader finds them there.
    const overlays = TestbedHarnessEnvironment.documentRootLoader(harness.fixture);
    const snackBar = await overlays.getHarness(MatSnackBarHarness);
    expect(await snackBar.getMessage()).toBe('Deleted “Accessible forms in practice”.');
    expect(await snackBar.getActionDescription()).toBe('Undo');

    await snackBar.dismissWithAction();
    await settle();
    expect(TestBed.inject(EventStore).find(1)?.title).toBe('Accessible forms in practice');
    const titles = [...harness.routeNativeElement!.querySelectorAll('mat-card-title')].map((t) => t.textContent);
    expect(titles).toContain('Accessible forms in practice');
  });

  it('shares a link through the bottom sheet', async () => {
    const { button, settle, overlay } = await openEvent(2, true);
    button('Share').click();
    await settle();
    const sheet = overlay.querySelector('mat-bottom-sheet-container')!;
    expect(sheet.textContent).toContain('Share “Intro to signals”');
    const email = sheet.querySelector<HTMLAnchorElement>('a[href^="mailto:"]')!;
    expect(decodeURIComponent(email.href)).toContain('/events/2');

    button('Copy link', sheet).click();
    await settle();
    expect(overlay.querySelector('mat-snack-bar-container')?.textContent).toContain('Link copied');
  });

  it('explains when the link cannot be copied', async () => {
    const { button, settle, overlay } = await openEvent(2, true, false);
    button('Share').click();
    await settle();
    button('Copy link', overlay.querySelector('mat-bottom-sheet-container')!).click();
    await settle();
    expect(overlay.querySelector('mat-snack-bar-container')?.textContent).toContain('Could not copy the link');
  });
});
