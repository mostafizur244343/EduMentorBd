import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

/** Redirects to /login when there is no logged-in user. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Requires the route's `data.role` (Student | Teacher | Admin). */
export const roleGuard: CanActivateFn = (route): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const role = route.data['role'] as string | undefined;
  if (!auth.isLoggedIn()) return router.createUrlTree(['/login']);
  if (role && !auth.hasRole(role)) return router.createUrlTree(['/']);
  return true;
};
