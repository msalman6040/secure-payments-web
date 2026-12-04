import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PaymentMode, PaymentResponse, Profile, StatementLine } from './models';

const ENDPOINT: Record<PaymentMode, string> = {
  deposit: '/api/payments/deposit',
  transfer: '/api/payments/transfer',
  withdraw: '/api/payments/withdraw',
};

@Injectable({ providedIn: 'root' })
export class WalletService {
  private readonly http = inject(HttpClient);

  profile(): Observable<Profile> {
    return this.http.get<Profile>('/api/me');
  }

  statement(): Observable<StatementLine[]> {
    return this.http.get<StatementLine[]>('/api/wallet/transactions');
  }

  /** Every payment carries an Idempotency-Key so a retried request can never be applied twice. */
  pay(
    mode: PaymentMode,
    body: { amount: string; description?: string; toAccountNumber?: string },
    idempotencyKey: string,
  ): Observable<PaymentResponse> {
    const headers = new HttpHeaders({ 'Idempotency-Key': idempotencyKey });
    return this.http.post<PaymentResponse>(ENDPOINT[mode], body, { headers });
  }
}
