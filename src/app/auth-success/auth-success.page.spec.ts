import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AppModule } from '../app.module';
import { AuthSessionService } from '../services/auth-session.service';
import { AuthSuccessPage } from './auth-success.page';

describe('AuthSuccessPage', () => {
  let component: AuthSuccessPage;
  let fixture: ComponentFixture<AuthSuccessPage>;
  let sessionService: AuthSessionService;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [provideRouter([])],
    }).compileComponents();

    sessionService = TestBed.inject(AuthSessionService);
    sessionService.setSessionFromSignIn({
      userId: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      accountStatus: 'ACTIVE',
      accessToken: 'jwt-1',
      refreshToken: 'ref-1',
      expiresIn: 3600,
      tokenType: 'bearer',
    });

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(AuthSuccessPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should display authenticated user details and sign out cleanly', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Authentication Successful');
    expect(fixture.nativeElement.textContent).toContain('John@freightloom.com');

    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    component.signOut();

    expect(sessionService.isAuthenticated()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith('/signin');
  });
});
