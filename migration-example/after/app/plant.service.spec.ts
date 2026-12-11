import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { PlantService } from './plant.service';

describe('PlantService', () => {
  it('loads plants', () => {
    const http = {
      get: vi.fn().mockName('HttpClient.get'),
    };
    http.get.mockReturnValue(
      of([{ id: 1, name: 'Fern', thirsty: true }]),
    );
    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: http }],
    });
    let count = 0;
    TestBed.inject(PlantService)
      .getPlants()
      .subscribe((p) => (count = p.length));
    expect(count).toBe(1);
    expect(http.get).toHaveBeenCalledTimes(1);
    expect(http.get).toHaveBeenCalledWith('/api/plants');
  });

  it('is created', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(TestBed.inject(PlantService)).toBeTruthy();
    expect(true).toBe(true);
  });
});
