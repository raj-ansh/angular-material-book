// src/app/events/event-detail-page/tabs/event-attendees-tab.spec.ts — table harnesses
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatSortHarness } from '@angular/material/sort/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appTestProviders } from '../../../testing/test-providers';

async function openAttendees(eventId: number) {
  TestBed.configureTestingModule({ providers: appTestProviders() });
  const router = await RouterTestingHarness.create(
    `/events/${eventId}/attendees`,
  );
  const loader = TestbedHarnessEnvironment.loader(router.fixture);
  const table = await loader.getHarness(MatTableHarness);
  const paginator = await loader.getHarness(MatPaginatorHarness);
  const sort = await loader.getHarness(MatSortHarness);
  const filter = await loader.getHarness(
    MatInputHarness.with({ selector: '[type="search"]' }),
  );
  /** The text of one column, top to bottom. */
  const column = async (name: string) =>
    (await table.getCellTextByColumnName())[name]?.text ?? [];
  const page = () => router.routeNativeElement!;
  return { loader, table, paginator, sort, filter, column, page };
}

/** Names without the email line shown under them. */
const nameOnly = (cell: string) => cell.split('\n')[0].replace(/\s+\S+@\S+$/, '').trim();

describe('EventAttendeesTab', () => {
  it('shows the first page, sorted by name', async () => {
    const { paginator, sort, column } = await openAttendees(1); // 31 attendees
    const names = (await column('name')).map(nameOnly);
    expect(names).toHaveLength(10);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(await paginator.getRangeLabel()).toBe('1 – 10 of 31');
    const active = await sort.getActiveHeader();
    expect(await active?.getLabel()).toBe('Name');
    expect(await active?.getSortDirection()).toBe('asc');
  });

  it('sorts when a column header is clicked', async () => {
    const { sort, column } = await openAttendees(1);
    const [name] = await sort.getSortHeaders({ label: 'Name' });
    await name.click(); // asc → desc; the server sends the new order
    expect(await name.getSortDirection()).toBe('desc');
    const names = (await column('name')).map(nameOnly);
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });

  it('announces each sort change for screen-reader users', async () => {
    const { sort } = await openAttendees(1);
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');
    const [name] = await sort.getSortHeaders({ label: 'Name' });
    await name.click();
    expect(announce).toHaveBeenLastCalledWith('Sorted by name, descending');
    await name.click();
    expect(announce).toHaveBeenLastCalledWith('Sorting removed');
    const [registered] = await sort.getSortHeaders({ label: 'Registered' });
    await registered.click();
    expect(announce).toHaveBeenLastCalledWith(
      'Sorted by registration date, ascending',
    );
  });

  it('filters and returns to the first page', async () => {
    const { paginator, filter, column } = await openAttendees(2);
    await paginator.goToNextPage();
    expect(await paginator.getRangeLabel()).toBe('11 – 20 of 123');

    await filter.setValue('support');
    expect(await paginator.getRangeLabel()).toMatch(/^1 – 10 of \d+$/);
    expect(new Set(await column('team'))).toEqual(new Set(['Support']));
  });

  it('shows a no-data row when nothing matches', async () => {
    const { table, filter } = await openAttendees(1);
    await filter.setValue('zzz');
    expect(await table.getRows()).toHaveLength(0);
    const noData = await table.getNoDataRow();
    expect(await (await noData!.host()).text()).toContain('No attendees match “zzz”.');
  });

  it('gives every checkbox an accessible name', async () => {
    const { loader } = await openAttendees(1);
    const all = await loader.getHarness(MatCheckboxHarness.with({ ancestor: 'th' }));
    expect(await all.getAriaLabel()).toBe('Select all attendees on this page');
    const rows = await loader.getAllHarnesses(MatCheckboxHarness.with({ ancestor: 'td' }));
    const labels = await Promise.all(rows.map((box) => box.getAriaLabel()));
    expect(labels).toHaveLength(10);
    for (const label of labels) {
      expect(label).toMatch(/^Select \S/); // "Select Ana Ruiz", not null
    }
  });

  it('selects rows, keeps selection across pages and builds an email link', async () => {
    const { loader, paginator, page } = await openAttendees(1);
    // `ancestor` narrows a query: rows hold td checkboxes, the header a th.
    const [first, second] = await loader.getAllHarnesses(MatCheckboxHarness.with({ ancestor: 'td' }));
    await first.check();
    await second.check();
    const all = await loader.getHarness(MatCheckboxHarness.with({ ancestor: 'th' }));
    expect(await all.isIndeterminate()).toBe(true);
    expect(page().querySelector('.selection')?.textContent).toBe('2 selected');

    await paginator.goToNextPage();
    await all.check(); // all 10 on page 2
    expect(page().querySelector('.selection')?.textContent).toBe('12 selected');
    const href = page().querySelector<HTMLAnchorElement>('a[href^="mailto:"]')!.getAttribute('href')!;
    expect(href.startsWith('mailto:?bcc=')).toBe(true);
    expect(href.split(',')).toHaveLength(12);
  });

  it('marks the waitlist on a full event', async () => {
    const { sort, column, page } = await openAttendees(2);
    const [status] = await sort.getSortHeaders({ label: 'Status' });
    await status.click(); // asc: confirmed before waitlist
    await status.click(); // desc: waitlist first
    expect((await column('status'))[0]).toBe('Waitlist');
    expect(page().querySelector('td.mat-column-status')?.classList).toContain('waitlist');
  });
});
