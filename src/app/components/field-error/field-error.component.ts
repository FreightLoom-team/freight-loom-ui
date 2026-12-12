import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-field-error',
  templateUrl: './field-error.component.html',
  styleUrls: ['./field-error.component.scss'],
  standalone: false,
})
export class FieldErrorComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly control = input.required<AbstractControl>();
  readonly label = input<string>('Field');
  readonly mismatchMessage = input<string>('Values do not match.');
  readonly hint = input<string | null>(null);

  ngOnInit(): void {
    this.control()
      .events.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }

  get showError(): boolean {
    const ctrl = this.control();
    return ctrl.invalid && ctrl.touched;
  }

}
