import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginResponse, User } from './models';

const TOKEN_KEY = 'token';
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

export interface JwtPayload {
  sub?: string;
  email?: string;
  unique_name?: string;
  FullName?: string;
  exp?: number;
  role?: string | string[];
  [ROLE_CLAIM]?: string | string[];
  [key: string]: unknown;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  /** Currently logged-in user (null when logged out). */
  readonly currentUser = signal<User | null>(this.restoreUser());
  readonly isLoading = signal(false);

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  hasRole(role: string): boolean {
    const userRole = this.currentUser()?.role;
    if (!userRole) return false;
    return Array.isArray(userRole) ? userRole.includes(role) : userRole === role;
  }

  login(credentials: { email: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((data) => {
        if (data.token) {
          localStorage.setItem(TOKEN_KEY, data.token);
          this.currentUser.set(this.decodeToken(data.token));
        }
      }),
    );
  }

  register(payload: {
    fullName: string;
    userIdentifier: string;
    password: string;
    role: 'Student' | 'Teacher';
  }): Observable<unknown> {
    return this.http.post(`${environment.apiUrl}/auth/register`, payload);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.currentUser.set(null);
  }

  decodeToken(token: string): User | null {
    try {
      const payload = JSON.parse(atob(token.split('.')[1])) as JwtPayload;
      const role = payload[ROLE_CLAIM] ?? payload.role ?? '';
      return {
        ...payload,
        id: payload.sub ?? '',
        username: payload.FullName ?? payload.unique_name ?? payload.sub ?? payload.email ?? '',
        email: (payload.email as string) ?? '',
        role,
      };
    } catch {
      return null;
    }
  }

  private restoreUser(): User | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const user = this.decodeToken(token);
    const isExpired = user?.exp ? user.exp * 1000 < Date.now() : false;
    if (!user || isExpired) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return user;
  }
}
