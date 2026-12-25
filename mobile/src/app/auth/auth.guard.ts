import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { map } from 'rxjs';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.accessToken()) return true;
  const router = inject(Router);
  return auth.restoreSession().pipe(map((tokens) => tokens
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })));
};
