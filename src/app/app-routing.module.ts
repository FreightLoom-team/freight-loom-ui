import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthSuccessPage } from './auth-success/auth-success.page';
import { authGuard, guestOnlyGuard } from './guards/auth.guard';
import { HomePage } from './home/home.page';
import { SigninPage } from './signin/signin.page';
import { SignupPage } from './signup/signup.page';

const routes: Routes = [
  {
    path: 'home',
    component: HomePage,
  },
  {
    path: 'signin',
    component: SigninPage,
    canActivate: [guestOnlyGuard],
  },
  {
    path: 'signup',
    component: SignupPage,
    canActivate: [guestOnlyGuard],
  },
  {
    path: 'auth-success',
    component: AuthSuccessPage,
    canActivate: [authGuard],
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
