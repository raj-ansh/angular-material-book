// src/ch11/feedback-form.ts — a small template-driven form
import { Component, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-feedback-form',
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <form #feedbackForm="ngForm" (ngSubmit)="send(feedbackForm)">
      <mat-form-field>
        <mat-label>Your comments</mat-label>
        <textarea matInput name="comments" required minlength="10" [(ngModel)]="comments"
                  #commentsModel="ngModel"></textarea>
        @if (commentsModel.hasError('minlength')) {
          <mat-error>Please write at least 10 characters.</mat-error>
        } @else {
          <mat-error>Please share a comment.</mat-error>
        }
      </mat-form-field>
      <p class="state">
        valid={{ feedbackForm.valid }} dirty={{ feedbackForm.dirty }} touched={{ feedbackForm.touched }}
      </p>
      <button matButton="filled" type="submit">Send</button>
    </form>
  `,
})
export class FeedbackForm {
  readonly comments = signal('');
  readonly sent = signal<string[]>([]);

  send(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    this.sent.update((list) => [...list, this.comments()]);
    form.resetForm();
  }
}
