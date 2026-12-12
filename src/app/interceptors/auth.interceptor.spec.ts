import {
  HttpClient,
  HttpContext,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { AuthSessionService } from '../services/auth-session.service';
import { SKIP_AUTH, authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let sessionService: AuthSessionService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    sessionService = TestBed.inject(AuthSessionService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should skip Authorization header when SKIP_AUTH context token is true', async () => {
    sessionService.setSessionFromSignIn({
      userId: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      accountStatus: 'ACTIVE',
      accessToken: 'jwt-123',
      refreshToken: 'ref-123',
      expiresIn: 3600,
      tokenType: 'bearer',
    });

    const promise = firstValueFrom(
      http.post('/any-public-endpoint', {}, { context: new HttpContext().set(SKIP_AUTH, true) }),
    );
    const req = httpMock.expectOne('/any-public-endpoint');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
    await promise;
  });

  it('should attach Bearer token to authenticated requests', async () => {
    sessionService.setSessionFromSignIn({
      userId: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      accountStatus: 'ACTIVE',
      accessToken: 'jwt-123',
      refreshToken: 'ref-123',
      expiresIn: 3600,
      tokenType: 'bearer',
    });

    const promise = firstValueFrom(http.get('/protected-resource'));
    const req = httpMock.expectOne('/protected-resource');
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-123');
    req.flush({});
    await promise;
  });

  it('should clear session and navigate to /signin on 401 responses', async () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    sessionService.setSessionFromSignIn({
      userId: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      accountStatus: 'ACTIVE',
      accessToken: 'expired-jwt',
      refreshToken: 'ref-123',
      expiresIn: 3600,
      tokenType: 'bearer',
    });

    const promise = firstValueFrom(http.get('/protected-resource'));
    const req = httpMock.expectOne('/protected-resource');
    req.flush({ status: 401 }, { status: 401, statusText: 'Unauthorized' });

    await expect(promise).rejects.toBeTruthy();
    expect(sessionService.isAuthenticated()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/signin'], expect.any(Object));
  });
});
