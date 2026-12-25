import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, of, tap } from 'rxjs';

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
  private readonly refreshKey = 'ydc.refresh-token';

  restoreSession(): void {
    const refreshToken = localStorage.getItem(this.refreshKey);
    if (!refreshToken) return;
    this.http.post<TokenResponse>('/api/v1/auth/refresh', { refreshToken }).pipe(
      tap((tokens) => this.save(tokens)),
      catchError(() => { this.clear(); return of(null); }),
    ).subscribe();
  }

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
    localStorage.setItem(this.refreshKey, tokens.refreshToken);
  }

  private clear(): void {
    this.accessToken.set(null);
    this.accountId.set(null);
    localStorage.removeItem(this.refreshKey);
  }
}
