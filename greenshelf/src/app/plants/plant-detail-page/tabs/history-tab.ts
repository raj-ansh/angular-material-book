// src/app/plants/plant-detail-page/tabs/history-tab.ts — Exercises 16-3,
// 18-5: a server-paged, sortable table that keeps the old page on screen
import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, input, linkedSignal, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { parseWateringPage, wateringRequest } from '../../plant-api';
import { Plant } from '../../plant.model';
import { WateringPage, WateringSortKey } from '../../watering';

const EMPTY: WateringPage = { items: [], total: 0 };

@Component({
  selector: 'app-history-tab',
  imports: [
    DatePipe,
    MatButtonModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSortModule,
    MatTableModule,
  ],
  template: `
    @if (history.isLoading()) {
      <mat-progress-bar
        mode="indeterminate"
        aria-label="Loading history"
      />
    }
    @if (history.error()) {
      <p class="error" role="alert">
        Couldn’t load the watering history.
        <button matButton type="button" (click)="history.reload()">
          Try again
        </button>
      </p>
    }
    <table
      mat-table
      matSort
      [dataSource]="page().items"
      [matSortActive]="sort().active"
      [matSortDirection]="sort().direction"
      (matSortChange)="sort.set($event)"
      aria-label="Watering history"
    >
      <ng-container matColumnDef="wateredAt">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Date</th>
        <td mat-cell *matCellDef="let w">
          {{ w.wateredAt | date: 'medium' }}
        </td>
      </ng-container>
      <ng-container matColumnDef="amountMl">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>
          Amount
        </th>
        <td mat-cell *matCellDef="let w">{{ w.amountMl }} ml</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="columns"></tr>
      <tr mat-row *matRowDef="let row; columns: columns"></tr>
      <tr class="mat-row" *matNoDataRow>
        <td class="mat-cell" [attr.colspan]="columns.length">
          {{
            history.error()
              ? 'No history to show.'
              : 'No waterings yet.'
          }}
        </td>
      </tr>
    </table>
    <mat-paginator
      [length]="page().total"
      [pageIndex]="pageIndex()"
      [pageSize]="10"
      [hidePageSize]="true"
      showFirstLastButtons
      (page)="onPage($event)"
      aria-label="Choose a page of waterings"
    />
  `,
  styles: `
    :host {
      display: block;
      padding-top: 16px;
    }
  `,
})
export class HistoryTab {
  readonly plant = input.required<Plant>();

  protected readonly columns = ['wateredAt', 'amountMl'];
  protected readonly sort = signal<Sort>({
    active: 'wateredAt',
    direction: 'desc',
  });
  /** Back to the first page whenever the sort changes. */
  protected readonly pageIndex = linkedSignal({
    source: this.sort,
    computation: () => 0,
  });

  protected readonly history = httpResource(
    () =>
      wateringRequest(this.plant().id, {
        sort: this.sort().active as WateringSortKey,
        direction: this.sort().direction,
        page: this.pageIndex(),
        size: 10,
      }),
    { parse: parseWateringPage },
  );

  /** The latest page, kept on screen while the next one loads. */
  protected readonly page = linkedSignal<
    WateringPage | undefined,
    WateringPage
  >({
    source: () =>
      this.history.hasValue() ? this.history.value() : undefined,
    computation: (latest, previous) =>
      latest ?? previous?.value ?? EMPTY,
  });

  protected onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
  }
}
