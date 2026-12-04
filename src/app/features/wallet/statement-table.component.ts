import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { StatementLine } from '../../core/models';

@Component({
  selector: 'app-statement-table',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  template: `
    @if (lines().length === 0) {
      <p class="empty">No transactions yet. Add money to get started.</p>
    } @else {
      <table class="statement">
        <thead>
          <tr><th>Date</th><th>Details</th><th class="num">Amount</th><th class="num">Balance</th></tr>
        </thead>
        <tbody>
          @for (line of lines(); track line.transactionId + line.direction) {
            <tr>
              <td class="muted">{{ line.createdAt | date: 'MMM d, h:mm a' }}</td>
              <td>
                <span [class]="'tag ' + line.type.toLowerCase()">{{ line.type }}</span>
                {{ line.description || '—' }}
              </td>
              <td class="num" [class.credit]="line.direction === 'CREDIT'" [class.debit]="line.direction === 'DEBIT'">
                {{ line.direction === 'CREDIT' ? '+' : '−' }}{{ line.amount | currency: 'USD' }}
              </td>
              <td class="num">{{ line.balanceAfter | currency: 'USD' }}</td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class StatementTableComponent {
  readonly lines = input.required<StatementLine[]>();
}
