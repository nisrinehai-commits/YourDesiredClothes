import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, shareReplay, tap } from 'rxjs';

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  accountId: number;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly accessToken = signal<string | null>(null);
  readonly accountId = signal<number | null>(null);
  readonly role = signal<string | null>(localStorage.getItem('ydc.role'));
  private readonly refreshKey = 'ydc.refresh-token';
  private restoreInFlight: Observable<TokenResponse | null> | null = null;

  restoreSession(): Observable<TokenResponse | null> {
    if (this.accessToken()) return of(null);
    if (this.restoreInFlight) return this.restoreInFlight;
    const refreshToken = localStorage.getItem(this.refreshKey);
    if (!refreshToken) return of(null);
    this.restoreInFlight = this.http.post<TokenResponse>('/api/v1/auth/refresh', { refreshToken }).pipe(
      tap((tokens) => this.save(tokens)),
      catchError(() => { this.clear(); return of(null); }),
      finalize(() => { this.restoreInFlight = null; }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.restoreInFlight;
  }

  hasStoredSession(): boolean { return localStorage.getItem(this.refreshKey) !== null; }

  login(email: string, password: string) {
    return this.http.post<TokenResponse>('/api/v1/auth/login', { email, password }).pipe(tap((tokens) => this.save(tokens)));
  }

  logout() {
    const refreshToken = localStorage.getItem(this.refreshKey);
    if (!refreshToken) { this.clear(); return of(void 0); }
    return this.http.post<void>('/api/v1/auth/logout', { refreshToken }).pipe(
      catchError(() => of(void 0)),
      tap(() => this.clear()),
    );
  }

  private save(tokens: TokenResponse): void {
    this.accessToken.set(tokens.accessToken);
    this.accountId.set(tokens.accountId);
    this.role.set(tokens.role);
    localStorage.setItem(this.refreshKey, tokens.refreshToken);
    localStorage.setItem('ydc.role', tokens.role);
  }

  private clear(): void {
    this.accessToken.set(null);
    this.accountId.set(null);
    this.role.set(null);
    localStorage.removeItem(this.refreshKey);
    localStorage.removeItem('ydc.role');
  }
}
