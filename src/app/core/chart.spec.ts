import { balancePoints } from './chart';
import { StatementLine } from './models';

function line(balanceAfter: number, createdAt: string): StatementLine {
  return { transactionId: createdAt, type: 'DEPOSIT', direction: 'CREDIT', amount: 1, balanceAfter, description: null, createdAt };
}

describe('balancePoints', () => {
  it('orders points oldest to newest and scales them into the box', () => {
    const points = balancePoints(
      [line(300, '2026-12-03T12:00:00Z'), line(100, '2026-12-01T12:00:00Z'), line(200, '2026-12-02T12:00:00Z')],
      100, 50, 0,
    );
    expect(points.map((p) => p.balance)).toEqual([100, 200, 300]);
    expect(points.map((p) => p.x)).toEqual([0, 50, 100]);
    expect(points[2].y).toBe(0);
    expect(points[0].y).toBeCloseTo(50 - (100 / 300) * 50, 5);
  });

  it('handles empty and single-entry statements', () => {
    expect(balancePoints([], 100, 50)).toEqual([]);
    expect(balancePoints([line(10, '2026-12-01T00:00:00Z')], 100, 50).length).toBe(1);
  });
});
