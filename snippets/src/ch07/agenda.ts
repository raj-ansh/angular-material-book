// src/ch07/agenda.ts
import { Component, signal } from '@angular/core';

interface Session {
  id: number;
  title: string;
}

@Component({
  selector: 'app-agenda',
  template: `
    <ol>
      @for (session of sessions(); track session.id;
            let i = $index, count = $count, first = $first, last = $last, even = $even) {
        <li [class.even]="even">
          {{ i + 1 }}/{{ count }}: {{ session.title }}
          @if (first) { <span class="tag">opening</span> }
          @else if (last) { <span class="tag">closing</span> }
        </li>
      } @empty {
        <li class="none">No sessions yet.</li>
      }
    </ol>
  `,
})
export class Agenda {
  readonly sessions = signal<Session[]>([
    { id: 1, title: 'Welcome' },
    { id: 2, title: 'Signals deep dive' },
    { id: 3, title: 'Wrap-up' },
  ]);
}
