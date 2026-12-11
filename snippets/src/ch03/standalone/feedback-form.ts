// src/ch03/standalone/feedback-form.ts
import { Component } from '@angular/core';
import { FORM_IMPORTS } from './form-imports';

@Component({
  selector: 'app-feedback-form',
  imports: [FORM_IMPORTS],
  template: `
    <mat-form-field>
      <mat-label>Feedback</mat-label>
      <input matInput />
    </mat-form-field>
    <button matButton="filled" type="button">Send</button>
  `,
})
export class FeedbackForm {}
