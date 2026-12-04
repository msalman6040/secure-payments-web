import { CurrencyPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { balancePoints } from '../../core/chart';
import { StatementLine } from '../../core/models';

const WIDTH = 600;
const HEIGHT = 140;

/** Balance over time as a lightweight SVG line chart, without a charting library. */
@Component({
  selector: 'app-balance-chart',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    @if (points().length > 1) {
      <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" class="chart" role="img"
           [attr.aria-label]="'Balance history, now ' + (latest() | currency: 'USD')">
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4f46e5" stop-opacity="0.25" />
            <stop offset="100%" stop-color="#4f46e5" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path [attr.d]="area()" fill="url(#fill)" />
        <polyline [attr.points]="line()" fill="none" stroke="#4f46e5" stroke-width="2.5"
                  stroke-linejoin="round" stroke-linecap="round" />
        @for (p of points(); track p.at + p.x) {
          <circle [attr.cx]="p.x" [attr.cy]="p.y" r="3" fill="#4f46e5">
            <title>{{ p.balance | currency: 'USD' }}</title>
          </circle>
        }
      </svg>
    } @else {
      <p class="empty">Your balance history appears after a couple of transactions.</p>
    }
  `,
})
export class BalanceChartComponent {
  readonly lines = input.required<StatementLine[]>();

  protected readonly width = WIDTH;
  protected readonly height = HEIGHT;
  protected readonly points = computed(() => balancePoints(this.lines(), WIDTH, HEIGHT));
  protected readonly line = computed(() => this.points().map((p) => `${p.x},${p.y}`).join(' '));
  protected readonly latest = computed(() => this.points().at(-1)?.balance ?? 0);
  protected readonly area = computed(() => {
    const pts = this.points();
    if (pts.length < 2) {
      return '';
    }
    const first = pts[0];
    const last = pts[pts.length - 1];
    return `M${first.x},${HEIGHT} L${pts.map((p) => `${p.x},${p.y}`).join(' L')} L${last.x},${HEIGHT} Z`;
  });
}
