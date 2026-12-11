// src/appa/appa.spec.ts
import { TestBed } from '@angular/core/testing';
import { Notice } from './notice';

describe('Notice (animate.enter / animate.leave)', () => {
  it('shows the notice, and removes it after leaving', async () => {
    const fixture = TestBed.createComponent(Notice);
    const host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    host.querySelector('button')!.click();
    await fixture.whenStable();
    expect(host.querySelector('.notice')?.textContent).toContain('Watering');
    host.querySelector('button')!.click();
    await fixture.whenStable();
    expect(host.querySelector('.notice')).toBeNull();
  });
});
