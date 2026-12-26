/** Splits tiles into rows of two, with three in the last row when their number is odd (7 → 2, 2, 3). */
export function tileRows<T>(items: readonly T[]): T[][] {
  const rows: T[][] = [];
  let at = 0;
  while (items.length - at > 3) {
    rows.push(items.slice(at, at + 2));
    at += 2;
  }
  if (at < items.length) rows.push(items.slice(at));
  return rows;
}
