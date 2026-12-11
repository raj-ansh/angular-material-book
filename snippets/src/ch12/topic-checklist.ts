// src/ch12/topic-checklist.ts — check boxes with "select all" and a radio group
import { Component, computed, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';

const TOPICS = ['Accessibility', 'Performance', 'Testing'] as const;

@Component({
  selector: 'app-topic-checklist',
  imports: [FormField, MatCheckboxModule, MatRadioModule],
  template: `
    <fieldset>
      <legend>Topics you want covered</legend>
      <mat-checkbox
        class="all"
        [checked]="allChosen()"
        [indeterminate]="someChosen()"
        (change)="chooseAll($event.checked)"
      >All topics</mat-checkbox>
      @for (topic of topics; track topic) {
        <mat-checkbox [checked]="chosen().includes(topic)" (change)="toggle(topic, $event.checked)">
          {{ topic }}
        </mat-checkbox>
      }
    </fieldset>

    <fieldset>
      <legend id="level-label">Your experience</legend>
      <mat-radio-group aria-labelledby="level-label" [formField]="profile.level">
        <mat-radio-button value="new">New to Angular</mat-radio-button>
        <mat-radio-button value="some">Some experience</mat-radio-button>
        <mat-radio-button value="expert">Expert</mat-radio-button>
      </mat-radio-group>
    </fieldset>
  `,
})
export class TopicChecklist {
  protected readonly topics = TOPICS;
  readonly chosen = signal<readonly string[]>([]);
  readonly allChosen = computed(() => this.chosen().length === TOPICS.length);
  readonly someChosen = computed(() => this.chosen().length > 0 && !this.allChosen());

  readonly profileModel = signal({ level: 'some' });
  readonly profile = form(this.profileModel);

  toggle(topic: string, checked: boolean): void {
    this.chosen.update((list) => (checked ? [...list, topic] : list.filter((t) => t !== topic)));
  }

  chooseAll(checked: boolean): void {
    this.chosen.set(checked ? [...TOPICS] : []);
  }
}
