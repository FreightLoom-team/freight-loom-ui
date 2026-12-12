import { Component, input } from '@angular/core';
import { addIcons } from 'ionicons';
import { alertCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-error-banner',
  templateUrl: './error-banner.component.html',
  styleUrls: ['./error-banner.component.scss'],
  standalone: false,
})
export class ErrorBannerComponent {
  readonly message = input<string | null>(null);

  constructor() {
    addIcons({ alertCircleOutline });
  }
}
