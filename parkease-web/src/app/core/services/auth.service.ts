import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/models';

const API = 'http://localhost:8080/api/v1/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(null);
  private _token = signal<string | null>(null);

  user = computed(() => this._user());
  token = computed(() => this._token());
  isLoggedIn = computed(() => !!this._token());
  isAdmin = computed(() => this._user()?.role === 'ADMIN');
  isManager = computed(() => this._user()?.role === 'LOT_MANAGER');

  constructor(private http: HttpClient, private router: Router) {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const token = localStorage.getItem('parkease_token');
    const user  = localStorage.getItem('parkease_user');
    if (token && user) {
      this._token.set(token);
      this._user.set(JSON.parse(user));
    }
  }

  register(req: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    role: string;
    vehiclePlate?: string;
  }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/register`, req).pipe(
      tap(res => this.handleAuth(res))
    );
  }

  login(req: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API}/login`, req).pipe(
      tap(res => this.handleAuth(res))
    );
  }

  logout(): void {
    this.http.post(`${API}/logout`, {}).subscribe();
    localStorage.removeItem('parkease_token');
    localStorage.removeItem('parkease_refresh');
    localStorage.removeItem('parkease_user');
    this._token.set(null);
    this._user.set(null);
    this.router.navigate(['/auth/login']);
  }

  storeOAuth2Session(accessToken: string, refreshToken: string): void {
    localStorage.setItem('parkease_token', accessToken);
    localStorage.setItem('parkease_refresh', refreshToken);
    this._token.set(accessToken);
    this.getProfile().subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (e) => {
        console.error('Failed to load profile after OAuth', e);
        this.router.navigate(['/auth/login']);
      }
    });
  }

  getProfile(): Observable<User> {
    return this.http.get<any>(`${API}/profile`).pipe(
      tap(res => {
        const u: User = { ...res, name: res.fullName || res.name || '' };
        this._user.set(u);
        localStorage.setItem('parkease_user', JSON.stringify(u));
      })
    );
  }

  updateProfile(data: any): Observable<User> {
    const req = { ...data };
    if (req.name) {
      req.fullName = req.name;
      delete req.name;
    }
    return this.http.put<any>(`${API}/profile`, req).pipe(
      tap(res => {
        const u: User = { ...res, name: res.fullName || res.name || '' };
        this._user.set(u);
        localStorage.setItem('parkease_user', JSON.stringify(u));
      })
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refresh = localStorage.getItem('parkease_refresh') || '';
    return this.http.post<AuthResponse>(`${API}/refresh`, { refreshToken: refresh }).pipe(
      tap(res => this.handleAuth(res))
    );
  }

  private handleAuth(res: AuthResponse) {
    localStorage.setItem('parkease_token', res.accessToken);
    localStorage.setItem('parkease_refresh', res.refreshToken);
    const user: User = {
      userId: res.userId,
      name: res.fullName || '',
      email: res.email,
      role: res.role
    };
    localStorage.setItem('parkease_user', JSON.stringify(user));
    this._token.set(res.accessToken);
    this._user.set(user);
  }
}
