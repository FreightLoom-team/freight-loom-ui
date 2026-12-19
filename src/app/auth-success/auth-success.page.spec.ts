import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { of } from 'rxjs';
import { AppModule } from '../app.module';
import { AuthSessionService } from '../services/auth-session.service';
import { OnboardingService } from '../services/onboarding.service';
import { AuthSuccessPage } from './auth-success.page';

describe('AuthSuccessPage', () => {
  let component: AuthSuccessPage;
  let fixture: ComponentFixture<AuthSuccessPage>;
  let sessionService: AuthSessionService;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [provideRouter([])],
    }).compileComponents();

    sessionService = TestBed.inject(AuthSessionService);
    sessionService.setSessionFromSignIn({
      userId: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'John@freightloom.com',
      accountStatus: 'ACTIVE',
      accessToken: 'jwt-1',
      refreshToken: 'ref-1',
      expiresIn: 3600,
      tokenType: 'bearer',
    });

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(AuthSuccessPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should display authenticated user details and sign out cleanly', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Company workspace');
    expect(fixture.nativeElement.textContent).toContain('Good to see you');
    expect(fixture.nativeElement.textContent).toContain('Create company');
    expect(component.activeTab()).toBe('create');
    expect(fixture.nativeElement.textContent).toContain('John@freightloom.com');

    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    component.signOut();

    expect(sessionService.isAuthenticated()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith('/signin');
  });

  it('should show owner management tools instead of company onboarding tabs', () => {
    sessionService.setCompanyContext('company-1', 'COMPANY_ADMIN', 'Haul Co.');
    fixture.destroy();
    fixture = TestBed.createComponent(AuthSuccessPage);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(component.activeTab()).toBe('manage');
    expect(text).toContain('Manage company');
    expect(text).toContain('Owner tools');
    expect(text).not.toContain('Create company');
    expect(text).not.toContain('Join a company');

    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Add a team member');
    expect(fixture.nativeElement.textContent).toContain('Add a truck');
    expect(fixture.nativeElement.textContent).toContain('Add a trailer');

    const onboardingService = TestBed.inject(OnboardingService);
    vi.spyOn(onboardingService, 'getCompanyFleet').mockReturnValue(of({
      company: { id: 'company-1', legalName: 'Haul Co.', displayName: 'Haul Co.' },
      drivers: [{
        id: 'driver-1',
        driverCode: 'DRV-1',
        firstName: 'Casey',
        lastName: 'Driver',
        employmentType: 'COMPANY',
        status: 'ACTIVE',
      }],
      trucks: [{
        id: 'truck-1',
        truckNumber: 'TRK-1',
        make: 'Freightliner',
        model: 'Cascadia',
        status: 'AVAILABLE',
      }],
      trailers: [{
        id: 'trailer-1',
        trailerNumber: 'TRL-1',
        trailerType: 'DRY_VAN',
        status: 'AVAILABLE',
      }],
    }));
    component.setTab('fleet');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Company assets');
    expect(fixture.nativeElement.textContent).toContain('Drivers');
    expect(fixture.nativeElement.textContent).toContain('Trucks');
    expect(fixture.nativeElement.textContent).toContain('Trailers');
    expect(fixture.nativeElement.textContent).toContain('Casey Driver');
    expect(fixture.nativeElement.textContent).toContain('TRK-1');
    expect(fixture.nativeElement.textContent).toContain('TRL-1');
  });
});
