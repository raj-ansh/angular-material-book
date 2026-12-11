// src/ch15/registration-wizard.ts — a linear stepper driven by Signal Forms
import { Component, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatStepperModule } from '@angular/material/stepper';

interface Registration {
  attendee: { name: string; email: string };
  needs: { dietary: string; access: string };
}

@Component({
  selector: 'app-registration-wizard',
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule, MatStepperModule],
  template: `
    <mat-stepper linear #stepper>
      <mat-step [stepControl]="reg.attendee" label="About you">
        <mat-form-field>
          <mat-label>Name</mat-label>
          <input matInput class="name" [formField]="reg.attendee.name" />
        </mat-form-field>
        <mat-form-field>
          <mat-label>Email</mat-label>
          <input matInput class="email" type="email" [formField]="reg.attendee.email" />
        </mat-form-field>
        <button matButton="filled" matStepperNext type="button">Next</button>
      </mat-step>

      <mat-step [stepControl]="reg.needs" label="Your needs" optional>
        <mat-form-field>
          <mat-label>Dietary requirements</mat-label>
          <input matInput [formField]="reg.needs.dietary" />
        </mat-form-field>
        <button matButton matStepperPrevious type="button">Back</button>
        <button matButton="filled" matStepperNext type="button">Next</button>
      </mat-step>

      <mat-step label="Confirm">
        <p class="summary">{{ model().attendee.name }} &lt;{{ model().attendee.email }}&gt;</p>
        <button matButton="filled" type="button" (click)="confirmed.set(true)">Register</button>
      </mat-step>
    </mat-stepper>
  `,
})
export class RegistrationWizard {
  readonly model = signal<Registration>({
    attendee: { name: '', email: '' },
    needs: { dietary: '', access: '' },
  });
  readonly reg = form(this.model, (r) => {
    required(r.attendee.name, { message: 'Enter your name.' });
    required(r.attendee.email, { message: 'Enter your email.' });
    email(r.attendee.email, { message: 'Enter a valid email.' });
  });
  readonly confirmed = signal(false);
}
