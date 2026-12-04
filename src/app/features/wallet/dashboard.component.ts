import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { errorMessage } from '../../core/http-error';
import { PaymentMode, Profile, StatementLine } from '../../core/models';
import { WalletService } from '../../core/wallet.service';
import { BalanceChartComponent } from './balance-chart.component';
import { PaymentFormComponent } from './payment-form.component';
import { StatementTableComponent } from './statement-table.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe, PaymentFormComponent, StatementTableComponent, BalanceChartComponent],
  template: `
    @if (loadError()) {
      <p class="error" role="alert">{{ loadError() }} <button type="button" class="link" (click)="load()">Retry</button></p>
    }
    @if (profile(); as p) {
      <section class="hero card">
        <div>
          <p class="muted">Hi {{ p.fullName }}, your balance</p>
          <p class="balance">{{ p.balance | currency: p.currency }}</p>
          <p class="muted account">
            Account <strong>{{ p.accountNumber }}</strong>
            <button type="button" class="link" (click)="copy(p.accountNumber)">{{ copied() ? 'Copied' : 'Copy' }}</button>
          </p>
        </div>
        <app-balance-chart class="hero-chart" [lines]="lines()" />
      </section>

      <div class="grid">
        <section class="card">
          <div class="tabs" role="tablist">
            @for (t of tabs; track t.mode) {
              <button type="button" role="tab" [attr.aria-selected]="tab() === t.mode"
                      [class.active]="tab() === t.mode" (click)="tab.set(t.mode)">{{ t.label }}</button>
            }
          </div>
          @switch (tab()) {
            @case ('deposit') { <app-payment-form [mode]="'deposit'" (completed)="load()" /> }
            @case ('transfer') { <app-payment-form [mode]="'transfer'" (completed)="load()" /> }
            @case ('withdraw') { <app-payment-form [mode]="'withdraw'" (completed)="load()" /> }
          }
          <p class="hint">Every payment is sent with an Idempotency-Key, so pressing the button twice can't charge you twice.</p>
        </section>

        <section class="card">
          <h2>Transactions</h2>
          <app-statement-table [lines]="lines()" />
        </section>
      </div>
    } @else if (!loadError()) {
      <p class="muted">Loading your wallet…</p>
    }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly wallet = inject(WalletService);

  readonly tabs: { mode: PaymentMode; label: string }[] = [
    { mode: 'deposit', label: 'Add money' },
    { mode: 'transfer', label: 'Send' },
    { mode: 'withdraw', label: 'Withdraw' },
  ];
  readonly tab = signal<PaymentMode>('deposit');
  readonly profile = signal<Profile | null>(null);
  readonly lines = signal<StatementLine[]>([]);
  readonly loadError = signal<string | null>(null);
  readonly copied = signal(false);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    forkJoin({ profile: this.wallet.profile(), lines: this.wallet.statement() }).subscribe({
      next: ({ profile, lines }) => {
        this.profile.set(profile);
        this.lines.set(lines);
        this.loadError.set(null);
      },
      error: (err: unknown) => this.loadError.set(errorMessage(err)),
    });
  }

  copy(accountNumber: string): void {
    navigator.clipboard?.writeText(accountNumber).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    });
  }
}
