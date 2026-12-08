import { HttpErrorResponse } from '@angular/common/http';
import { ApiProblemDetail } from '../models/auth.model';

export class HttpErrorUtil {
  static extractMessage(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 0) {
      return 'Unable to reach the Freight Loom API. Ensure the backend server is running.';
    }

    const body = error.error as ApiProblemDetail | string | null | undefined;
    if (
      body &&
      typeof body === 'object' &&
      typeof body.detail === 'string' &&
      body.detail.trim()
    ) {
      return body.detail.trim();
    }

    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }

    if (error.status === 401) {
      return 'Invalid email or password.';
    }

    if (error.status === 403) {
      return 'Email address has not been confirmed.';
    }

    if (error.status === 409) {
      return 'An account with this email address is already registered.';
    }

    if (error.status === 400) {
      return 'Please check your input details and try again.';
    }

    if (error.status >= 500) {
      return 'Authentication service is temporarily unavailable. Please try again shortly.';
    }

    return fallback;
  }
}
