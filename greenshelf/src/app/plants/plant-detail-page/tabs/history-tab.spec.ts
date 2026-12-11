// src/app/plants/plant-detail-page/tabs/history-tab.spec.ts — a
// server-paged, sortable table (Exercise 19-3)
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatSortHarness } from '@angular/material/sort/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appTestProviders } from '../../../testing/test-providers';

async function openHistory() {
  const server = { down: false };
  TestBed.configureTestingModule({
    providers: appTestProviders({ api: { outage: () => server.down } }),
  });
  // Basil is watered every 2 days: 43 waterings in 12 weeks.
  const harness = await RouterTestingHarness.create(
    '/plants/2/history',
  );
  await harness.fixture.whenStable();
  const loader = TestbedHarnessEnvironment.loader(harness.fixture);
  const table = await loader.getHarness(MatTableHarness);
  const amounts = async () =>
    (await table.getCellTextByColumnName())['amountMl'].text;
  return { harness, loader, table, amounts, server };
}

describe('HistoryTab', () => {
  it('shows the newest waterings first, ten per page', async () => {
    const { table, loader } = await openHistory();
    expect(await table.getRows()).toHaveLength(10);
    const paginator = await loader.getHarness(MatPaginatorHarness);
    expect(await paginator.getRangeLabel()).toBe('1 – 10 of 43');
  });

  it('asks the server for the next page', async () => {
    const { loader, harness, table } = await openHistory();
    const paginator = await loader.getHarness(MatPaginatorHarness);
    await paginator.goToLastPage();
    await harness.fixture.whenStable();
    expect(await paginator.getRangeLabel()).toBe('41 – 43 of 43');
    expect(await table.getRows()).toHaveLength(3);
  });

  it('sorts by amount on the server, back on page one', async () => {
    const { loader, harness, amounts } = await openHistory();
    const paginator = await loader.getHarness(MatPaginatorHarness);
    await paginator.goToNextPage();
    await harness.fixture.whenStable();
    const sort = await loader.getHarness(MatSortHarness);
    const [, amount] = await sort.getSortHeaders();
    await amount.click(); // ascending
    await harness.fixture.whenStable();
    expect(await paginator.getRangeLabel()).toBe('1 – 10 of 43');
    const values = (await amounts()).map((t) => parseInt(t, 10));
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });

  it('keeps the last page and explains a failed load', async () => {
    const { harness, loader, table, server } = await openHistory();
    server.down = true;
    await (await loader.getHarness(MatPaginatorHarness)).goToNextPage();
    // Two retries take at most 600 + 1200 ms with jitter; whenStable
    // then waits for the request, which counts as a pending task.
    await new Promise((r) => setTimeout(r, 1800));
    await harness.fixture.whenStable();
    expect(
      harness.routeNativeElement!.querySelector('[role="alert"]')
        ?.textContent,
    ).toContain('Couldn’t load the watering history.');
    expect(await table.getRows()).toHaveLength(10); // still visible
  });
});
