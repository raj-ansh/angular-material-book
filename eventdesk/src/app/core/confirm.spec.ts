// src/app/core/confirm.spec.ts — the real dialog behind CONFIRM
import { InteractivityChecker } from '@angular/cdk/a11y';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CONFIRM } from './confirm';

/**
 * jsdom does no layout, so the CDK sees every element as invisible (zero size)
 * and cannot focus the dialog's buttons. Treat everything as visible.
 */
class EverythingVisible extends InteractivityChecker {
  override isVisible(): boolean {
    return true;
  }
}

async function ask() {
  const confirm = TestBed.inject(CONFIRM);
  const answer = Promise.resolve(
    confirm({ title: 'Delete this event?', message: 'It will be removed.', confirmLabel: 'Delete', destructive: true }),
  );
  await TestBed.inject(ApplicationRef).whenStable();
  const overlay = TestBed.inject(OverlayContainer).getContainerElement();
  return { answer, overlay };
}

describe('CONFIRM (Material dialog)', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        { provide: InteractivityChecker, useClass: EverythingVisible },
      ],
    }),
  );
  afterEach(() => TestBed.inject(OverlayContainer).ngOnDestroy());

  it('opens an alert dialog with the title, message and labeled buttons', async () => {
    const { overlay } = await ask();
    const dialog = overlay.querySelector('[role="alertdialog"]')!;
    expect(dialog).not.toBeNull();
    expect(dialog.querySelector('h2')?.textContent?.trim()).toBe('Delete this event?');
    const buttons = [...dialog.querySelectorAll('button')].map((b) => b.textContent?.trim());
    expect(buttons).toEqual(['Cancel', 'Delete']);
    // The dialog is labeled by its title.
    const labelledBy = dialog.getAttribute('aria-labelledby');
    expect(overlay.querySelector(`#${labelledBy}`)?.textContent?.trim()).toBe('Delete this event?');
  });

  it('puts focus on the first button (Cancel), the safe choice', async () => {
    await ask();
    await new Promise((r) => setTimeout(r));
    expect(document.activeElement?.textContent?.trim()).toBe('Cancel');
  });

  it('resolves true when confirmed and false when canceled', async () => {
    const first = await ask();
    [...first.overlay.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes('Delete'))!.click();
    await expect(first.answer).resolves.toBe(true);

    const second = await ask();
    [...second.overlay.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes('Cancel'))!.click();
    await expect(second.answer).resolves.toBe(false);
  });

  it('resolves false when dismissed with Escape', async () => {
    const { answer, overlay } = await ask();
    // Material's overlays still read the deprecated keyCode, so a hand-made
    // event must set it. (With a component fixture, a harness would do this.)
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      keyCode: 27, // eslint-disable-line @typescript-eslint/no-deprecated
      bubbles: true,
    } as KeyboardEventInit);
    overlay.querySelector('[role="alertdialog"]')!.dispatchEvent(escape);
    await expect(answer).resolves.toBe(false);
  });
});
