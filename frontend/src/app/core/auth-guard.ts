import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const authGuard: CanActivateFn = (route) => {
  const user = inject(Auth).user();
  const router = inject(Router);
  const role = route.data['role'];

  if (!user || (role && user.role !== role)) {
    return router.parseUrl('/login');
  }
  return true;
};
