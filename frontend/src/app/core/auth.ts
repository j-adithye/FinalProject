import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';
import { LoginResponse } from '../models/login.type';
import { API_URL } from '../env/apiurl';

@Service()
export class Auth {
  private http = inject(HttpClient);
  user = signal<LoginResponse | null>(JSON.parse(localStorage.getItem('user') ?? 'null'));

  login(username: string, password: string) {
    return this.http.post<LoginResponse>(`${API_URL}/login/`, { username, password }).pipe(
      tap((res) => {
        this.user.set(res);
        localStorage.setItem('user', JSON.stringify(res));
        console.log(res);
      }),
    );
  }

  logout() {
    this.user.set(null);
    localStorage.removeItem('user');
  }

  userId(): number {
    const part = this.user()!.access.split('.')[1];
    return Number(JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))).user_id);
  }

  homeUrl(): string | null {
    const user = this.user();
    if (!user) return null;

    const part = user.access.split('.')[1];
    const { exp } = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
    if (exp * 1000 < Date.now()) {
      this.logout();
      return null;
    }

    const home: Record<string, string> = {
      Admin: '/admin/staff',
      Doctor: '/doctor',
      Pharmacist: '/pharmacist',
      Receptionist: '/receptionist',
      LabTechnician: '/lab',
    };
    return home[user.role] ?? null;
  }
}
