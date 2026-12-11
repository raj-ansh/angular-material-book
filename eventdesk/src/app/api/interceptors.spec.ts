// src/app/api/interceptors.spec.ts — retryReads, trackHttpActivity and describeHttpError
import { HttpClient, HttpContext, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BACKGROUND_REQUEST, HttpActivity, trackHttpActivity } from './http-activity';
import { describeHttpError } from './problem';
import { retryReads } from './retry-reads';

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([trackHttpActivity, retryReads])),
      provideHttpClientTesting(),
    ],
  });
  return {
    http: TestBed.inject(HttpClient),
    backend: TestBed.inject(HttpTestingController),
    activity: TestBed.inject(HttpActivity),
  };
}

const unavailable = { status: 503, statusText: 'Service Unavailable' };

describe('retryReads', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('retries a transient GET failure after 500 ms, then 1 s', () => {
    const { http, backend } = setup(); // interceptors + test backend
    let result: unknown;
    http.get('/api/events').subscribe((body) => (result = body));

    backend.expectOne('/api/events').flush(null, unavailable); // a 503
    vi.advanceTimersByTime(499);
    backend.expectNone('/api/events');
    vi.advanceTimersByTime(1);
    backend.expectOne('/api/events').flush(null, unavailable);
    vi.advanceTimersByTime(1000);
    backend.expectOne('/api/events').flush([]);
    expect(result).toEqual([]);
  });

  it('gives up after two retries and passes the error on', () => {
    const { http, backend } = setup();
    let error: HttpErrorResponse | undefined;
    http.get('/api/events').subscribe({ error: (e) => (error = e) });
    backend.expectOne('/api/events').flush(null, unavailable);
    vi.advanceTimersByTime(500);
    backend.expectOne('/api/events').flush(null, unavailable);
    vi.advanceTimersByTime(1000);
    backend.expectOne('/api/events').flush(null, unavailable);
    expect(error?.status).toBe(503);
  });

  it('does not retry a 404, or any POST', () => {
    const { http, backend } = setup();
    http.get('/api/events/9').subscribe({ error: () => undefined });
    http.post('/api/events', {}).subscribe({ error: () => undefined });
    backend.expectOne('/api/events/9').flush(null, { status: 404, statusText: 'Not Found' });
    backend.expectOne({ method: 'POST', url: '/api/events' }).flush(null, unavailable);
    vi.advanceTimersByTime(5000);
    backend.verify();
  });
});

describe('trackHttpActivity', () => {
  it('is busy while a request is in flight, unless it is a background request', () => {
    const { http, backend, activity } = setup();
    http.get('/api/a').subscribe();
    http.get('/api/b', { context: new HttpContext().set(BACKGROUND_REQUEST, true) }).subscribe();
    expect(activity.busy()).toBe(true);
    backend.expectOne('/api/a').flush({});
    expect(activity.busy()).toBe(false); // /api/b is still pending, but it is background
    backend.expectOne('/api/b').flush({});
  });

  it('stops counting a request when the caller unsubscribes', () => {
    const { http, backend, activity } = setup();
    const subscription = http.get('/api/a').subscribe();
    subscription.unsubscribe();
    expect(activity.busy()).toBe(false);
    expect(backend.expectOne('/api/a').cancelled).toBe(true);
  });
});

describe('describeHttpError', () => {
  const error = (status: number, body: unknown = null) =>
    new HttpErrorResponse({ status, error: body, url: '/api/x' });

  it('turns HTTP failures into messages people can act on', () => {
    expect(describeHttpError(error(0))).toContain('Can’t reach the server');
    expect(describeHttpError(error(404))).toBe('That item no longer exists.');
    expect(describeHttpError(error(500))).toContain('The server had a problem');
    expect(describeHttpError(error(409, { status: 409, title: 'Duplicate title', detail: 'Taken.' })))
      .toBe('Taken.');
    expect(describeHttpError(new Error('boom'))).toBe('Something went wrong. Try again.');
  });
});
