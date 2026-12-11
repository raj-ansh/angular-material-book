// src/ch15/ch15.spec.ts
import { TestBed } from '@angular/core/testing';
import { MatStepper } from '@angular/material/stepper';
import { MAT_TABS_CONFIG } from '@angular/material/tabs';
import { LazyTabs, reportRenderCount } from './lazy-tabs';
import { RegistrationWizard } from './registration-wizard';

describe('chapter 15: stepper with Signal Forms', () => {
  it('blocks a linear stepper until the step field is valid', async () => {
    const f = TestBed.createComponent(RegistrationWizard);
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    const stepper = f.debugElement.query((d) => d.name === 'mat-stepper').injector.get(MatStepper);

    el.querySelector<HTMLButtonElement>('button[matStepperNext]')!.click();
    await f.whenStable();
    expect(stepper.selectedIndex).toBe(0); // invalid: stays on step 1

    const type = (sel: string, v: string) => {
      const i = el.querySelector<HTMLInputElement>(sel)!;
      i.value = v;
      i.dispatchEvent(new Event('input'));
    };
    type('input.name', 'Ana Ruiz');
    type('input.email', 'ana@example.com');
    await f.whenStable();
    el.querySelector<HTMLButtonElement>('button[matStepperNext]')!.click();
    await f.whenStable();
    expect(stepper.selectedIndex).toBe(1);

    stepper.next(); // the optional step can be skipped
    await f.whenStable();
    expect(stepper.selectedIndex).toBe(2);
    expect(el.querySelector('.summary')?.textContent).toBe('Ana Ruiz <ana@example.com>');
  });
});

describe('chapter 15: lazy tab content', () => {
  it('renders matTabContent only when its tab is selected', async () => {
    // Tab content is attached by the tab-body transition, which jsdom never
    // runs; turn the animation off for the test, not for users.
    TestBed.configureTestingModule({
      providers: [{ provide: MAT_TABS_CONFIG, useValue: { animationDuration: '0ms' } }],
    });
    const before = reportRenderCount();
    const f = TestBed.createComponent(LazyTabs);
    await f.whenStable();
    expect(reportRenderCount()).toBe(before);
    const tabs = (f.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[1].click();
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => setTimeout(r, 20));
      await f.whenStable();
    }
    expect(f.componentInstance.selected()).toBe(1);
    expect(reportRenderCount()).toBe(before + 1);
  });
});
