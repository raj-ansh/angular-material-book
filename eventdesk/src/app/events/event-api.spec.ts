// src/app/events/event-api.spec.ts — the requests EventApi sends, checked without a server
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { EventApi, EventDto } from './event-api';
import { SAMPLE_EVENTS } from './sample-events';

describe('EventApi', () => {
  let api: EventApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      // provideHttpClientTesting() replaces the backend: requests wait for the test to answer.
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(EventApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify()); // fails if any request is left unanswered

  it('GETs one event and turns the date string into a Date', async () => {
    const result = firstValueFrom(api.get(2));
    const req = http.expectOne('/api/events/2');
    expect(req.request.method).toBe('GET');
    req.flush({ ...SAMPLE_EVENTS[1], startsAt: '2027-03-04T09:30:00.000Z' } satisfies EventDto);
    expect((await result).startsAt).toEqual(new Date('2027-03-04T09:30:00Z'));
  });

  it('POSTs a new event; the Date becomes an ISO string on the wire', async () => {
    const { id, registered, agenda, ...newEvent } = SAMPLE_EVENTS[0];
    void [id, registered, agenda];
    const result = firstValueFrom(api.create(newEvent));
    const req = http.expectOne({ method: 'POST', url: '/api/events' });
    expect(req.request.serializeBody()).toContain('"startsAt":"2027-02-11T15:00:00.000Z"');
    req.flush({ ...newEvent, id: 9, registered: 0, startsAt: '2027-02-11T15:00:00.000Z' }, {
      status: 201,
      statusText: 'Created',
    });
    expect((await result).id).toBe(9);
  });

  it('uses PATCH for changes, PUT to restore and DELETE to remove', () => {
    const dto = (id: number) => ({ ...SAMPLE_EVENTS[0], id, startsAt: '2027-02-11T15:00:00.000Z' });
    api.update(1, { capacity: 60 }).subscribe();
    api.restore(SAMPLE_EVENTS[0]).subscribe();
    api.delete(3).subscribe();

    const patch = http.expectOne({ method: 'PATCH', url: '/api/events/1' });
    expect(patch.request.body).toEqual({ capacity: 60 }); // only the changed field
    patch.flush(dto(1));
    const put = http.expectOne({ method: 'PUT', url: '/api/events/1' });
    expect(put.request.body).toBe(SAMPLE_EVENTS[0]); // the whole event
    put.flush(dto(1));
    http.expectOne({ method: 'DELETE', url: '/api/events/3' }).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
  });

  it('is cold: nothing is sent until something subscribes', () => {
    const request = api.delete(3);
    http.expectNone('/api/events/3');
    request.subscribe();
    http.expectOne('/api/events/3').flush(null);
  });
});
