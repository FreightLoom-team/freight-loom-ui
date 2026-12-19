import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  briefcaseOutline,
  businessOutline,
  notificationsOutline,
  peopleOutline,
  logOutOutline,
  searchOutline,
  addCircleOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
} from 'ionicons/icons';
import { AuthSessionService } from '../services/auth-session.service';
import { AuthService } from '../services/auth.service';
import { OnboardingService } from '../services/onboarding.service';
import {
  ApplicationType,
  CompanyMemberCreateRequest,
  CompanyApplicationResponse,
  CompanyFleet,
  CompanySearchResponse,
  InAppNotification,
} from '../models/onboarding.model';
import { HttpErrorResponse } from '@angular/common/http';
import { CompanyMembershipSummary } from '../models/auth.model';

@Component({
  selector: 'app-auth-success',
  templateUrl: './auth-success.page.html',
  styleUrls: ['./auth-success.page.scss'],
  standalone: false,
})
export class AuthSuccessPage {
  private readonly sessionService = inject(AuthSessionService);
  private readonly authService = inject(AuthService);
  private readonly onboardingService = inject(OnboardingService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly user = this.sessionService.user;
  readonly activeTab = signal(this.getDefaultTab());
  loading = false;
  message = '';
  errorMessage = '';
  companies: CompanySearchResponse[] = [];
  applications: CompanyApplicationResponse[] = [];
  companyFleet: CompanyFleet | null = null;
  notifications: InAppNotification[] = [];
  selectedCompany: CompanySearchResponse | null = null;
  applicationType: ApplicationType = 'DRIVER';

  readonly companyForm = this.formBuilder.nonNullable.group({
    legalName: ['', [Validators.required, Validators.maxLength(200)]],
    displayName: ['', [Validators.required, Validators.maxLength(160)]],
    taxIdentifier: '',
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    website: '',
    addressLine1: ['', Validators.required],
    addressLine2: '',
    city: ['', Validators.required],
    stateProvince: ['', Validators.required],
    postalCode: ['', Validators.required],
    countryCode: ['US', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
    timeZone: ['America/Los_Angeles', Validators.required],
  });

  readonly searchForm = this.formBuilder.nonNullable.group({
    companyName: ['', Validators.required],
    stateProvince: ['', Validators.required],
  });

  readonly applicationForm = this.formBuilder.nonNullable.group({
    driverCode: ['', Validators.required],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    phone: '',
    email: '',
    licenseNumber: '',
    licenseState: '',
    licenseCountry: 'US',
    licenseExpiryDate: '',
    dateOfBirth: '',
    dispatcherPhone: '',
    truckNumber: '',
    vin: '',
    make: '',
    model: '',
    modelYear: 2026,
    licensePlate: '',
    plateState: '',
    truckType: 'TRACTOR',
    capacityLbs: 45000,
  });

  memberType: ApplicationType = 'DRIVER';

  readonly memberForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    phone: '',
    driverCode: '',
    licenseNumber: '',
    licenseState: '',
    licenseCountry: 'US',
    licenseExpiryDate: '',
    dateOfBirth: '',
    emergencyContact: '',
    emergencyPhone: '',
    truckNumber: '',
    vin: '',
    make: '',
    model: '',
    modelYear: 2026,
    licensePlate: '',
    plateState: '',
    truckType: 'TRACTOR',
    capacityLbs: 45000,
  });

  readonly truckForm = this.formBuilder.nonNullable.group({
    truckNumber: ['', Validators.required],
    vin: '',
    make: '',
    model: '',
    modelYear: 2026,
    licensePlate: '',
    plateState: '',
    truckType: 'TRACTOR',
    capacityLbs: 45000,
  });

  readonly trailerForm = this.formBuilder.nonNullable.group({
    trailerNumber: ['', Validators.required],
    vin: '',
    trailerType: 'DRY_VAN',
    licensePlate: '',
    plateState: '',
    capacityLbs: 45000,
  });

  constructor() {
    addIcons({
      briefcaseOutline,
      businessOutline,
      notificationsOutline,
      peopleOutline,
      logOutOutline,
      searchOutline,
      addCircleOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
    });
    this.activeTab.set(this.getDefaultTab());
    this.loadNotifications();
  }

  createCompany(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.clearFeedback();
    this.onboardingService.createCompany(this.companyForm.getRawValue()).subscribe({
      next: (company) => {
        this.loading = false;
        this.sessionService.setCompanyContext(
          company.companyId,
          company.role,
          company.companyName,
        );
        this.activeTab.set('manage');
        this.message = `${company.companyName} was created successfully.`;
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  searchCompanies(): void {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.clearFeedback();
    const value = this.searchForm.getRawValue();
    this.onboardingService.searchCompanies(value.companyName, value.stateProvince).subscribe({
      next: (companies) => {
        this.loading = false;
        this.companies = companies;
        if (!companies.length) {
          this.message = 'No active companies matched that search.';
        }
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  createCompanyMember(): void {
    if (!this.isCompanyAdmin) {
      this.errorMessage = 'Only the company owner can add members.';
      return;
    }

    const form = this.memberForm;
    const value = form.getRawValue();
    if (form.controls.email.invalid || !value.firstName.trim() || !value.lastName.trim()) {
      form.markAllAsTouched();
      return;
    }
    if (this.memberType !== 'DISPATCHER' && !value.driverCode.trim()) {
      this.errorMessage = 'Enter a driver code to create a driver or contractor.';
      return;
    }
    if (this.memberType === 'CONTRACTOR' && !value.truckNumber.trim()) {
      this.errorMessage = 'Enter a truck number for the contractor truck.';
      return;
    }

    const request: CompanyMemberCreateRequest = {
      memberType: this.memberType,
      email: value.email,
      firstName: value.firstName,
      lastName: value.lastName,
      phone: value.phone || undefined,
    };
    if (this.memberType !== 'DISPATCHER') {
      request.driver = {
        driverCode: value.driverCode,
        firstName: value.firstName,
        lastName: value.lastName,
        phone: value.phone || undefined,
        email: value.email,
        licenseNumber: value.licenseNumber || undefined,
        licenseState: value.licenseState || undefined,
        licenseCountry: value.licenseCountry || undefined,
        licenseExpiryDate: value.licenseExpiryDate || undefined,
        dateOfBirth: value.dateOfBirth || undefined,
        emergencyContact: value.emergencyContact || undefined,
        emergencyPhone: value.emergencyPhone || undefined,
      };
      if (this.memberType === 'CONTRACTOR') {
        request.truck = {
          truckNumber: value.truckNumber,
          vin: value.vin || undefined,
          make: value.make || undefined,
          model: value.model || undefined,
          modelYear: value.modelYear,
          licensePlate: value.licensePlate || undefined,
          plateState: value.plateState || undefined,
          truckType: value.truckType || undefined,
          capacityLbs: value.capacityLbs,
        };
      }
    }

    this.submitManagementRequest(
      this.onboardingService.createCompanyMember(request),
      this.memberType === 'DISPATCHER'
        ? 'Dispatcher added/invited successfully.'
        : this.memberType === 'CONTRACTOR'
          ? 'Contractor and owner-operated truck added/invited successfully.'
          : 'Driver added/invited successfully.',
      () => form.reset({
        email: '',
        firstName: '',
        lastName: '',
        phone: '',
        driverCode: '',
        licenseNumber: '',
        licenseState: '',
        licenseCountry: 'US',
        licenseExpiryDate: '',
        dateOfBirth: '',
        emergencyContact: '',
        emergencyPhone: '',
        truckNumber: '',
        vin: '',
        make: '',
        model: '',
        modelYear: 2026,
        licensePlate: '',
        plateState: '',
        truckType: 'TRACTOR',
        capacityLbs: 45000,
      }),
    );
  }

  createTruck(): void {
    if (!this.isCompanyAdmin) {
      this.errorMessage = 'Only the company owner can add trucks.';
      return;
    }
    if (this.truckForm.invalid) {
      this.truckForm.markAllAsTouched();
      return;
    }
    this.submitManagementRequest(
      this.onboardingService.createTruck(this.truckForm.getRawValue()),
      'Truck added to the company fleet.',
      () => this.truckForm.reset({
        truckNumber: '',
        vin: '',
        make: '',
        model: '',
        modelYear: 2026,
        licensePlate: '',
        plateState: '',
        truckType: 'TRACTOR',
        capacityLbs: 45000,
      }),
    );
  }

  createTrailer(): void {
    if (!this.isCompanyAdmin) {
      this.errorMessage = 'Only the company owner can add trailers.';
      return;
    }
    if (this.trailerForm.invalid) {
      this.trailerForm.markAllAsTouched();
      return;
    }
    this.submitManagementRequest(
      this.onboardingService.createTrailer(this.trailerForm.getRawValue()),
      'Trailer added to the company fleet.',
      () => this.trailerForm.reset({
        trailerNumber: '',
        vin: '',
        trailerType: 'DRY_VAN',
        licensePlate: '',
        plateState: '',
        capacityLbs: 45000,
      }),
    );
  }

  selectCompany(company: CompanySearchResponse): void {
    this.selectedCompany = company;
    this.applicationType = 'DRIVER';
  }

  submitApplication(): void {
    if (!this.selectedCompany) {
      this.errorMessage = 'Search for and select a company first.';
      return;
    }
    if (this.applicationType !== 'DISPATCHER' && this.applicationForm.invalid) {
      this.applicationForm.markAllAsTouched();
      return;
    }

    const value = this.applicationForm.getRawValue();
    const request: any = {
      companyId: this.selectedCompany.companyId,
      applicationType: this.applicationType,
    };
    if (this.applicationType === 'DISPATCHER') {
      request.dispatcherPhone = value.dispatcherPhone || undefined;
    } else {
      request.driver = {
        driverCode: value.driverCode,
        firstName: value.firstName,
        lastName: value.lastName,
        phone: value.phone || undefined,
        email: value.email || undefined,
        licenseNumber: value.licenseNumber || undefined,
        licenseState: value.licenseState || undefined,
        licenseCountry: value.licenseCountry || undefined,
        licenseExpiryDate: value.licenseExpiryDate || undefined,
        dateOfBirth: value.dateOfBirth || undefined,
      };
      if (this.applicationType === 'CONTRACTOR') {
        request.truck = {
          truckNumber: value.truckNumber,
          vin: value.vin,
          make: value.make,
          model: value.model,
          modelYear: value.modelYear,
          licensePlate: value.licensePlate,
          plateState: value.plateState,
          truckType: value.truckType,
          capacityLbs: value.capacityLbs,
        };
      }
    }

    this.loading = true;
    this.clearFeedback();
    this.onboardingService.submitApplication(request).subscribe({
      next: () => {
        this.loading = false;
        this.message = 'Application submitted successfully and is awaiting review.';
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  loadApplications(): void {
    if (!this.user()?.companyId) {
      this.errorMessage = 'Create or join a company to review applications.';
      return;
    }
    this.loading = true;
    this.clearFeedback();
    this.onboardingService.listPendingApplications().subscribe({
      next: (applications) => {
        this.loading = false;
        this.applications = applications;
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  loadFleet(): void {
    const companyName = this.user()?.companyName;
    if (!this.hasCompany || !companyName) {
      this.errorMessage = 'Select a company workspace to view its fleet.';
      return;
    }

    this.loading = true;
    this.clearFeedback();
    this.onboardingService.getCompanyFleet(companyName).subscribe({
      next: (fleet) => {
        this.companyFleet = fleet;
        this.loading = false;
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  reviewApplication(applicationId: string, approve: boolean): void {
    this.loading = true;
    this.clearFeedback();
    const action = approve
      ? this.onboardingService.approveApplication(applicationId)
      : this.onboardingService.rejectApplication(applicationId);
    action.subscribe({
      next: () => {
        this.loading = false;
        this.applications = this.applications.filter((item) => item.applicationId !== applicationId);
        this.message = approve ? 'Application approved.' : 'Application rejected.';
        this.loadNotifications();
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  loadNotifications(): void {
    this.onboardingService.listNotifications().subscribe({
      next: (notifications) => {
        this.notifications = notifications;
      },
      error: () => {
        this.notifications = [];
      },
    });
  }

  markRead(notification: InAppNotification): void {
    if (notification.readAt) {
      return;
    }
    this.onboardingService.markNotificationRead(notification.notificationId).subscribe({
      next: (updated) => {
        this.notifications = this.notifications.map((item) =>
          item.notificationId === updated.notificationId ? updated : item,
        );
      },
    });
  }

  setTab(tab: string): void {
    this.activeTab.set(tab);
    this.clearFeedback();
    if (tab === 'fleet') {
      this.loadFleet();
    }
    if (tab === 'review') {
      this.loadApplications();
    }
    if (tab === 'notifications') {
      this.loadNotifications();
    }
  }

  selectMembership(membership: CompanyMembershipSummary): void {
    this.sessionService.setCompanyContext(
      membership.companyId,
      membership.role,
      membership.companyName,
    );
    this.activeTab.set('overview');
    this.clearFeedback();
  }

  private clearFeedback(): void {
    this.message = '';
    this.errorMessage = '';
  }

  private submitManagementRequest(
    request: import('rxjs').Observable<unknown>,
    successMessage: string,
    onSuccess?: () => void,
  ): void {
    this.loading = true;
    this.clearFeedback();
    request.subscribe({
      next: () => {
        this.loading = false;
        this.message = successMessage;
        onSuccess?.();
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  private handleError(error: unknown): void {
    this.loading = false;
    if (error instanceof HttpErrorResponse) {
      this.errorMessage =
        (error.error?.detail as string) ||
        (error.error?.message as string) ||
        'The request could not be completed.';
      return;
    }
    this.errorMessage = 'The request could not be completed.';
  }

  signOut(): void {
    this.authService.signOut();
    void this.router.navigateByUrl('/signin');
  }

  get isCompanyAdmin(): boolean {
    return this.user()?.role === 'COMPANY_ADMIN';
  }

  get hasCompany(): boolean {
    return Boolean(this.user()?.companyId);
  }

  private getDefaultTab(): string {
    const user = this.user();
    if (user?.role === 'COMPANY_ADMIN') {
      return 'manage';
    }
    return user?.companyId ? 'overview' : 'create';
  }
}
