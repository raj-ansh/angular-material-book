// src/ch14/row-actions.ts — one menu shared by many rows, with per-row data
import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';

interface Room {
  id: number;
  name: string;
}

@Component({
  selector: 'app-row-actions',
  imports: [MatButtonModule, MatIconModule, MatMenuModule, MatToolbarModule],
  template: `
    <mat-toolbar>
      <mat-toolbar-row><span>Rooms</span></mat-toolbar-row>
      <mat-toolbar-row class="second"><span>{{ rooms().length }} rooms</span></mat-toolbar-row>
    </mat-toolbar>

    <ul>
      @for (room of rooms(); track room.id) {
        <li>
          {{ room.name }}
          <button
            matIconButton
            type="button"
            [attr.aria-label]="'Actions for ' + room.name"
            [matMenuTriggerFor]="roomMenu"
            [matMenuTriggerData]="{ room }"
          >
            <mat-icon>more_vert</mat-icon>
          </button>
        </li>
      }
    </ul>

    <mat-menu #roomMenu="matMenu">
      <ng-template matMenuContent let-room="room">
        <button mat-menu-item type="button" (click)="rename(room)">Rename {{ room.name }}</button>
        <button mat-menu-item type="button" (click)="remove(room)">Remove {{ room.name }}</button>
      </ng-template>
    </mat-menu>
  `,
})
export class RowActions {
  readonly rooms = signal<Room[]>([
    { id: 1, name: 'Room 2A' },
    { id: 2, name: 'Room 4B' },
  ]);
  readonly log = signal<string[]>([]);

  rename(room: Room): void {
    this.log.update((l) => [...l, `rename ${room.id}`]);
  }

  remove(room: Room): void {
    this.rooms.update((rooms) => rooms.filter((r) => r.id !== room.id));
  }
}
