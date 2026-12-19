import {
  HttpContextToken,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthSessionService } from '../services/auth-session.service';

export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_AUTH)) {
    return next(req);
  }

  const sessionService = inject(AuthSessionService);
  const router = inject(Router);
  const accessToken = sessionService.accessToken();
  const companyId = sessionService.user()?.companyId;
  const headers: Record<string, string> = {};

  if (accessToken && !req.headers.has('Authorization')) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  if (companyId && !req.headers.has('X-Company-Id')) {
    headers['X-Company-Id'] = companyId;
  }

  const nextReq = Object.keys(headers).length
    ? req.clone({ setHeaders: headers })
    : req;

  return next(nextReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        sessionService.clearSession();
        const currentUrl = router.url;
        if (!currentUrl.startsWith('/signin') && !currentUrl.startsWith('/signup')) {
          void router.navigate(['/signin'], {
            queryParams: { returnUrl: currentUrl || '/auth-success' },
          });
        }
      }
      return throwError(() => error);
    }),
  );
};
