import { Routes } from '@angular/router';
import { authGuard } from './core/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '',
    loadComponent: () => import('./core/shell/shell').then((m) => m.Shell),
    canActivate: [authGuard],
    children: [
      {
        path: 'admin',
        canActivate: [authGuard],
        data: { role: 'Admin' },
        loadComponent: () =>
          import('./features/admin/admin-home/admin-home').then((m) => m.AdminHome),
      },
      { path: '', redirectTo: '/login', pathMatch: 'full' },
    ],
  },
];
