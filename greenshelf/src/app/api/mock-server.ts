// src/app/api/mock-server.ts — a fake GreenShelf server for the demo
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHeaders,
  HttpParams,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, switchMap, throwError, timer } from 'rxjs';
import { PlantDto, toPlantDto } from '../plants/plant-api';
import { samplePlants } from '../plants/sample-plants';
import {
  queryWaterings,
  WateringEvent,
  WateringSortKey,
} from '../plants/watering';
import type { MockApiOptions } from './mock-api';
import { Problem } from './problem';

interface Reply {
  status: number;
  body?: unknown;
  headers?: Record<string, string>;
}

const problem = (
  status: number,
  title: string,
  detail?: string,
): Reply => ({
  status,
  body: { status, title, detail } satisfies Problem,
});

const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

export const DUPLICATE_NAME_DETAIL =
  'Another plant in this location already has that name.';

export class MockServer {
  private plants: PlantDto[];
  private waterings: WateringEvent[] = [];

  constructor(today: Date) {
    this.plants = samplePlants(today).map(toPlantDto);
    // 12 weeks of history per plant, at its watering interval.
    let id = 1;
    for (const plant of this.plants) {
      const last = new Date(plant.lastWateredAt);
      for (let n = 0; n * plant.waterEveryDays <= 84; n++) {
        const at = new Date(last);
        at.setDate(at.getDate() - n * plant.waterEveryDays);
        this.waterings.push({
          id: id++,
          plantId: plant.id,
          wateredAt: at,
          amountMl: 150 + ((plant.id * 53 + n * 31) % 300),
        });
      }
    }
  }

  handle(
    req: HttpRequest<unknown>,
    options: MockApiOptions,
  ): Observable<HttpEvent<unknown>> {
    return timer(options.latencyMs).pipe(
      switchMap(() => {
        if (options.outage()) {
          return throwError(
            () => new HttpErrorResponse({ status: 0, url: req.url }),
          );
        }
        const reply = this.route(req);
        const init = {
          status: reply.status,
          body: reply.body ?? null,
          headers: new HttpHeaders(reply.headers ?? {}),
          url: req.urlWithParams,
        };
        return reply.status < 400
          ? of(new HttpResponse(init))
          : throwError(
              () =>
                new HttpErrorResponse({ ...init, error: init.body }),
            );
      }),
    );
  }

  private route(req: HttpRequest<unknown>): Reply {
    const [collection, idText, child] = req.url.split('/').slice(2);
    if (collection !== 'plants') return problem(404, 'Not found');
    if (idText === undefined) {
      if (req.method === 'GET') return this.list(req.params);
      if (req.method === 'POST') return this.create(json(req.body));
      return problem(405, 'Method not allowed');
    }
    const id = Number(idText);
    const plant = this.plants.find((p) => p.id === id);
    if (child === 'waterings') {
      if (!plant) return problem(404, 'Plant not found');
      if (req.method === 'GET')
        return this.listWaterings(id, req.params);
      if (req.method === 'POST')
        return this.water(plant, json(req.body));
      return problem(405, 'Method not allowed');
    }
    if (child !== undefined) return problem(404, 'Not found');
    switch (req.method) {
      case 'GET':
        return plant
          ? { status: 200, body: plant }
          : problem(404, 'Plant not found');
      case 'PUT':
        return this.put(id, json(req.body));
      case 'DELETE':
        if (!plant) return problem(404, 'Plant not found');
        this.plants = this.plants.filter((p) => p.id !== id);
        return { status: 204 };
      default:
        return problem(405, 'Method not allowed');
    }
  }

  /** GET /api/plants, or ?name=…&location=… for exact name matches. */
  private list(params: HttpParams): Reply {
    const name = params.get('name');
    const location = params.get('location');
    const body =
      name === null
        ? this.plants
        : this.plants.filter(
            (p) =>
              same(p.name, name) &&
              (location === null || p.location === location),
          );
    return { status: 200, body };
  }

  private clash(
    name: string,
    location: string,
    id?: number,
  ): Reply | null {
    const taken = this.plants.some(
      (p) =>
        p.id !== id && p.location === location && same(p.name, name),
    );
    return taken
      ? problem(409, 'Duplicate name', DUPLICATE_NAME_DETAIL)
      : null;
  }

  private create(body: Partial<PlantDto>): Reply {
    if (!body.name?.trim() || !body.location || !body.lastWateredAt) {
      return problem(
        400,
        'Invalid plant',
        'A plant needs a name and a location.',
      );
    }
    const clash = this.clash(body.name, body.location);
    if (clash) return clash;
    const id = Math.max(0, ...this.plants.map((p) => p.id)) + 1;
    const created = { ...body, id } as PlantDto;
    this.plants = [...this.plants, created];
    return {
      status: 201,
      body: created,
      headers: { Location: `/api/plants/${id}` },
    };
  }

  private put(id: number, body: Partial<PlantDto>): Reply {
    if (body.id !== id || !body.name?.trim() || !body.location) {
      return problem(
        400,
        'Invalid plant',
        'The body must be a whole plant.',
      );
    }
    const clash = this.clash(body.name, body.location, id);
    if (clash) return clash;
    const plant = body as PlantDto;
    this.plants = [
      ...this.plants.filter((p) => p.id !== id),
      plant,
    ].sort((a, b) => a.id - b.id);
    return { status: 200, body: plant };
  }

  private water(
    plant: PlantDto,
    body: { wateredAt?: string; amountMl?: number },
  ): Reply {
    if (!body.wateredAt || !(Number(body.amountMl) > 0)) {
      return problem(
        400,
        'Invalid watering',
        'Give a time and an amount.',
      );
    }
    const wateredAt = new Date(body.wateredAt);
    const id = Math.max(0, ...this.waterings.map((w) => w.id)) + 1;
    this.waterings.push({
      id,
      plantId: plant.id,
      wateredAt,
      amountMl: Number(body.amountMl),
    });
    const updated = {
      ...plant,
      lastWateredAt: wateredAt.toISOString(),
    };
    this.plants = this.plants.map((p) =>
      p.id === plant.id ? updated : p,
    );
    return { status: 201, body: updated };
  }

  /** GET /api/plants/:id/waterings?sort=&order=&page=&size= */
  private listWaterings(id: number, params: HttpParams): Reply {
    const order = params.get('order');
    const page = queryWaterings(
      this.waterings.filter((w) => w.plantId === id),
      {
        sort:
          (params.get('sort') as WateringSortKey | null) ?? 'wateredAt',
        direction: order === 'asc' || order === 'desc' ? order : '',
        page: Number(params.get('page') ?? 0),
        size: Number(params.get('size') ?? 10),
      },
    );
    return {
      status: 200,
      body: {
        total: page.total,
        items: page.items.map((w) => ({
          ...w,
          wateredAt: w.wateredAt.toISOString(),
        })),
      },
    };
  }
}

/** The body as a real server would see it: JSON, with dates as strings. */
function json<T>(body: unknown): Partial<T> {
  const text =
    typeof body === 'string' ? body : JSON.stringify(body ?? {});
  return JSON.parse(text) as Partial<T>;
}
