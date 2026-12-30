import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../../core/auth';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { Input } from '../../../shared/ui/input/input';

@Component({
  selector: 'app-login',
  imports: [Button, Card, Input],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private auth = inject(Auth);
  private router = inject(Router);

  username = signal('');
  password = signal('');
  error = signal('');
  loading = signal(false);

  onSubmit(event: Event) {
    event.preventDefault();
    this.error.set('');
    this.loading.set(true);

    this.auth.login(this.username(), this.password()).subscribe({
      next: (res) => {
        this.loading.set(false);
        const home: Record<string, string> = {
          Admin: '/admin/staff',
          Doctor: '/doctor',
          Pharmacist: '/pharmacist',
          Receptionist: '/receptionist',
          LabTechnician: '/lab',
        };
        const url = this.auth.homeUrl();
        if (url) this.router.navigateByUrl(url);
        else this.error.set(`No page set up for role: ${res.role}`);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err.status === 0 ? 'Cannot reach the server' : 'Login failed. Check your details.',
        );
      },
    });
  }
}
