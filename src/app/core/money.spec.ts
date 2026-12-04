import { newIdempotencyKey, parseAmount } from './money';

describe('parseAmount', () => {
  it('normalises valid amounts to two decimals', () => {
    expect(parseAmount('50')).toEqual({ value: '50.00' });
    expect(parseAmount(' 1,250.5 ')).toEqual({ value: '1250.50' });
    expect(parseAmount('0.01')).toEqual({ value: '0.01' });
    expect(parseAmount('25000')).toEqual({ value: '25000.00' });
  });

  it('rejects empty, malformed, zero and over-limit amounts', () => {
    expect(parseAmount('')).toEqual({ error: 'Enter an amount' });
    expect('error' in parseAmount('12.345')).toBeTrue();
    expect('error' in parseAmount('-5')).toBeTrue();
    expect('error' in parseAmount('abc')).toBeTrue();
    expect(parseAmount('0.00')).toEqual({ error: 'Amount must be greater than zero' });
    expect('error' in parseAmount('25000.01')).toBeTrue();
  });
});

describe('newIdempotencyKey', () => {
  it('creates unique keys the API accepts', () => {
    const a = newIdempotencyKey();
    const b = newIdempotencyKey();
    expect(a).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(a).not.toEqual(b);
  });
});
