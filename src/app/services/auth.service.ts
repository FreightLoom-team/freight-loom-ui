import {
  HttpClient,
  HttpContext,
  HttpErrorResponse,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { SKIP_AUTH } from '../interceptors/auth.interceptor';
import {
  SignInRequest,
  SignInResponse,
  SignUpRequest,
  SignUpResponse,
} from '../models/auth.model';
import { HttpErrorUtil } from '../utils/http-error.util';
import { AuthSessionService } from './auth-session.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly sessionService = inject(AuthSessionService);
  private readonly authBaseUrl = `${environment.apiBaseUrl}/api/v1/auth`;

  signUp(request: SignUpRequest): Observable<SignUpResponse> {
    return this.http
      .post<SignUpResponse>(`${this.authBaseUrl}/signup`, request, {
        context: new HttpContext().set(SKIP_AUTH, true),
      })
      .pipe(
        tap((response) => this.sessionService.setSessionFromSignUp(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(
            () => new Error(HttpErrorUtil.extractMessage(error, 'Sign up failed.')),
          ),
        ),
      );
  }

  signIn(request: SignInRequest): Observable<SignInResponse> {
    return this.http
      .post<SignInResponse>(`${this.authBaseUrl}/signin`, request, {
        context: new HttpContext().set(SKIP_AUTH, true),
      })
      .pipe(
        tap((response) => this.sessionService.setSessionFromSignIn(response)),
        catchError((error: HttpErrorResponse) =>
          throwError(
            () => new Error(HttpErrorUtil.extractMessage(error, 'Sign in failed.')),
          ),
        ),
      );
  }

  signOut(): void {
    this.sessionService.clearSession();
  }
}
