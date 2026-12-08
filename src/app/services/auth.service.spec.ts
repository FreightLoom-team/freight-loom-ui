import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { SKIP_AUTH } from '../interceptors/auth.interceptor';
import {
  SignInRequest,
  SignInResponse,
  SignUpRequest,
  SignUpResponse,
} from '../models/auth.model';
import { AuthSessionService } from './auth-session.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let sessionService: AuthSessionService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    sessionService = TestBed.inject(AuthSessionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should post signup payload with SKIP_AUTH and return response', async () => {
    const request: SignUpRequest = {
      email: 'driver@freightloom.com',
      password: 'Password123!',
      firstName: 'John',
      lastName: 'Doe',
    };
    const mockResponse: SignUpResponse = {
      userId: '11111111-1111-1111-1111-111111111111',
      companyId: null,
      firstName: 'John',
      lastName: 'Doe',
      email: 'driver@freightloom.com',
      role: null,
      membershipStatus: null,
      accessToken: null,
      accountStatus: 'INVITED',
    };

    const resultPromise = firstValueFrom(service.signUp(request));

    const req = httpMock.expectOne('/api/v1/auth/signup');
    expect(req.request.method).toBe('POST');
    expect(req.request.context.get(SKIP_AUTH)).toBe(true);
    expect(req.request.body).toEqual(request);
    req.flush(mockResponse);

    const result = await resultPromise;
    expect(result).toEqual(mockResponse);
    expect(sessionService.isAuthenticated()).toBe(false);
  });

  it('should store session on signup when accessToken is returned', async () => {
    const request: SignUpRequest = {
      email: 'driver@freightloom.com',
      password: 'Password123!',
      firstName: 'John',
      lastName: 'Doe',
    };
    const mockResponse: SignUpResponse = {
      userId: '11111111-1111-1111-1111-111111111111',
      companyId: null,
      firstName: 'John',
      lastName: 'Doe',
      email: 'driver@freightloom.com',
      role: null,
      membershipStatus: null,
      accessToken: 'jwt-signup-token',
      accountStatus: 'INVITED',
    };

    const resultPromise = firstValueFrom(service.signUp(request));

    const req = httpMock.expectOne('/api/v1/auth/signup');
    req.flush(mockResponse);

    await resultPromise;
    expect(sessionService.isAuthenticated()).toBe(true);
    expect(sessionService.accessToken()).toBe('jwt-signup-token');
  });

  it('should post signin payload with SKIP_AUTH and persist session', async () => {
    const request: SignInRequest = {
      email: 'admin@freightloom.com',
      password: 'Password123!',
    };
    const mockResponse: SignInResponse = {
      userId: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'admin@freightloom.com',
      accountStatus: 'ACTIVE',
      accessToken: 'jwt-token',
      refreshToken: 'refresh-token',
      expiresIn: 3600,
      tokenType: 'bearer',
    };

    const resultPromise = firstValueFrom(service.signIn(request));

    const req = httpMock.expectOne('/api/v1/auth/signin');
    expect(req.request.method).toBe('POST');
    expect(req.request.context.get(SKIP_AUTH)).toBe(true);
    req.flush(mockResponse);

    const result = await resultPromise;
    expect(result).toEqual(mockResponse);
    expect(sessionService.isAuthenticated()).toBe(true);
    expect(sessionService.accessToken()).toBe('jwt-token');
  });

  it('should surface ProblemDetail detail message on 409 conflict', async () => {
    const request: SignUpRequest = {
      email: 'existing@freightloom.com',
      password: 'Password123!',
      firstName: 'John',
      lastName: 'Doe',
    };

    const resultPromise = firstValueFrom(service.signUp(request));

    const req = httpMock.expectOne('/api/v1/auth/signup');
    req.flush(
      {
        status: 409,
        title: 'Conflict',
        detail: 'Email is already registered',
      },
      { status: 409, statusText: 'Conflict' },
    );

    await expect(resultPromise).rejects.toThrow('Email is already registered');
  });

  it('should return a helpful message on network error (status 0)', async () => {
    const request: SignUpRequest = {
      email: 'driver@freightloom.com',
      password: 'Password123!',
      firstName: 'John',
      lastName: 'Doe',
    };

    const resultPromise = firstValueFrom(service.signUp(request));

    const req = httpMock.expectOne('/api/v1/auth/signup');
    req.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });

    await expect(resultPromise).rejects.toThrow(
      'Unable to reach the Freight Loom API. Ensure the backend server is running.',
    );
  });
});
