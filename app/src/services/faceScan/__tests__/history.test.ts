import { scanHistory } from '../history';

const scan = (id: string, takenAt: string) => ({ id, takenAt });
const rating = (id: string, takenAt: string) => ({ id, takenAt, overall: 7 });

describe('scanHistory', () => {
  it('lists scans and ratings without a scan, newest first; a scan keeps its own rating in its row', () => {
    const rows = scanHistory(
      [scan('s2', '2026-12-08T10:00:00Z'), scan('s1', '2026-12-01T10:00:00Z')],
      [rating('r1', '2026-12-10T09:00:00Z'), rating('s2', '2026-12-08T10:01:00Z'), rating('r0', '2026-12-05T09:00:00Z')],
    );
    expect(rows.map((r) => `${r.kind}:${r.item.id}`)).toEqual(['rating:r1', 'scan:s2', 'rating:r0', 'scan:s1']);
  });

  it('is empty without scans or ratings', () => {
    expect(scanHistory([], [])).toEqual([]);
  });
});
