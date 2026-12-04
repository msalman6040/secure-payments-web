import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PaymentResponse } from '../../core/models';
import { PaymentFormComponent } from './payment-form.component';

describe('PaymentFormComponent', () => {
  let backend: HttpTestingController;

  const ok = (amount: number): PaymentResponse => ({
    transactionId: 'tx-' + amount, type: 'DEPOSIT', amount, counterpartyAccount: null,
    walletBalanceAfter: amount, createdAt: '2026-12-03T00:00:00Z', replayed: false,
  });

  function create(mode: 'deposit' | 'transfer') {
    TestBed.configureTestingModule({
      imports: [PaymentFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    backend = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PaymentFormComponent);
    fixture.componentRef.setInput('mode', mode);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  afterEach(() => backend.verify());

  it('reuses the idempotency key when the same payment is retried, and uses a new one afterwards', () => {
    const form = create('deposit');
    const emitted: PaymentResponse[] = [];
    form.completed.subscribe((r) => emitted.push(r));

    form.form.controls.amount.setValue('50');
    form.submit();
    const first = backend.expectOne('/api/payments/deposit');
    const key = first.request.headers.get('Idempotency-Key');
    expect(first.request.body.amount).toBe('50.00');
    first.flush({ message: 'Try again' }, { status: 503, statusText: 'Service Unavailable' });
    expect(form.error()).toBe('Try again');

    form.submit();
    const retry = backend.expectOne('/api/payments/deposit');
    expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
    retry.flush(ok(50));
    expect(emitted.length).toBe(1);
    expect(form.result()?.amount).toBe(50);

    form.form.controls.amount.setValue('10');
    form.submit();
    const next = backend.expectOne('/api/payments/deposit');
    expect(next.request.headers.get('Idempotency-Key')).not.toBe(key);
    next.flush(ok(10));
  });

  it('validates the amount before calling the API', () => {
    const form = create('deposit');
    form.form.controls.amount.setValue('12.345');
    form.submit();
    backend.expectNone('/api/payments/deposit');
    expect(form.error()).toContain('2 decimal places');
  });

  it('requires a valid recipient for transfers', () => {
    const form = create('transfer');
    form.form.controls.amount.setValue('20');
    form.submit();
    backend.expectNone('/api/payments/transfer');
    expect(form.error()).toContain('recipient');

    form.form.controls.toAccountNumber.setValue('sp1234567890');
    form.submit();
    const req = backend.expectOne('/api/payments/transfer');
    expect(req.request.body.toAccountNumber).toBe('SP1234567890');
    req.flush({ ...ok(20), type: 'TRANSFER', counterpartyAccount: 'SP1234567890' });
  });
});
