// src/app/core/not-found-page/not-found-page.ts
import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [MatButtonModule, RouterLink],
  template: `
    <h1 class="title">Page not found</h1>
    <p>
      The page you asked for does not exist, or the plant has been
      removed.
    </p>
    <a matButton="filled" routerLink="/plants">Back to my plants</a>
  `,
  styles: `
    .title {
      font: var(--mat-sys-headline-small);
    }
  `,
})
export class NotFoundPage {}
