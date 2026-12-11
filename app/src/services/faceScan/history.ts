/**
 * The face scan's history in Progress, newest first: the scans, and the AI ratings asked for right after the relaxed
 * face ("AI rating now": no scan of their own, docs/face-rating.md). A scan's own rating shares its id and stays in its
 * row. Pure: tested.
 */
interface Dated {
  id: string;
  /** ISO timestamp. */
  takenAt: string;
}

export type HistoryRow<S extends Dated, R extends Dated> = { kind: 'scan'; item: S } | { kind: 'rating'; item: R };

export function scanHistory<S extends Dated, R extends Dated>(scans: readonly S[], ratings: readonly R[]): HistoryRow<S, R>[] {
  const scanIds = new Set(scans.map((s) => s.id));
  const rows: HistoryRow<S, R>[] = [
    ...scans.map((item) => ({ kind: 'scan' as const, item })),
    ...ratings.filter((r) => !scanIds.has(r.id)).map((item) => ({ kind: 'rating' as const, item })),
  ];
  return rows.sort((a, b) => (a.item.takenAt < b.item.takenAt ? 1 : a.item.takenAt > b.item.takenAt ? -1 : 0));
}
