import { HttpClient } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';
import { TokenStorageService } from './token-storage.service';

export type PreferredLanguage = 'en' | 'es' | 'de' | 'fr' | 'pt';

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterOrganizationRequest {
  organizationName: string;
  taxId: string;
  organizationType: 'FLEET_MANAGER' | 'OWN_FLEET';
  contactEmail: string;
  phone?: string;
  password: string;
  preferredLanguage: PreferredLanguage;
  termsAccepted: boolean;
}

interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserSignal = signal<User | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);

  constructor(
    private http: HttpClient,
    private tokenStorage: TokenStorageService
  ) {}

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(tap((response) => this.setSession(response)));
  }

  registerOrganization(request: RegisterOrganizationRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/register-organization`, request)
      .pipe(tap((response) => this.setSession(response)));
  }

  logout(): void {
    this.tokenStorage.clearToken();
    this.currentUserSignal.set(null);
  }

  private setSession(response: AuthResponse): void {
    this.tokenStorage.saveToken(response.token);
    this.currentUserSignal.set(response.user);
  }
}