// src/ch08/providers.ts
import { Component, inject, Injectable, InjectionToken, input, Service, signal } from '@angular/core';

// --- Abstraction plus two implementations -----------------------------
export abstract class Notifier {
  abstract notify(message: string): void;
}

@Injectable()
export class ConsoleNotifier extends Notifier {
  readonly sent: string[] = [];
  notify(message: string): void {
    this.sent.push(`console: ${message}`);
  }
}

@Injectable()
export class SilentNotifier extends Notifier {
  notify(): void {
    /* intentionally does nothing */
  }
}

// --- Configuration through an InjectionToken ---------------------------
export interface EventDeskConfig {
  apiUrl: string;
  pageSize: number;
}

export const EVENTDESK_CONFIG = new InjectionToken<EventDeskConfig>('EVENTDESK_CONFIG');

@Service()
export class ApiUrls {
  private readonly config = inject(EVENTDESK_CONFIG);
  events(): string {
    return `${this.config.apiUrl}/events?limit=${this.config.pageSize}`;
  }
}

// --- @Injectable with constructor injection (still common) -------------
@Injectable({ providedIn: 'root' })
export class LegacyGreeter {
  // eslint-disable-next-line @angular-eslint/prefer-inject -- shows the older style
  constructor(private readonly urls: ApiUrls) {}
  greeting(): string {
    return `Loading ${this.urls.events()}`;
  }
}

// --- Component-scoped state --------------------------------------------
@Injectable()
export class DraftState {
  readonly text = signal('');
}

@Component({
  selector: 'app-draft-editor',
  providers: [DraftState], // one DraftState per <app-draft-editor>
  template: `<p>{{ state.text() }}</p>`,
})
export class DraftEditor {
  readonly state = inject(DraftState);
  readonly initial = input('');
}
