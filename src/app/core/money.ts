/** Largest single payment the API accepts. */
export const MAX_PAYMENT = 25_000;

const AMOUNT = /^\d{1,13}(\.\d{1,2})?$/;

/**
 * Validates a user-typed amount and normalises it to a two-decimal string, which is sent to the API as-is.
 * Working with strings avoids floating-point surprises such as 0.1 + 0.2.
 */
export function parseAmount(raw: string): { value: string } | { error: string } {
  const text = raw.trim().replace(/,/g, '');
  if (!text) {
    return { error: 'Enter an amount' };
  }
  if (!AMOUNT.test(text)) {
    return { error: 'Use a number with at most 2 decimal places' };
  }
  const [whole, cents = ''] = text.split('.');
  const normalised = `${BigInt(whole)}.${cents.padEnd(2, '0')}`;
  const asCents = BigInt(normalised.replace('.', ''));
  if (asCents === 0n) {
    return { error: 'Amount must be greater than zero' };
  }
  if (asCents > BigInt(MAX_PAYMENT * 100)) {
    return { error: `The maximum per payment is $${MAX_PAYMENT.toLocaleString('en-US')}` };
  }
  return { value: normalised };
}

/**
 * A new Idempotency-Key. The same key is reused when the user retries the same payment, so the API can recognise
 * the retry and return the original result instead of charging twice.
 */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}
