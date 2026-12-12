import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class FormValidators {
  static nonBlank(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (typeof value === 'string' && value.length > 0 && value.trim().length === 0) {
        return { blank: true };
      }
      return null;
    };
  }

  static trimmedEmail(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (typeof value !== 'string' || value.trim().length === 0) {
        return null;
      }
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailPattern.test(value.trim()) ? null : { email: true };
    };
  }

  static matchControl(targetControlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const targetValue = control.parent?.get(targetControlName)?.value;
      if (control.value && targetValue !== control.value) {
        return { mismatch: true };
      }
      return null;
    };
  }
}
