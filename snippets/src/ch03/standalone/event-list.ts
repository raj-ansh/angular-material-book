// src/ch03/standalone/event-list.ts — the same component, standalone
import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-event-list',
  imports: [MatCardModule],
  template: `<mat-card><mat-card-title>Events</mat-card-title></mat-card>`,
})
export class EventList {}
