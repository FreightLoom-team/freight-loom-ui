import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AppModule } from '../app.module';
import { AuthService } from '../services/auth.service';
import { SigninPage } from './signin.page';

describe('SigninPage', () => {
  let component: SigninPage;
  let fixture: ComponentFixture<SigninPage>;
  let authServiceMock: { signIn: ReturnType<typeof vi.fn> };
  let router: Router;
  let returnUrlParam: string | null;

  beforeEach(async () => {
    returnUrlParam = null;
    authServiceMock = {
      signIn: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: (key: string) => (key === 'returnUrl' ? returnUrlParam : null),
              },
            },
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(SigninPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not submit when form is invalid', () => {
    component.onSubmit();
    expect(authServiceMock.signIn).not.toHaveBeenCalled();
    expect(component.signInForm.touched).toBe(true);
  });

  it('should navigate to /auth-success after sign in', () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    authServiceMock.signIn.mockReturnValue(of({}));

    component.signInForm.setValue({
      email: ' John@FreightLoom.com ',
      password: 'Password123!',
    });

    component.onSubmit();

    expect(authServiceMock.signIn).toHaveBeenCalledWith({
      email: 'john@freightloom.com',
      password: 'Password123!',
    });
    expect(navigateSpy).toHaveBeenCalledWith('/auth-success');
  });

  it('should honor safe returnUrl query parameter after sign in', () => {
    returnUrlParam = '/auth-success';
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    authServiceMock.signIn.mockReturnValue(of({}));

    component.signInForm.setValue({
      email: 'admin@freightloom.com',
      password: 'Password123!',
    });

    component.onSubmit();

    expect(navigateSpy).toHaveBeenCalledWith('/auth-success');
  });

  it('should show serverError when signIn fails', () => {
    authServiceMock.signIn.mockReturnValue(
      throwError(() => new Error('Email address has not been confirmed')),
    );

    component.signInForm.setValue({
      email: 'John@freightloom.com',
      password: 'Password123!',
    });

    component.onSubmit();
    fixture.detectChanges();

    expect(component.serverError()).toBe('Email address has not been confirmed');
    expect(fixture.nativeElement.textContent).toContain(
      'Email address has not been confirmed',
    );
  });
});
