// src/ch18/loading.ts — three ways to load the same data
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

export interface Team {
  id: number;
  name: string;
}

/** 1. An Observable from HttpClient, turned into a signal. No loading or error state. */
@Component({
  selector: 'app-teams-observable',
  template: `@for (team of teams(); track team.id) { <p>{{ team.name }}</p> }`,
})
export class TeamsWithObservable {
  protected readonly teams = toSignal(inject(HttpClient).get<Team[]>('/api/teams'), {
    initialValue: [],
  });
}

/** 2. httpResource: status, error and reload come built in; params are reactive. */
@Component({
  selector: 'app-teams-resource',
  template: `
    @if (teams.isLoading()) {
      <p role="status">Loading…</p>
    } @else if (teams.error()) {
      <p role="alert">Couldn’t load teams. <button (click)="teams.reload()">Retry</button></p>
    } @else {
      @for (team of teams.value(); track team.id) { <p>{{ team.name }}</p> }
    }
  `,
})
export class TeamsWithResource {
  readonly office = signal('lisbon');
  protected readonly teams = httpResource<Team[]>(
    () => ({ url: '/api/teams', params: { office: this.office() } }),
    { defaultValue: [] },
  );
}

/** 3. resource with a Promise loader, for data that does not come through HttpClient. */
@Component({
  selector: 'app-storage-estimate',
  template: `<p>{{ usage.hasValue() ? usage.value() + ' MB used' : '…' }}</p>`,
})
export class StorageEstimate {
  protected readonly usage = resource({
    loader: async () => {
      const { usage = 0 } = await navigator.storage.estimate();
      return Math.round(usage / 1_000_000);
    },
  });
}
