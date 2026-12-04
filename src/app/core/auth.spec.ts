import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('AuthService and authInterceptor', () => {
  let auth: AuthService;
  let http: HttpClient;
  let backend: HttpTestingController;

  const token = { accessToken: 'jwt-123', tokenType: 'Bearer', expiresAt: new Date(Date.now() + 60_000).toISOString() };

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    backend.verify();
    sessionStorage.clear();
  });

  function signIn(): void {
    auth.login('ana@example.com', 'CorrectHorse9').subscribe();
    const req = backend.expectOne('/api/auth/login');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush(token);
  }

  it('starts a session on login and keeps it in sessionStorage', () => {
    expect(auth.isLoggedIn()).toBeFalse();
    signIn();
    expect(auth.isLoggedIn()).toBeTrue();
    expect(auth.token()).toBe('jwt-123');
    expect(sessionStorage.getItem('salpay.session')).toContain('jwt-123');
  });

  it('adds the bearer token to API calls', () => {
    signIn();
    http.get('/api/me').subscribe();
    expect(backend.expectOne('/api/me').request.headers.get('Authorization')).toBe('Bearer jwt-123');
  });

  it('does not send a token when signed out', () => {
    http.get('/api/me').subscribe({ error: () => undefined });
    const req = backend.expectOne('/api/me');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush(null, { status: 401, statusText: 'Unauthorized' });
  });

  it('ends the session when the API answers 401', () => {
    signIn();
    http.get('/api/me').subscribe({ error: () => undefined });
    backend.expectOne('/api/me').flush({ message: 'expired' }, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
    expect(sessionStorage.getItem('salpay.session')).toBeNull();
  });

  it('logout clears the session', () => {
    signIn();
    auth.logout();
    expect(auth.isLoggedIn()).toBeFalse();
  });
});
