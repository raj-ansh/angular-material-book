// src/app/events/event-form/event-form.spec.ts — driven through component harnesses
import { HarnessLoader, TestKey } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatChipGridHarness } from '@angular/material/chips/testing';
import { DateAdapter, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerInputHarness } from '@angular/material/datepicker/testing';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSliderHarness } from '@angular/material/slider/testing';
import { MatTimepickerInputHarness } from '@angular/material/timepicker/testing';
import { firstValueFrom } from 'rxjs';
import { MockApiOptions } from '../../api/mock-api';
import { CLOCK } from '../../core/clock';
import { mockApiTestProviders } from '../../testing/test-providers';
import { EventApi } from '../event-api';
import { KNOWN_VENUES, matchVenues } from '../venues';
import { EventForm } from './event-form';

async function setup(api: Partial<MockApiOptions> = {}) {
  TestBed.configureTestingModule({
    imports: [EventForm],
    providers: [
      ...mockApiTestProviders(api),
      { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
      // 28 April 2027 is a Wednesday.
      { provide: CLOCK, useValue: () => new Date('2027-04-28T10:00:00') },
      provideNativeDateAdapter(),
    ],
  });
  const fixture = TestBed.createComponent(EventForm);
  document.body.appendChild(fixture.nativeElement); // so focus can be checked
  const saved: number[] = [];
  fixture.componentInstance.saved.subscribe((id) => saved.push(id));
  // Finds harnesses inside the form; overlays (select panel) are found too,
  // because Material's harnesses look for their panels in the document.
  const loader = TestbedHarnessEnvironment.loader(fixture);
  return { fixture, loader, saved, form: new FormDriver(loader) };
}

/** Small helpers in the language of the form, built on Material's
 *  harnesses. */
class FormDriver {
  constructor(private readonly loader: HarnessLoader) {}

  field(label: string | RegExp) {
    return this.loader.getHarness(
      MatFormFieldHarness.with({ floatingLabelText: label }),
    );
  }

  async type(label: string | RegExp, value: string) {
    const field = await this.field(label);
    const input = await field.getControl(MatInputHarness);
    await input!.setValue(value);
    await input!.blur();
  }

  async errors(): Promise<string[]> {
    const fields = await this.loader.getAllHarnesses(MatFormFieldHarness);
    const lists = await Promise.all(fields.map((f) => f.getTextErrors()));
    return lists.flat();
  }

  async fillValid(title: string) {
    await this.type(/^Title/, title);
    const category = await this.loader.getHarness(MatSelectHarness);
    await category.clickOptions({ text: 'Talk' });
    await this.type(/^Capacity/, '24');
    await this.type(/^Venue/, 'Room 2A');
    await this.type(/^Organizer email/, 'ana@example.com');
    const date = await this.loader.getHarness(MatDatepickerInputHarness);
    await date.setValue('5/3/2027'); // Monday 3 May 2027
    await date.blur();
    const time = await this.loader.getHarness(MatTimepickerInputHarness);
    await time.setValue('9:30 AM');
    await time.blur();
  }

  async submit() {
    const button = await this.loader.getHarness(
      MatButtonHarness.with({ text: 'Create event' }),
    );
    await button.click();
  }
}

describe('EventForm', () => {
  afterEach(() => document.body.querySelectorAll('app-event-form').forEach((n) => n.remove()));

  it('shows errors and focuses the first invalid field when submitted empty', async () => {
    const { form, saved } = await setup();
    expect(await form.errors()).toEqual([]); // nothing shown before the user interacts

    await form.submit();

    expect(saved).toEqual([]);
    expect(await form.errors()).toEqual([
      'Enter a title.',
      'Choose a category.',
      'Enter the number of seats.',
      'Choose a date.',
      'Choose a start time.',
      'Enter a venue.',
      'Enter the organizer’s email.',
    ]);
    const title = await (await form.field(/^Title/)).getControl(MatInputHarness);
    expect(await title!.isFocused()).toBe(true);
  });

  it('creates the event when everything is valid', async () => {
    const { form, saved } = await setup();
    await form.fillValid('Design systems clinic');
    await form.submit();

    expect(saved).toEqual([4]);
    const created = await firstValueFrom(TestBed.inject(EventApi).get(4)); // ask the server
    expect(created.title).toBe('Design systems clinic');
    expect(created.capacity).toBe(24); // the number input was parsed to a number
    expect(created.startsAt).toEqual(new Date(2027, 4, 3, 9, 30)); // local date + time
    expect(created.durationMinutes).toBe(60); // slider default
  });

  it('turns a 409 Conflict into an error on the title', async () => {
    const { form, saved } = await setup();
    await form.fillValid('intro to SIGNALS'); // matches a sample event
    await form.submit(); // the title check may still be waiting for its debounce

    expect(saved).toEqual([]);
    expect(await (await form.field(/^Title/)).getTextErrors()).toEqual([
      'An event with this title already exists.',
    ]);
  });

  it('checks the title with the server while the user types', async () => {
    const { form } = await setup();
    await form.type(/^Title/, 'Spring team picnic');
    const title = await form.field(/^Title/);
    expect(await title.getTextHints()).toContain('Checking title…');
    expect(await title.isControlPending()).toBe(true);

    await new Promise((resolve) => setTimeout(resolve, 450)); // past the 400 ms debounce
    expect(await title.getTextErrors()).toEqual(['An event with this title already exists.']);
    expect(await title.getTextHints()).not.toContain('Checking title…');
  });

  it('explains a failed save and keeps the user’s input', async () => {
    const { fixture, form, saved } = await setup({ outage: () => true });
    await form.fillValid('Offline planning');
    await form.submit();

    expect(saved).toEqual([]);
    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Couldn’t save the event. Can’t reach the server.');
    const title = await (await form.field(/^Title/)).getControl(MatInputHarness);
    expect(await title!.getValue()).toBe('Offline planning');
  });

  it('rejects a weekend typed into the date field', async () => {
    const { loader, form } = await setup();
    const date = await loader.getHarness(MatDatepickerInputHarness);
    await date.setValue('5/1/2027'); // Saturday
    await date.blur();
    expect(await form.errors()).toEqual(['Events run on weekdays only.']);
  });

  it('explains text the date and time inputs cannot understand', async () => {
    const { loader, form } = await setup();
    const date = await loader.getHarness(MatDatepickerInputHarness);
    const time = await loader.getHarness(MatTimepickerInputHarness);
    await date.setValue('next tuesday');
    await date.blur();
    await time.setValue('lunchtime');
    await time.blur();
    expect(await form.errors()).toEqual([
      'Enter a date such as 5/3/2027.',
      'Enter a time such as 9:30 AM.',
    ]);
  });

  it('enforces the timepicker limits', async () => {
    const { loader, form } = await setup();
    const time = await loader.getHarness(MatTimepickerInputHarness);
    await time.setValue('7:00 PM');
    await time.blur();
    expect(await form.errors()).toEqual(['Start by 6:00 PM.']);
  });

  it('passes the schema minimum date to the date picker', async () => {
    const { loader } = await setup();
    const date = await loader.getHarness(MatDatepickerInputHarness);
    // The harness reads the input's min attribute, which NativeDateAdapter
    // writes from UTC date parts: east of UTC that is the previous day.
    // Compare with what the adapter produces for local midnight, 28 April.
    const adapter = TestBed.inject(DateAdapter);
    const today = adapter.toIso8601(new Date(2027, 3, 28));
    expect(await date.getMin()).toBe(today);
  });

  it('labels the duration slider with a readable value', async () => {
    const { fixture, loader } = await setup();
    const thumb = await (await loader.getHarness(MatSliderHarness)).getEndThumb();
    expect(await thumb.getValue()).toBe(60);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.duration-label')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Duration: 1 h',
    );
    expect(el.querySelector(`label[for="${await thumb.getId()}"]`)).not.toBeNull();
  });

  it('adds and removes tags through the chip grid', async () => {
    const { loader } = await setup();
    const grid = await loader.getHarness(MatChipGridHarness);
    const input = (await grid.getInput())!;
    for (const value of ['Angular', ' angular ', 'Forms']) {
      await input.setValue(value);
      // TestKey.ENTER, not 'Enter': a string would be typed as text
      await input.sendSeparatorKey(TestKey.ENTER);
    }
    const tags = async () => Promise.all((await grid.getRows()).map((row) => row.getText()));
    expect(await tags()).toEqual(['angular', 'forms']);

    await (await grid.getRows({ text: 'angular' }))[0].remove();
    expect(await tags()).toEqual(['forms']);
  });

  it('wires labels, hints and required state for assistive technology', async () => {
    const { fixture, loader, form } = await setup();
    const title = (await (await form.field(/^Title/)).getControl(MatInputHarness))!;
    expect(await title.isRequired()).toBe(true); // set by the schema's required() rule
    expect(await (await loader.getHarness(MatSelectHarness)).isRequired()).toBe(true);
    expect(await (await form.field(/^Title/)).getAppearance()).toBe('outline');

    const description = await form.field('Description');
    expect(await description.getTextHints()).toContain(
      'What will people learn or do? Markdown is not supported.',
    );
    // The hint is announced with the field: aria-describedby points at it.
    const el = fixture.nativeElement as HTMLElement;
    const ids = (el.querySelector('textarea')!.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids.map((id) => el.querySelector(`#${id}`)?.textContent?.trim())).toContain(
      'What will people learn or do? Markdown is not supported.',
    );
  });

  it('emits closed when canceled', async () => {
    const { fixture, loader } = await setup();
    let closed = 0;
    fixture.componentInstance.closed.subscribe(() => closed++);
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Cancel' }))).click();
    expect(closed).toBe(1);
  });
});

describe('matchVenues', () => {
  it('suggests every venue for empty text and filters case-insensitively', () => {
    expect(matchVenues(KNOWN_VENUES, '')).toHaveLength(6);
    expect(matchVenues(KNOWN_VENUES, 'ROOM')).toEqual(['Room 2A', 'Room 4B']);
  });
});
