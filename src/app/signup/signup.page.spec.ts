import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AppModule } from '../app.module';
import { SignUpResponse } from '../models/auth.model';
import { AuthService } from '../services/auth.service';
import { SignupPage } from './signup.page';

describe('SignupPage', () => {
  let component: SignupPage;
  let fixture: ComponentFixture<SignupPage>;
  let authServiceMock: { signUp: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authServiceMock = {
      signUp: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SignupPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call AuthService when form is invalid', () => {
    component.onSubmit();

    expect(authServiceMock.signUp).not.toHaveBeenCalled();
    expect(component.signUpForm.touched).toBe(true);
  });

  it('should mark controls invalid and render field errors for blank names and mismatched passwords', () => {
    component.signUpForm.setValue({
      firstName: '   ',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      password: 'Password123!',
      confirmPassword: 'DifferentPassword123!',
    });

    component.signUpForm.markAllAsTouched();
    fixture.detectChanges();

    expect(component.signUpForm.invalid).toBe(true);
    expect(component.signUpForm.controls.firstName.invalid).toBe(true);
    expect(component.signUpForm.controls.confirmPassword.invalid).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('First name is required.');
    expect(fixture.nativeElement.textContent).toContain('Passwords do not match.');
  });

  it('should enforce password min length of 8 and valid email', () => {
    component.signUpForm.setValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'not-an-email',
      password: 'short',
      confirmPassword: 'short',
    });
    component.signUpForm.markAllAsTouched();
    fixture.detectChanges();

    expect(component.signUpForm.controls.email.invalid).toBe(true);
    expect(component.signUpForm.controls.password.invalid).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Enter a valid email address.');
    expect(fixture.nativeElement.textContent).toContain(
      'Password must be at least 8 characters.',
    );
  });

  it('should trim names, lowercase email, call AuthService, and show confirmation state', () => {
    const response: SignUpResponse = {
      userId: '11111111-1111-1111-1111-111111111111',
      companyId: null,
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      role: null,
      membershipStatus: null,
      accessToken: null,
      accountStatus: 'INVITED',
    };
    authServiceMock.signUp.mockReturnValue(of(response));

    component.signUpForm.setValue({
      firstName: '  John  ',
      lastName: '  Doe  ',
      email: '  John@FreightLoom.com  ',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    component.onSubmit();
    fixture.detectChanges();

    expect(authServiceMock.signUp).toHaveBeenCalledWith({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@freightloom.com',
      password: 'Password123!',
    });

    expect(component.signUpSuccess()).toEqual(response);
    expect(component.serverError()).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Confirm your email');
    expect(fixture.nativeElement.textContent).toContain('John@freightloom.com');
  });

  it('should display serverError when signup fails', () => {
    authServiceMock.signUp.mockReturnValue(
      throwError(() => new Error('Email is already registered')),
    );

    component.signUpForm.setValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    component.onSubmit();
    fixture.detectChanges();

    expect(component.signUpSuccess()).toBeNull();
    expect(component.serverError()).toBe('Email is already registered');
    expect(fixture.nativeElement.textContent).toContain('Email is already registered');
  });

  it('should navigate to /auth-success when signup returns an accessToken', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    authServiceMock.signUp.mockReturnValue(
      of({
        userId: '11111111-1111-1111-1111-111111111111',
        companyId: null,
        firstName: 'John',
        lastName: 'Doe',
        email: 'John@freightloom.com',
        role: null,
        membershipStatus: null,
        accessToken: 'jwt-token',
        accountStatus: 'INVITED',
      }),
    );

    component.signUpForm.setValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    component.onSubmit();

    expect(navigateSpy).toHaveBeenCalledWith('/auth-success');
  });
});
