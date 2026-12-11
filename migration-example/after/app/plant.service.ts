import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Plant {
  id: number;
  name: string;
  thirsty: boolean;
}

@Injectable({ providedIn: 'root' })
export class PlantService {
  private http = inject(HttpClient);

  getPlants(): Observable<Plant[]> {
    return this.http.get<Plant[]>('/api/plants');
  }
}
