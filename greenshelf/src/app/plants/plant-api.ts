// src/app/plants/plant-api.ts — Exercises 18-1, 18-2, 18-5
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { NewPlant, Plant } from './plant.model';
import { WateringEvent, WateringPage, WateringQuery } from './watering';

export const PLANTS_URL = '/api/plants';

/** A plant as it travels in JSON: dates are ISO 8601 strings. */
export type PlantDto = Omit<Plant, 'lastWateredAt'> & {
  lastWateredAt: string;
};
export type WateringDto = Omit<WateringEvent, 'wateredAt'> & {
  wateredAt: string;
};

export function fromPlantDto(dto: PlantDto): Plant {
  return { ...dto, lastWateredAt: new Date(dto.lastWateredAt) };
}

export function toPlantDto(plant: Plant): PlantDto {
  return { ...plant, lastWateredAt: plant.lastWateredAt.toISOString() };
}

export function parsePlantList(body: unknown): Plant[] {
  return (body as PlantDto[]).map(fromPlantDto);
}

export function parseWateringPage(body: unknown): WateringPage {
  const page = body as { items: WateringDto[]; total: number };
  return {
    total: page.total,
    items: page.items.map((w) => ({
      ...w,
      wateredAt: new Date(w.wateredAt),
    })),
  };
}

export function wateringRequest(plantId: number, query: WateringQuery) {
  return {
    url: `${PLANTS_URL}/${plantId}/waterings`,
    params: {
      sort: query.sort,
      order: query.direction,
      page: query.page,
      size: query.size,
    },
  };
}

@Service()
export class PlantApi {
  private readonly http = inject(HttpClient);

  get(id: number): Observable<Plant> {
    return this.http
      .get<PlantDto>(`${PLANTS_URL}/${id}`)
      .pipe(map(fromPlantDto));
  }

  create(plant: NewPlant): Observable<Plant> {
    return this.http
      .post<PlantDto>(PLANTS_URL, plant)
      .pipe(map(fromPlantDto));
  }

  /** PUT: stores the whole plant at its id (used to undo a delete). */
  restore(plant: Plant): Observable<Plant> {
    return this.http
      .put<PlantDto>(`${PLANTS_URL}/${plant.id}`, plant)
      .pipe(map(fromPlantDto));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${PLANTS_URL}/${id}`);
  }

  /** Records a watering; the server updates the plant's lastWateredAt. */
  water(
    id: number,
    wateredAt: Date,
    amountMl: number,
  ): Observable<Plant> {
    return this.http
      .post<PlantDto>(`${PLANTS_URL}/${id}/waterings`, {
        wateredAt,
        amountMl,
      })
      .pipe(map(fromPlantDto));
  }
}
