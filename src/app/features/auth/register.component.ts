import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/http-error';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-card">
      <h1>Create your wallet</h1>
      <p class="muted">You get a wallet with its own account number.</p>
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label>Full name
          <input formControlName="fullName" autocomplete="name">
        </label>
        <label>Email
          <input type="email" formControlName="email" autocomplete="email">
        </label>
        <label>Password <span class="muted">(10–72 characters)</span>
          <input type="password" formControlName="password" autocomplete="new-password">
        </label>
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <p class="error">Use 10 to 72 characters.</p>
        }
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        <button class="primary" type="submit" [disabled]="form.invalid || busy()">
          {{ busy() ? 'Creating…' : 'Create account' }}
        </button>
      </form>
      <p class="muted">Already registered? <a routerLink="/login">Sign in</a></p>
    </section>
  `,
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = inject(FormBuilder).nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(72)]],
  });

  submit(): void {
    if (this.form.invalid) {
      return;
    }
    this.busy.set(true);
    this.error.set(null);
    const { fullName, email, password } = this.form.getRawValue();
    this.auth.register(fullName.trim(), email.trim(), password).subscribe({
      next: () => this.router.navigate(['/wallet']),
      error: (err: unknown) => {
        this.error.set(errorMessage(err));
        this.busy.set(false);
      },
    });
  }
}
