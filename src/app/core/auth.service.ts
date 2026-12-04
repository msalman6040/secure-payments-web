import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { TokenResponse } from './models';

const STORAGE_KEY = 'salpay.session';

interface Session {
  token: string;
  expiresAt: number;
}

/**
 * Holds the JWT in a signal. The session lives in sessionStorage (cleared when the tab closes), and the user is
 * logged out automatically when the token expires.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly session = signal<Session | null>(AuthService.restore());
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;

  readonly token = computed(() => this.session()?.token ?? null);
  readonly isLoggedIn = computed(() => this.session() !== null);

  constructor() {
    this.scheduleExpiry();
  }

  login(email: string, password: string): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>('/api/auth/login', { email, password })
      .pipe(tap((res) => this.start(res)));
  }

  register(fullName: string, email: string, password: string): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>('/api/auth/register', { fullName, email, password })
      .pipe(tap((res) => this.start(res)));
  }

  logout(reason?: 'expired'): void {
    clearTimeout(this.expiryTimer);
    sessionStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    this.router.navigate(['/login'], reason ? { queryParams: { reason } } : {});
  }

  private start(res: TokenResponse): void {
    const session: Session = { token: res.accessToken, expiresAt: Date.parse(res.expiresAt) };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.session.set(session);
    this.scheduleExpiry();
  }

  private scheduleExpiry(): void {
    clearTimeout(this.expiryTimer);
    const current = this.session();
    if (current) {
      this.expiryTimer = setTimeout(() => this.logout('expired'), Math.max(0, current.expiresAt - Date.now()));
    }
  }

  private static restore(): Session | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      const session = raw ? (JSON.parse(raw) as Session) : null;
      return session && session.expiresAt > Date.now() ? session : null;
    } catch {
      return null;
    }
  }
}
