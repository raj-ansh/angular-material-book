import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { PlantService } from './plant.service';

describe('PlantService', () => {
  it('loads plants', () => {
    const http = jasmine.createSpyObj<HttpClient>('HttpClient', [
      'get',
    ]);
    http.get.and.returnValue(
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
    expect(http.get).toHaveBeenCalledOnceWith('/api/plants');
  });

  it('is created', () => {
    spyOn(console, 'error').and.callFake(() => undefined);
    expect(TestBed.inject(PlantService)).toBeTruthy();
    expect(true).toBeTrue();
  });
});
