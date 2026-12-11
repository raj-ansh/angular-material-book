// src/ch20/venue-photos.ts — images that load in the right order and size
import { IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

/**
 * Builds image URLs for a resizing image service: "?w=640" asks for a
 * copy 640 pixels wide. With a loader, NgOptimizedImage writes a srcset
 * so each browser downloads the smallest copy that looks sharp on its
 * screen.
 */
export function resizingLoader(config: ImageLoaderConfig): string {
  const url = `/venues/${config.src}`;
  return config.width ? `${url}?w=${config.width}` : url;
}

interface Room {
  name: string;
  photo: string;
}

@Component({
  selector: 'app-venue-photos',
  imports: [NgOptimizedImage],
  providers: [{ provide: IMAGE_LOADER, useValue: resizingLoader }],
  template: `
    <!-- The largest image in the first screenful: fetch it first. -->
    <img ngSrc="hall.jpg" width="1200" height="600" priority
         alt="The main hall, set up for a talk" />

    <ul class="rooms">
      @for (room of rooms; track room.photo) {
        <li>
          <div class="frame">
            <!-- fill: the image covers its positioned parent. -->
            <img [ngSrc]="room.photo" fill
                 sizes="(min-width: 720px) 33vw, 100vw"
                 [alt]="room.name + ', empty'" />
          </div>
          {{ room.name }}
        </li>
      }
    </ul>
  `,
  styles: `
    img[priority] { width: 100%; height: auto; }
    .rooms {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 16px;
      padding: 0;
      list-style: none;
    }
    .frame { position: relative; aspect-ratio: 3 / 2; }
    .frame img { object-fit: cover; border-radius: 8px; }
  `,
})
export class VenuePhotos {
  protected readonly rooms: Room[] = [
    { name: 'Room 2A', photo: 'room-2a.jpg' },
    { name: 'Room 4B', photo: 'room-4b.jpg' },
    { name: 'Studio', photo: 'studio.jpg' },
  ];
}
