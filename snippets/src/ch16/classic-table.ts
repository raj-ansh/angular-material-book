// src/ch16/classic-table.ts — MatTableDataSource with MatSort and MatPaginator
import { AfterViewInit, Component, viewChild } from '@angular/core';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

interface Room {
  name: string;
  seats: number;
}

@Component({
  selector: 'app-classic-table',
  imports: [MatTableModule, MatSortModule, MatPaginatorModule],
  template: `
    <table mat-table [dataSource]="dataSource" matSort>
      <ng-container matColumnDef="name">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Room</th>
        <td mat-cell *matCellDef="let room">{{ room.name }}</td>
      </ng-container>
      <ng-container matColumnDef="seats">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Seats</th>
        <td mat-cell *matCellDef="let room">{{ room.seats }}</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="columns"></tr>
      <tr mat-row *matRowDef="let row; columns: columns"></tr>
    </table>
    <mat-paginator [pageSize]="2" />
  `,
})
export class ClassicTable implements AfterViewInit {
  readonly columns = ['name', 'seats'];
  readonly dataSource = new MatTableDataSource<Room>([
    { name: 'Room 4B', seats: 40 },
    { name: 'Auditorium', seats: 120 },
    { name: 'Room 2A', seats: 24 },
  ]);
  private readonly sort = viewChild.required(MatSort);
  private readonly paginator = viewChild.required(MatPaginator);

  ngAfterViewInit(): void {
    // The data source sorts, filters and pages itself once connected.
    this.dataSource.sort = this.sort();
    this.dataSource.paginator = this.paginator();
  }
}
