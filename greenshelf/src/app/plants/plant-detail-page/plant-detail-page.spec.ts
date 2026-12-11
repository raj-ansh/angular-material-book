// src/app/plants/plant-detail-page/plant-detail-page.spec.ts — watering
// dialog, delete and undo (Exercises 17-1, 17-3)
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDatepickerInputHarness } from '@angular/material/datepicker/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ConfirmRequest } from '../../core/confirm';
import { PlantStore } from '../plant-store';
import { appTestProviders } from '../../testing/test-providers';

async function openPlant(id: number, answer = true) {
  const asked: ConfirmRequest[] = [];
  TestBed.configureTestingModule({
    providers: appTestProviders({
      confirm: (request) => (asked.push(request), answer),
    }),
  });
  const harness = await RouterTestingHarness.create(`/plants/${id}`);
  await harness.fixture.whenStable();
  const page = TestbedHarnessEnvironment.loader(harness.fixture);
  const overlays = TestbedHarnessEnvironment.documentRootLoader(
    harness.fixture,
  );
  const settle = async () => {
    await harness.fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    await harness.fixture.whenStable();
  };
  const names = () =>
    TestBed.inject(PlantStore)
      .plants()
      .map((p) => p.name);
  return {
    harness,
    page,
    overlays,
    asked,
    settle,
    names,
    router: TestBed.inject(Router),
  };
}

describe('PlantDetailPage', () => {
  afterEach(() => TestBed.inject(OverlayContainer).ngOnDestroy());

  it('records a watering with the amount from the dialog', async () => {
    const { harness, page, overlays, settle } = await openPlant(2);
    expect(harness.routeNativeElement?.textContent).toContain(
      '1 day overdue',
    );
    await (
      await page.getHarness(
        MatButtonHarness.with({ text: /Water now/ }),
      )
    ).click();
    const dialog = await overlays.getHarness(MatDialogHarness);
    expect(await dialog.getTitleText()).toBe('Water Basil');
    const amount = await dialog.getHarness(
      MatInputHarness.with({ selector: '[name="amount"]' }),
    );
    await amount.setValue('400');
    await (
      await dialog.getHarness(
        MatButtonHarness.with({ text: 'Record watering' }),
      )
    ).click();
    await settle();
    expect(harness.routeNativeElement?.textContent).toContain(
      'in 2 days',
    );
  });

  it('records a watering on an earlier date', async () => {
    const { harness, page, overlays, settle } = await openPlant(2);
    await (
      await page.getHarness(
        MatButtonHarness.with({ text: /Water now/ }),
      )
    ).click();
    const dialog = await overlays.getHarness(MatDialogHarness);
    const date = await dialog.getHarness(MatDatepickerInputHarness);
    expect(await date.getMax()).toBe('2027-01-15');
    await date.setValue('1/14/2027'); // yesterday; Basil needs water every 2 days
    await (
      await dialog.getHarness(
        MatButtonHarness.with({ text: 'Record watering' }),
      )
    ).click();
    await settle();
    expect(harness.routeNativeElement?.textContent).toContain(
      'tomorrow',
    );
  });

  it('does nothing when the dialog is canceled', async () => {
    const { harness, page, overlays, settle } = await openPlant(2);
    await (
      await page.getHarness(
        MatButtonHarness.with({ text: /Water now/ }),
      )
    ).click();
    const dialog = await overlays.getHarness(MatDialogHarness);
    await (
      await dialog.getHarness(MatButtonHarness.with({ text: 'Cancel' }))
    ).click();
    await settle();
    expect(harness.routeNativeElement?.textContent).toContain(
      '1 day overdue',
    );
  });

  it('keeps the plant when deletion is not confirmed', async () => {
    const { page, asked, settle, router } = await openPlant(1, false);
    await (
      await page.getHarness(MatButtonHarness.with({ text: /Delete/ }))
    ).click();
    await settle();
    expect(asked[0].title).toBe('Delete Monty?');
    expect(router.url).toBe('/plants/1/care');
  });

  it('deletes, returns to the list and offers Undo', async () => {
    const { page, overlays, settle, router, names } =
      await openPlant(1);
    await (
      await page.getHarness(MatButtonHarness.with({ text: /Delete/ }))
    ).click();
    await settle();
    expect(router.url).toBe('/plants');
    expect(names()).not.toContain('Monty');

    const snackBar = await overlays.getHarness(MatSnackBarHarness);
    expect(await snackBar.getMessage()).toBe('Deleted Monty.');
    await snackBar.dismissWithAction();
    await settle();
    expect(names()).toContain('Monty');
  });
});
