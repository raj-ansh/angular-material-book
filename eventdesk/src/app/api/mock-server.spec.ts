// src/app/api/mock-server.spec.ts — the fake server behaves like a small REST API
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AttendeePageDto } from '../attendees/attendee-api';
import { EventDto } from '../events/event-api';
import { mockApiTestProviders } from '../testing/test-providers';

function setup() {
  TestBed.configureTestingModule({ providers: mockApiTestProviders() });
  const http = TestBed.inject(HttpClient);
  const fail = (request: Promise<unknown>) =>
    request.then(
      () => undefined,
      (e: HttpErrorResponse) => ({ status: e.status, detail: e.error?.detail as string | undefined }),
    );
  return { http, fail };
}

describe('MockServer', () => {
  it('filters events by exact title, ignoring case and spaces', async () => {
    const { http } = setup();
    const matches = await firstValueFrom(
      http.get<EventDto[]>('/api/events', { params: { title: '  INTRO to signals ' } }),
    );
    expect(matches.map((e) => e.id)).toEqual([2]);
  });

  it('answers 404 and 409 with problem details', async () => {
    const { http, fail } = setup();
    expect(await fail(firstValueFrom(http.get('/api/events/99')))).toMatchObject({ status: 404 });
    expect(await fail(firstValueFrom(http.patch('/api/events/1', { title: 'Intro to signals' }))))
      .toEqual({ status: 409, detail: 'An event called “Intro to signals” already exists.' });
  });

  it('replies 201 with a Location header to a POST', async () => {
    const { http } = setup();
    const response = await firstValueFrom(
      http.post<EventDto>('/api/events', { title: 'New one', startsAt: new Date() }, { observe: 'response' }),
    );
    expect(response.status).toBe(201);
    expect(response.headers.get('Location')).toBe(`/api/events/${response.body!.id}`);
  });

  it('filters, sorts and pages attendees on the server', async () => {
    const { http } = setup();
    const page = await firstValueFrom(
      http.get<AttendeePageDto>('/api/events/1/attendees', {
        params: { filter: '', sort: 'name', order: 'desc', page: 1, size: 10 },
      }),
    );
    expect(page.total).toBe(31);
    expect(page.rows).toHaveLength(10);
    expect(typeof page.rows[0].registeredAt).toBe('string'); // JSON has no Date type
    const names = page.rows.map((r) => r.name.toLowerCase());
    expect(names).toEqual([...names].sort().reverse());
  });
});
