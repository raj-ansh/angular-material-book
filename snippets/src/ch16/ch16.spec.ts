// src/ch16/ch16.spec.ts
import { TestBed } from '@angular/core/testing';
import { ClassicTable } from './classic-table';
import { ListsAndGrids } from './lists-and-grids';

describe('chapter 16: lists and grid lists', () => {
  it('renders two-line items, binds a selection list and lays out tiles', async () => {
    const f = TestBed.createComponent(ListsAndGrids);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('mat-list-item [matListItemLine]')?.textContent).toBe('24 seats · floor 2');

    const options = el.querySelectorAll<HTMLElement>('mat-list-option');
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    options[2].click();
    await f.whenStable();
    expect(f.componentInstance.equipment()).toEqual(['projector', 'whiteboard']);

    const tiles = el.querySelectorAll<HTMLElement>('mat-grid-tile');
    expect(tiles).toHaveLength(4);
    expect(tiles[0].getAttribute('colspan') ?? tiles[0].style.width).toBeTruthy();
  });
});

describe('chapter 16: MatTableDataSource', () => {
  it('sorts and pages through MatSort and MatPaginator', async () => {
    const f = TestBed.createComponent(ClassicTable);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const rows = () => [...el.querySelectorAll('tr[mat-row] td.mat-column-name')].map((td) => td.textContent?.trim());
    expect(rows()).toEqual(['Room 4B', 'Auditorium']); // page 1 of 2, unsorted

    el.querySelector<HTMLElement>('th.mat-column-seats .mat-sort-header-container')!.click();
    await f.whenStable();
    expect(rows()).toEqual(['Room 2A', 'Room 4B']); // ascending seats
  });
});
