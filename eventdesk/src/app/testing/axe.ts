// src/app/testing/axe.ts
import axe from 'axe-core';

/**
 * Runs axe-core and lists each violation as "rule-id: selector", so a
 * failing test says exactly what to fix. Rules that axe could not run
 * (it reports them as errors) are listed too: a skipped rule is not a
 * pass. Use it in a real browser; jsdom has no layout, so axe misses
 * problems there.
 */
export async function axeViolations(
  context: Document | Element = document,
): Promise<string[]> {
  const result = await axe.run(context);
  const violations = result.violations.flatMap((v) =>
    v.nodes.map((node) => `${v.id}: ${node.target.join(' ')}`),
  );
  const skipped = result.incomplete
    .filter((v) => v.error)
    .map((v) => `${v.id}: not run (${v.error?.message})`);
  return [...violations, ...skipped];
}
