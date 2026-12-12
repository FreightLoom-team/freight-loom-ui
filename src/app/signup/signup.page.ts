import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  checkmarkCircleOutline,
  eyeOffOutline,
  eyeOutline,
  mailOutline,
} from 'ionicons/icons';
import { finalize } from 'rxjs';
import { SignUpRequest, SignUpResponse } from '../models/auth.model';
import { AuthService } from '../services/auth.service';
import { FormValidators } from '../utils/form-validators';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
  standalone: false,
})
export class SignupPage {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly signUpForm = this.fb.nonNullable.group({
    firstName: [
      '',
      [Validators.required, FormValidators.nonBlank(), Validators.maxLength(80)],
    ],
    lastName: [
      '',
      [Validators.required, FormValidators.nonBlank(), Validators.maxLength(80)],
    ],
    email: [
      '',
      [
        Validators.required,
        FormValidators.nonBlank(),
        FormValidators.trimmedEmail(),
        Validators.maxLength(254),
      ],
    ],
    password: [
      '',
      [Validators.required, Validators.minLength(8), Validators.maxLength(72),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/)
      ],
    ],
    confirmPassword: [
      '',
      [Validators.required, FormValidators.matchControl('password')],
    ],
  });

  readonly isSubmitting = signal(false);
  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly serverError = signal<string | null>(null);
  readonly signUpSuccess = signal<SignUpResponse | null>(null);

  constructor() {
    addIcons({
      checkmarkCircleOutline,
      eyeOffOutline,
      eyeOutline,
      mailOutline,
    });

    this.signUpForm.controls.password.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.signUpForm.controls.confirmPassword.updateValueAndValidity({
          onlySelf: true,
        });
      });
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update((visible) => !visible);
  }

  onSubmit(): void {
    this.serverError.set(null);

    if (this.signUpForm.invalid) {
      this.signUpForm.markAllAsTouched();
      return;
    }

    const { firstName, lastName, email, password } = this.signUpForm.getRawValue();
    const payload: SignUpRequest = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      password,
    };

    this.isSubmitting.set(true);
    this.authService
      .signUp(payload)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          this.signUpForm.reset();
          if (response.accessToken) {
            void this.router.navigateByUrl('/auth-success');
            return;
          }
          this.signUpSuccess.set(response);
        },
        error: (err: Error) => {
          this.serverError.set(err.message);
        },
      });
  }

  resetToForm(): void {
    this.signUpSuccess.set(null);
    this.serverError.set(null);
    this.signUpForm.reset();
  }
}
