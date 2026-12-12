import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { AuthSessionService } from '../services/auth-session.service';
import { authGuard, guestOnlyGuard } from './auth.guard';

describe('Auth Guards', () => {
  let sessionService: AuthSessionService;
  let router: Router;

  const mockRoute = { data: {} } as ActivatedRouteSnapshot;
  const mockState = { url: '/auth-success' } as RouterStateSnapshot;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    sessionService = TestBed.inject(AuthSessionService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    localStorage.clear();
  });

  function signInUser() {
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
  }

  describe('authGuard', () => {
    it('redirects unauthenticated users to /signin with returnUrl', () => {
      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      ) as UrlTree;

      expect(router.serializeUrl(result)).toBe('/signin?returnUrl=%2Fauth-success');
    });

    it('allows authenticated users', () => {
      signInUser();
      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );
      expect(result).toBe(true);
    });
  });

  describe('guestOnlyGuard', () => {
    it('allows unauthenticated users', () => {
      const result = TestBed.runInInjectionContext(() =>
        guestOnlyGuard(mockRoute, mockState),
      );
      expect(result).toBe(true);
    });

    it('redirects authenticated users to /auth-success', () => {
      signInUser();
      const result = TestBed.runInInjectionContext(() =>
        guestOnlyGuard(mockRoute, mockState),
      ) as UrlTree;
      expect(router.serializeUrl(result)).toBe('/auth-success');
    });
  });
});
