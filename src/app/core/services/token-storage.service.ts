import { Injectable } from '@angular/core';
import { User } from '../models/user.model';

const TOKEN_KEY = 'fleettrack_token';
const USER_KEY = 'fleettrack_user';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  saveSession(token: string, user: User): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw || !this.getToken()) {
      return null;
    }
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}