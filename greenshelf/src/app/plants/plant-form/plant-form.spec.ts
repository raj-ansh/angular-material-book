// src/app/plants/plant-form/plant-form.spec.ts — Exercises 10-3, 11-3,
// 11-4, 18-2, 18-3, 19-1, driven through Material's component harnesses
import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MockApiOptions } from '../../api/mock-api';
import { CLOCK } from '../../core/clock';
import {
  mockApiTestProviders,
  TODAY,
} from '../../testing/test-providers';
import { DUPLICATE_NAME_MESSAGE } from '../unique-name';
import { PlantForm } from './plant-form';

async function setup(api: Partial<MockApiOptions> = {}) {
  TestBed.configureTestingModule({
    imports: [PlantForm],
    providers: [
      ...mockApiTestProviders(api),
      { provide: CLOCK, useValue: () => new Date(TODAY) },
      {
        provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
        useValue: { appearance: 'outline' },
      },
      provideNativeDateAdapter(),
    ],
  });
  const fixture = TestBed.createComponent(PlantForm);
  document.body.appendChild(fixture.nativeElement);
  const saved: number[] = [];
  fixture.componentInstance.saved.subscribe((id) => saved.push(id));
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const settle = async () => {
    await new Promise((r) => setTimeout(r, 350)); // name check debounce
    await fixture.whenStable();
  };
  return { fixture, loader, saved, settle };
}

const field = (loader: HarnessLoader, label: string | RegExp) =>
  loader.getHarness(
    MatFormFieldHarness.with({ floatingLabelText: label }),
  );

async function type(
  loader: HarnessLoader,
  label: string | RegExp,
  value: string,
) {
  const input = await (
    await field(loader, label)
  ).getControl(MatInputHarness);
  await input!.setValue(value);
  await input!.blur();
}

async function errors(loader: HarnessLoader): Promise<string[]> {
  const fields = await loader.getAllHarnesses(MatFormFieldHarness);
  return (
    await Promise.all(fields.map((f) => f.getTextErrors()))
  ).flat();
}

async function chooseLocation(loader: HarnessLoader, text: string) {
  const select = await loader.getHarness(MatSelectHarness);
  await select.open();
  await select.clickOptions({ text });
}

const submit = async (loader: HarnessLoader) =>
  (
    await loader.getHarness(
      MatButtonHarness.with({ text: 'Add plant' }),
    )
  ).click();

describe('PlantForm', () => {
  afterEach(() =>
    document
      .querySelectorAll('app-plant-form')
      .forEach((n) => n.remove()),
  );

  it('reports every problem on submit and focuses the first', async () => {
    const { loader, fixture, saved } = await setup();
    await submit(loader);
    await fixture.whenStable();
    expect(await errors(loader)).toEqual([
      'Enter a name.',
      'Choose a location.',
    ]);
    expect(document.activeElement).toBe(
      fixture.nativeElement.querySelector('input'),
    );
    expect(saved).toEqual([]);
  });

  it('asks for care notes only for outdoor plants', async () => {
    const { loader, fixture } = await setup();
    await type(loader, 'Name', 'Rosie');
    await chooseLocation(loader, 'Garden');
    await submit(loader);
    await fixture.whenStable();
    expect(await errors(loader)).toEqual([
      'Outdoor plants need care notes (frost, shade, pots).',
    ]);
  });

  it('flags a duplicate name while typing', async () => {
    const { loader, settle } = await setup();
    await chooseLocation(loader, 'Living room');
    await type(loader, 'Name', 'monty');
    await settle();
    expect(await errors(loader)).toEqual([DUPLICATE_NAME_MESSAGE]);
  });

  it('says nothing when the name check itself fails', async () => {
    const { loader, settle } = await setup({ outage: () => true });
    await chooseLocation(loader, 'Living room');
    await type(loader, 'Name', 'monty');
    await settle();
    expect(await errors(loader)).toEqual([]); // the server checks again on save
  });

  it('maps a 409 on save to the name field', async () => {
    const server = { down: true }; // the name check fails quietly…
    const { loader, settle, saved } = await setup({
      outage: () => server.down,
    });
    await chooseLocation(loader, 'Living room');
    await type(loader, 'Name', 'Monty');
    await settle();
    expect(await errors(loader)).toEqual([]);
    server.down = false; // …so the duplicate is found on save
    await submit(loader);
    await settle();
    expect(saved).toEqual([]);
    expect(await errors(loader)).toEqual([DUPLICATE_NAME_MESSAGE]);
  });

  it('saves a valid plant and emits its id', async () => {
    const { loader, saved, settle } = await setup();
    await type(loader, 'Name', 'Fig');
    await chooseLocation(loader, 'Office');
    await settle();
    await submit(loader);
    await settle();
    expect(saved).toEqual([7]);
  });

  it('keeps the input and explains a failed save', async () => {
    let down = false;
    const { loader, fixture, settle, saved } = await setup({
      outage: () => down,
    });
    await type(loader, 'Name', 'Fig');
    await chooseLocation(loader, 'Office');
    await settle();
    down = true;
    await submit(loader);
    await settle();
    expect(saved).toEqual([]);
    expect(
      fixture.nativeElement.querySelector('[role="alert"]').textContent,
    ).toContain('Couldn’t save the plant.');
    const name = await (
      await field(loader, 'Name')
    ).getControl(MatInputHarness);
    expect(await name!.getValue()).toBe('Fig');
  });
});
