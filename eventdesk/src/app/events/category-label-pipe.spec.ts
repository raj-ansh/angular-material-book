// src/app/events/category-label-pipe.spec.ts
import { CategoryLabelPipe } from './category-label-pipe';

describe('CategoryLabelPipe', () => {
  const pipe = new CategoryLabelPipe();

  it('returns a short label by default', () => {
    expect(pipe.transform('workshop')).toBe('Workshop');
  });

  it('supports a long style', () => {
    expect(pipe.transform('talk', 'long')).toBe('Talk session');
  });
});
