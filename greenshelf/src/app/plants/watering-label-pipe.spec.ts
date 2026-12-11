// src/app/plants/watering-label-pipe.spec.ts
import { WateringLabelPipe } from './watering-label-pipe';

describe('WateringLabelPipe', () => {
  const pipe = new WateringLabelPipe();

  it.each([
    [0, 'today'],
    [1, 'tomorrow'],
    [5, 'in 5 days'],
    [-1, '1 day overdue'],
    [-3, '3 days overdue'],
  ])('%i → %s', (days, label) => {
    expect(pipe.transform(days)).toBe(label);
  });
});
