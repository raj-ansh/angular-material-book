// src/ch19/ch19.spec.ts — the Chapter 17 rename dialog, tested with harnesses and a spy
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatBadgeHarness } from '@angular/material/badge/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { FeedbackDemo } from '../ch17/rename-dialog';

async function setup() {
  TestBed.configureTestingModule({
    providers: [{ provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } }],
  });
  const fixture = TestBed.createComponent(FeedbackDemo);
  // One loader for the component, one for overlays (dialogs, snack bars).
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const overlays = TestbedHarnessEnvironment.documentRootLoader(fixture);
  return { fixture, loader, overlays };
}

describe('chapter 19: harnesses for overlays, and test doubles', () => {
  it('renames through the dialog and confirms with a snack bar', async () => {
    const { fixture, loader, overlays } = await setup();
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Rename' })))
      .click();

    const dialog = await overlays.getHarness(MatDialogHarness);
    expect(await dialog.getTitleText()).toBe('Rename room');
    // A dialog harness is a container: query harnesses inside it.
    const name = await dialog.getHarness(MatInputHarness);
    expect(await name.getValue()).toBe('Room 2A');
    await name.setValue('Design studio');
    await (await dialog.getHarness(MatButtonHarness.with({ text: 'Save' })))
      .click();

    expect(await overlays.getAllHarnesses(MatDialogHarness)).toHaveLength(0);
    expect((fixture.nativeElement as HTMLElement).querySelector('.room')?.textContent).toBe(
      'Design studio',
    );
    const snackBar = await overlays.getHarness(MatSnackBarHarness);
    expect(await snackBar.getMessage()).toBe('Renamed to Design studio.');
    expect(await snackBar.getAriaLive()).toBe('polite');
  });

  it('disables Save for an empty name, and Cancel changes nothing', async () => {
    const { fixture, loader, overlays } = await setup();
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Rename' })))
      .click();
    const dialog = await overlays.getHarness(MatDialogHarness);
    await (await dialog.getHarness(MatInputHarness)).setValue('   ');
    expect(await (await dialog.getHarness(MatButtonHarness.with({ text: 'Save' }))).isDisabled()).toBe(
      true,
    );
    await (await dialog.getHarness(MatButtonHarness.with({ text: 'Cancel' }))).click();
    expect(await overlays.getAllHarnesses(MatDialogHarness)).toHaveLength(0);
    expect((fixture.nativeElement as HTMLElement).querySelector('.room')?.textContent).toBe('Room 2A');
  });

  it('spies on a Material service instead of its overlay', async () => {
    const { loader, overlays } = await setup();
    const snackBar = TestBed.inject(MatSnackBar);
    const open = vi.spyOn(snackBar, 'open'); // still calls the real method
    const rename = MatButtonHarness.with({ text: 'Rename' });
    await (await loader.getHarness(rename)).click();
    const dialog = await overlays.getHarness(MatDialogHarness);
    await (await dialog.getHarness(MatInputHarness)).setValue('Lab');
    const save = MatButtonHarness.with({ text: 'Save' });
    await (await dialog.getHarness(save)).click();
    expect(open).toHaveBeenCalledExactlyOnceWith('Renamed to Lab.');
  });

  it('reads a badge through its harness', async () => {
    const { loader } = await setup();
    const badge = await loader.getHarness(MatBadgeHarness);
    expect(await badge.getText()).toBe('3');
  });
});
