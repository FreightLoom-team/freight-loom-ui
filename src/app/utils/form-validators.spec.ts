import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidators } from './form-validators';

describe('FormValidators', () => {
  it('nonBlank rejects whitespace-only strings while allowing empty or real text', () => {
    const validator = FormValidators.nonBlank();
    expect(validator(new FormControl(''))).toBeNull();
    expect(validator(new FormControl('John'))).toBeNull();
    expect(validator(new FormControl('   '))).toEqual({ blank: true });
  });

  it('trimmedEmail accepts valid emails with surrounding spaces', () => {
    const validator = FormValidators.trimmedEmail();
    expect(validator(new FormControl('  user@freightloom.com  '))).toBeNull();
    expect(validator(new FormControl('invalid-email'))).toEqual({ email: true });
  });

  it('matchControl sets mismatch error directly on the confirm control', () => {
    const group = new FormGroup({
      password: new FormControl('Password123!', Validators.required),
      confirmPassword: new FormControl('Different123!', [
        Validators.required,
        FormValidators.matchControl('password'),
      ]),
    });
    group.controls.confirmPassword.updateValueAndValidity();

    expect(group.controls.confirmPassword.invalid).toBe(true);
    expect(group.controls.confirmPassword.hasError('mismatch')).toBe(true);

    group.controls.confirmPassword.setValue('Password123!');
    expect(group.controls.confirmPassword.valid).toBe(true);
  });
});
