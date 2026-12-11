// src/ch03/legacy/event-list.module.ts — the older NgModule style (for reading only)
import { Component, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-legacy-event-list',
  template: `<mat-card><mat-card-title>Events</mat-card-title></mat-card>`,
  // eslint-disable-next-line @angular-eslint/prefer-standalone -- legacy example
  standalone: false,
})
export class LegacyEventList {}

@NgModule({
  declarations: [LegacyEventList], // components that belong to this module
  imports: [CommonModule, MatCardModule], // what those components' templates use
  exports: [LegacyEventList], // what importing modules may use
  providers: [], // services, scoped to the module's injector
})
export class EventListModule {}
