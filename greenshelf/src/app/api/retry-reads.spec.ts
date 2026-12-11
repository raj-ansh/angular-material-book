// src/app/api/retry-reads.spec.ts — Exercise 18-4
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { retryDelay, retryReads } from './retry-reads';

describe('retryReads', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([retryReads])),
        provideHttpClientTesting(),
      ],
    });
  });
  afterEach(() => vi.useRealTimers());

  it('adds up to 20% jitter to each delay', () => {
    expect(retryDelay(1, () => 0)).toBe(500);
    expect(retryDelay(1, () => 0.5)).toBe(550);
    expect(retryDelay(2, () => 0.999)).toBe(1200);
  });

  it('retries a failed GET after the jittered delays', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // 550 ms, then 1100 ms
    const http = TestBed.inject(HttpTestingController);
    let result: unknown;
    TestBed.inject(HttpClient)
      .get('/api/plants')
      .subscribe((body) => (result = body));

    http
      .expectOne('/api/plants')
      .flush(null, { status: 503, statusText: '' });
    vi.advanceTimersByTime(549);
    http.expectNone('/api/plants');
    vi.advanceTimersByTime(1);
    http
      .expectOne('/api/plants')
      .flush(null, { status: 0, statusText: '' });
    vi.advanceTimersByTime(1100);
    http.expectOne('/api/plants').flush([]);
    expect(result).toEqual([]);
    http.verify();
  });

  it('does not retry writes or permanent errors', () => {
    const http = TestBed.inject(HttpTestingController);
    const client = TestBed.inject(HttpClient);
    client
      .post('/api/plants', {})
      .subscribe({ error: () => undefined });
    http
      .expectOne('/api/plants')
      .flush(null, { status: 503, statusText: '' });
    client.get('/api/plants/9').subscribe({ error: () => undefined });
    http
      .expectOne('/api/plants/9')
      .flush(null, { status: 404, statusText: '' });
    http.verify();
  });
});
