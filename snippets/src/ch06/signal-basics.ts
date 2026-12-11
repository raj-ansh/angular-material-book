// src/ch06/signal-basics.ts
import { computed, linkedSignal, signal, untracked } from '@angular/core';

export interface TicketType {
  name: string;
  price: number;
}

/** A tiny model of an event's checkout, built only from signals. */
export function createCheckout(types: TicketType[]) {
  const ticketTypes = signal(types);
  const quantity = signal(1);

  // Resets to the first ticket type whenever the list of types changes,
  // but can still be set by the user in between.
  const selectedType = linkedSignal(() => ticketTypes()[0]);

  let totalRuns = 0;
  const total = computed(() => {
    totalRuns++;
    return selectedType().price * quantity();
  });

  // Reads quantity without making `summary` depend on it.
  const summary = computed(
    () => `${selectedType().name} (${untracked(quantity)} selected when last changed)`,
  );

  return {
    ticketTypes,
    quantity,
    selectedType,
    total,
    summary,
    totalRuns: () => totalRuns,
  };
}
