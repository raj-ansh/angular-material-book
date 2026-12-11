import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { AppComponent } from './app.component';

describe('migrated AppComponent', () => {
  it('renders plants that arrive over HTTP', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/plants')
      .flush([{ id: 1, name: 'Fern', thirsty: true }]);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(1);
  });
});
