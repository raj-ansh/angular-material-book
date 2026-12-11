// src/app/plants/plant-card/plant-card.harness.ts — Exercise 19-2
import {
  BaseHarnessFilters,
  ComponentHarness,
  HarnessPredicate,
} from '@angular/cdk/testing';

export interface PlantCardHarnessFilters extends BaseHarnessFilters {
  name?: string | RegExp;
}

/** Drives a PlantCard without knowing its template. */
export class PlantCardHarness extends ComponentHarness {
  static hostSelector = 'app-plant-card';

  static with(
    options: PlantCardHarnessFilters = {},
  ): HarnessPredicate<PlantCardHarness> {
    return new HarnessPredicate(PlantCardHarness, options).addOption(
      'name',
      options.name,
      (harness, name) =>
        HarnessPredicate.stringMatches(harness.getName(), name),
    );
  }

  private readonly title = this.locatorFor('.title');
  private readonly card = this.locatorFor('mat-card');
  private readonly waterButton = this.locatorFor('button.water');

  async getName(): Promise<string> {
    return (await this.title()).text();
  }

  async needsWater(): Promise<boolean> {
    return (await this.card()).hasClass('overdue');
  }

  async water(): Promise<void> {
    return (await this.waterButton()).click();
  }
}
