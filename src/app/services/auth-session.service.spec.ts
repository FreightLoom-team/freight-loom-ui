import { TestBed } from '@angular/core/testing';
import { SignInResponse, SignUpResponse } from '../models/auth.model';
import { AuthSessionService } from './auth-session.service';

function createJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.signature`;
}

describe('AuthSessionService', () => {
  let service: AuthSessionService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthSessionService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should start unauthenticated when no session is stored', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.user()).toBeNull();
    expect(service.accessToken()).toBeNull();
  });

  it('should store session from SignInResponse', () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const response: SignInResponse = {
      userId: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      accountStatus: 'ACTIVE',
      accessToken: createJwt({ sub: 'sub-1', exp: futureExp }),
      refreshToken: 'refresh-1',
      expiresIn: 3600,
      tokenType: 'bearer',
      memberships: [
        { companyId: 'company-1', companyName: 'Haul Co.', role: 'COMPANY_ADMIN' },
      ],
    };

    service.setSessionFromSignIn(response);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.user()?.email).toBe('John@freightloom.com');
    expect(service.user()?.companyId).toBe('company-1');
    expect(service.user()?.companyName).toBe('Haul Co.');
    expect(service.user()?.role).toBe('COMPANY_ADMIN');
  });

  it('should not create session from SignUpResponse when accessToken is null', () => {
    const response: SignUpResponse = {
      userId: 'user-1',
      companyId: null,
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      role: null,
      membershipStatus: null,
      accessToken: null,
      accountStatus: 'INVITED',
    };

    const result = service.setSessionFromSignUp(response);
    expect(result).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('should create session from SignUpResponse when accessToken is provided', () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const response: SignUpResponse = {
      userId: 'user-1',
      companyId: null,
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      role: null,
      membershipStatus: null,
      accessToken: createJwt({ sub: 'sub-1', exp: futureExp }),
      accountStatus: 'INVITED',
    };

    const result = service.setSessionFromSignUp(response);
    expect(result).not.toBeNull();
    expect(service.isAuthenticated()).toBe(true);
  });

  it('should clear session when token is expired', () => {
    const pastExp = Math.floor(Date.now() / 1000) - 60;
    const response: SignInResponse = {
      userId: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      accountStatus: 'ACTIVE',
      accessToken: createJwt({ sub: 'sub-1', exp: pastExp }),
      refreshToken: 'refresh-1',
      expiresIn: 3600,
      tokenType: 'bearer',
    };

    service.setSessionFromSignIn(response);

    expect(service.isAuthenticated()).toBe(false);
    expect(service.session()).toBeNull();
  });
});
