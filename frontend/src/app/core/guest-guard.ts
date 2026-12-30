import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const guestGuard: CanActivateFn = () => {
  const url = inject(Auth).homeUrl();
  return url ? inject(Router).parseUrl(url) : true;
};
