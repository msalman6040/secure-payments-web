import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorMessage } from '../../core/http-error';
import { PaymentMode, PaymentResponse } from '../../core/models';
import { newIdempotencyKey, parseAmount } from '../../core/money';
import { WalletService } from '../../core/wallet.service';

const LABELS: Record<PaymentMode, { action: string; done: string }> = {
  deposit: { action: 'Add money', done: 'Deposited' },
  transfer: { action: 'Send money', done: 'Sent' },
  withdraw: { action: 'Withdraw', done: 'Withdrew' },
};

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="pay-form">
      @if (mode() === 'transfer') {
        <label>Recipient account number
          <input formControlName="toAccountNumber" placeholder="SP0000000000" autocomplete="off">
        </label>
      }
      <label>Amount (USD)
        <input formControlName="amount" inputmode="decimal" placeholder="0.00" autocomplete="off">
      </label>
      <label>Note <span class="muted">(optional)</span>
        <input formControlName="description" maxlength="140" autocomplete="off">
      </label>
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }
      @if (result(); as r) {
        <p class="success" role="status">
          {{ labels[mode()].done }} {{ r.amount | currency: 'USD' }}.
          New balance {{ r.walletBalanceAfter | currency: 'USD' }}.
          @if (r.replayed) { <span class="muted">(Already processed: original result shown, nothing charged twice.)</span> }
        </p>
      }
      <button class="primary" type="submit" [disabled]="busy()">
        {{ busy() ? 'Processing…' : labels[mode()].action }}
      </button>
    </form>
  `,
})
export class PaymentFormComponent implements OnInit {
  private readonly wallet = inject(WalletService);

  readonly mode = input.required<PaymentMode>();
  readonly completed = output<PaymentResponse>();

  protected readonly labels = LABELS;
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly result = signal<PaymentResponse | null>(null);

  /**
   * Reused if the user presses the button again for the same payment (double click, timeout, flaky network),
   * so the API treats it as a retry. Cleared as soon as the form changes or the payment succeeds.
   */
  private pendingKey: string | null = null;

  readonly form = inject(FormBuilder).nonNullable.group({
    toAccountNumber: [''],
    amount: ['', Validators.required],
    description: ['', Validators.maxLength(140)],
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.pendingKey = null;
    });
  }

  ngOnInit(): void {
    if (this.mode() === 'transfer') {
      this.form.controls.toAccountNumber.setValidators([Validators.required, Validators.pattern(/^SP\d{10}$/i)]);
      this.form.controls.toAccountNumber.updateValueAndValidity();
    }
  }

  submit(): void {
    this.error.set(null);
    this.result.set(null);
    const amount = parseAmount(this.form.controls.amount.value);
    if ('error' in amount) {
      this.error.set(amount.error);
      return;
    }
    if (this.form.invalid) {
      this.error.set(this.mode() === 'transfer'
        ? 'Enter the recipient account number (SP followed by 10 digits).'
        : 'Please check the form.');
      return;
    }
    const { toAccountNumber, description } = this.form.getRawValue();
    const body = {
      amount: amount.value,
      description: description.trim() || undefined,
      toAccountNumber: this.mode() === 'transfer' ? toAccountNumber.trim().toUpperCase() : undefined,
    };
    this.pendingKey ??= newIdempotencyKey();
    this.busy.set(true);

    this.wallet.pay(this.mode(), body, this.pendingKey).subscribe({
      next: (res) => {
        this.busy.set(false);
        this.form.reset();
        this.pendingKey = null;
        this.result.set(res);
        this.completed.emit(res);
      },
      error: (err: unknown) => {
        this.busy.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
