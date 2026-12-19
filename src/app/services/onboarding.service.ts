import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CompanyApplicationRequest,
  CompanyApplicationResponse,
  CompanyFleet,
  CompanyMemberCreateRequest,
  CompanyMemberCreateResponse,
  CompanyOnboardingResponse,
  CompanySearchResponse,
  CreateCompanyRequest,
  CreateTrailerRequest,
  CreateTruckRequest,
  InAppNotification,
} from '../models/onboarding.model';

@Injectable({ providedIn: 'root' })
export class OnboardingService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  createCompany(request: CreateCompanyRequest): Observable<CompanyOnboardingResponse> {
    return this.http.post<CompanyOnboardingResponse>(`${this.apiBaseUrl}/api/v1/companies`, request);
  }

  createCompanyMember(request: CompanyMemberCreateRequest): Observable<CompanyMemberCreateResponse> {
    return this.http.post<CompanyMemberCreateResponse>(
      `${this.apiBaseUrl}/api/v1/company-admin/members`,
      request,
    );
  }

  createTruck(request: CreateTruckRequest): Observable<unknown> {
    return this.http.post(`${this.apiBaseUrl}/api/v1/trucks`, request);
  }

  createTrailer(request: CreateTrailerRequest): Observable<unknown> {
    return this.http.post(`${this.apiBaseUrl}/api/v1/trailers`, request);
  }

  getCompanyFleet(companyName: string): Observable<CompanyFleet> {
    const params = new HttpParams().set('companyName', companyName);
    return this.http.get<CompanyFleet>(`${this.apiBaseUrl}/api/v1/companies/fleet`, { params });
  }

  searchCompanies(companyName: string, stateProvince: string): Observable<CompanySearchResponse[]> {
    const params = new HttpParams().set('companyName', companyName).set('stateProvince', stateProvince);
    return this.http.get<CompanySearchResponse[]>(`${this.apiBaseUrl}/api/v1/companies/search`, { params });
  }

  submitApplication(request: CompanyApplicationRequest): Observable<CompanyApplicationResponse> {
    return this.http.post<CompanyApplicationResponse>(
      `${this.apiBaseUrl}/api/v1/company-onboarding/applications`,
      request,
    );
  }

  listPendingApplications(): Observable<CompanyApplicationResponse[]> {
    return this.http.get<CompanyApplicationResponse[]>(
      `${this.apiBaseUrl}/api/v1/company-onboarding/applications/pending`,
    );
  }

  approveApplication(applicationId: string): Observable<CompanyApplicationResponse> {
    return this.http.patch<CompanyApplicationResponse>(
      `${this.apiBaseUrl}/api/v1/company-onboarding/applications/${applicationId}/approve`,
      {},
    );
  }

  rejectApplication(applicationId: string): Observable<CompanyApplicationResponse> {
    return this.http.patch<CompanyApplicationResponse>(
      `${this.apiBaseUrl}/api/v1/company-onboarding/applications/${applicationId}/reject`,
      {},
    );
  }

  listNotifications(): Observable<InAppNotification[]> {
    return this.http.get<InAppNotification[]>(`${this.apiBaseUrl}/api/v1/notifications`);
  }

  markNotificationRead(notificationId: string): Observable<InAppNotification> {
    return this.http.patch<InAppNotification>(
      `${this.apiBaseUrl}/api/v1/notifications/${notificationId}/read`,
      {},
    );
  }
}
