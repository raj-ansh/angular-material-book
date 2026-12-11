// src/app/plants/care-tips.ts — Exercise 7-4 (loaded with @defer)
import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-care-tips',
  imports: [MatCardModule],
  template: `
    <mat-card appearance="outlined">
      <mat-card-header>
        <mat-card-title
          ><h2 class="title">Care tips</h2></mat-card-title
        >
      </mat-card-header>
      <mat-card-content>
        <ul>
          <li>Water in the morning, so leaves dry before night.</li>
          <li>
            Push a finger into the soil: water only if it feels dry.
          </li>
          <li>Most plants need less water in winter.</li>
        </ul>
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    .title {
      margin: 0;
      font: inherit;
    }
  `,
})
export class CareTips {}
