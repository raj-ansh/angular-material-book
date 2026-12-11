// src/app/events/event-card/event-card.harness.ts
import { BaseHarnessFilters, ComponentHarness, HarnessPredicate } from '@angular/cdk/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatProgressBarHarness } from '@angular/material/progress-bar/testing';

export interface EventCardHarnessFilters extends BaseHarnessFilters {
  /** Matches the card's title, as text or a regular expression. */
  title?: string | RegExp;
}

/**
 * Tests drive <app-event-card> through this class instead of its DOM, so
 * a change to the card's template means changing one file, not every
 * test.
 */
export class EventCardHarness extends ComponentHarness {
  static hostSelector = 'app-event-card';

  static with(
    options: EventCardHarnessFilters = {},
  ): HarnessPredicate<EventCardHarness> {
    return new HarnessPredicate(EventCardHarness, options).addOption(
      'title',
      options.title,
      (harness, title) =>
        HarnessPredicate.stringMatches(harness.getTitle(), title),
    );
  }

  private readonly title = this.locatorFor('mat-card-title');
  private readonly availability = this.locatorFor('.availability');
  private readonly star = this.locatorFor(
    MatButtonHarness.with({ selector: '.favorite' }),
  );
  private readonly registerButton = this.locatorFor(
    MatButtonHarness.with({ text: 'Register' }),
  );
  private readonly occupancy = this.locatorFor(MatProgressBarHarness);

  async getTitle(): Promise<string> {
    return (await this.title()).text();
  }

  async getAvailability(): Promise<string> {
    return (await this.availability()).text();
  }

  /** Percentage of seats taken, from the card's progress bar. */
  async getPercentTaken(): Promise<number | null> {
    return (await this.occupancy()).getValue();
  }

  async isFavorite(): Promise<boolean> {
    const host = await (await this.star()).host();
    return (await host.getAttribute('aria-pressed')) === 'true';
  }

  async toggleFavorite(): Promise<void> {
    await (await this.star()).click();
  }

  async canRegister(): Promise<boolean> {
    return !(await (await this.registerButton()).isDisabled());
  }

  async register(): Promise<void> {
    await (await this.registerButton()).click();
  }
}
