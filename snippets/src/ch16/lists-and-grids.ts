// src/ch16/lists-and-grids.ts — lists, a selection list and a grid list
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-lists-and-grids',
  imports: [FormsModule, MatGridListModule, MatIconModule, MatListModule],
  template: `
    <mat-list>
      @for (room of rooms; track room.name) {
        <mat-list-item>
          <mat-icon matListItemIcon>meeting_room</mat-icon>
          <span matListItemTitle>{{ room.name }}</span>
          <span matListItemLine>{{ room.seats }} seats · floor {{ room.floor }}</span>
        </mat-list-item>
      }
    </mat-list>

    <mat-selection-list aria-label="Equipment needed" [(ngModel)]="equipment">
      <mat-list-option value="projector">Projector</mat-list-option>
      <mat-list-option value="microphone">Microphone</mat-list-option>
      <mat-list-option value="whiteboard">Whiteboard</mat-list-option>
    </mat-selection-list>

    <mat-grid-list cols="4" rowHeight="120px" gutterSize="8px">
      <mat-grid-tile colspan="2" rowspan="2">Auditorium</mat-grid-tile>
      <mat-grid-tile>Room 2A</mat-grid-tile>
      <mat-grid-tile>Room 4B</mat-grid-tile>
      <mat-grid-tile colspan="2">Rooftop terrace</mat-grid-tile>
    </mat-grid-list>
  `,
})
export class ListsAndGrids {
  readonly rooms = [
    { name: 'Room 2A', seats: 24, floor: 2 },
    { name: 'Room 4B', seats: 40, floor: 4 },
  ];
  readonly equipment = signal<string[]>(['projector']);
}
