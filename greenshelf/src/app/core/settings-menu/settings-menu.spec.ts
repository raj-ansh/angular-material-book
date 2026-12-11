// src/app/core/settings-menu/settings-menu.spec.ts — Exercise 14-2
import { OverlayContainer } from '@angular/cdk/overlay';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { Reminders } from '../../plants/reminders';
import { mockApiTestProviders } from '../../testing/test-providers';
import { SettingsMenu } from './settings-menu';

async function openMenu() {
  localStorage.clear();
  TestBed.configureTestingModule({ providers: mockApiTestProviders() });
  const fixture = TestBed.createComponent(SettingsMenu);
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const menu = await loader.getHarness(MatMenuHarness);
  await menu.open();
  const host = async (text: RegExp) =>
    (await menu.getItems({ text }))[0].host();
  return { fixture, menu, host };
}

describe('SettingsMenu', () => {
  it('toggles reminders through a menuitemcheckbox', async () => {
    const { host, fixture } = await openMenu();
    const item = await host(/Show watering reminders/);
    expect(await item.getAttribute('role')).toBe('menuitemcheckbox');
    expect(await item.getAttribute('aria-checked')).toBe('true');
    await item.click();
    await fixture.whenStable();
    expect(TestBed.inject(Reminders).enabled()).toBe(false);
  });

  it('marks exactly one theme as checked', async () => {
    const { host, fixture } = await openMenu();
    await (await host(/Theme/)).click();
    await fixture.whenStable();
    const radios = () => [
      ...TestBed.inject(OverlayContainer)
        .getContainerElement()
        .querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
    ];
    expect(radios().map((r) => r.getAttribute('aria-checked'))).toEqual(
      ['true', 'false', 'false'],
    );
    radios()[2].click(); // Dark
    await fixture.whenStable();
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });
});
