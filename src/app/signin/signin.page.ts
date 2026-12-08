import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { FormValidators } from '../utils/form-validators';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.page.html',
  styleUrls: ['./signin.page.scss'],
  standalone: false,
})
export class SigninPage {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly signInForm = this.fb.nonNullable.group({
    email: [
      '',
      [
        Validators.required,
        FormValidators.nonBlank(),
        FormValidators.trimmedEmail(),
        Validators.maxLength(254),
      ],
    ],
    password: ['', [Validators.required, Validators.maxLength(72)]],
  });

  readonly isSubmitting = signal(false);
  readonly showPassword = signal(false);
  readonly serverError = signal<string | null>(null);

  constructor() {
    addIcons({
      eyeOffOutline,
      eyeOutline,
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  onSubmit(): void {
    this.serverError.set(null);

    if (this.signInForm.invalid) {
      this.signInForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.signInForm.getRawValue();
    this.isSubmitting.set(true);
    this.authService
      .signIn({
        email: email.trim().toLowerCase(),
        password,
      })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          const returnUrl = this.resolveReturnUrl() ?? '/auth-success';
          void this.router.navigateByUrl(returnUrl);
        },
        error: (err: Error) => {
          this.serverError.set(err.message);
        },
      });
  }

  private resolveReturnUrl(): string | null {
    const raw = this.route.snapshot.queryParamMap.get('returnUrl');
    if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
      return raw;
    }
    return null;
  }
}
