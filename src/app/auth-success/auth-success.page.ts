import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, logOutOutline } from 'ionicons/icons';
import { AuthSessionService } from '../services/auth-session.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-auth-success',
  templateUrl: './auth-success.page.html',
  styleUrls: ['./auth-success.page.scss'],
  standalone: false,
})
export class AuthSuccessPage {
  private readonly sessionService = inject(AuthSessionService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.sessionService.user;

  constructor() {
    addIcons({
      checkmarkCircleOutline,
      logOutOutline,
    });
  }

  signOut(): void {
    this.authService.signOut();
    void this.router.navigateByUrl('/signin');
  }
}
