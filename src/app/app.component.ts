import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <header class="topbar">
      <span class="brand"><span class="logo">$</span> SalPay</span>
      @if (auth.isLoggedIn()) {
        <button type="button" class="link" (click)="auth.logout()">Sign out</button>
      }
    </header>
    <main class="page">
      <router-outlet />
    </main>
  `,
})
export class AppComponent {
  protected readonly auth = inject(AuthService);
}
