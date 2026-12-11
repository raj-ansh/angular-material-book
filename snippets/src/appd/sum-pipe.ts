// src/appd/sum-pipe.ts — Exercise 5-5
import { Pipe, PipeTransform } from '@angular/core';

/** Adds up a list of numbers. Pure: reruns only for a new array. */
@Pipe({ name: 'sum' })
export class SumPipe implements PipeTransform {
  transform(values: readonly number[]): number {
    return values.reduce((total, n) => total + n, 0);
  }
}
