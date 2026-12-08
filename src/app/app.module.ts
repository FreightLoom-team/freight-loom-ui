import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular/lazy';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthSuccessPage } from './auth-success/auth-success.page';
import { ErrorBannerComponent } from './components/error-banner/error-banner.component';
import { FieldErrorComponent } from './components/field-error/field-error.component';
import { HomePage } from './home/home.page';
import { authInterceptor } from './interceptors/auth.interceptor';
import { SigninPage } from './signin/signin.page';
import { SignupPage } from './signup/signup.page';

@NgModule({
  declarations: [
    AppComponent,
    HomePage,
    SigninPage,
    SignupPage,
    AuthSuccessPage,
    ErrorBannerComponent,
    FieldErrorComponent,
  ],
  imports: [
    BrowserModule,
    ReactiveFormsModule,
    IonicModule.forRoot(),
    AppRoutingModule,
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
