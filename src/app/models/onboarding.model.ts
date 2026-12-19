import { CompanyRole } from './auth.model';

export type ApplicationType = 'DRIVER' | 'DISPATCHER' | 'CONTRACTOR';

export interface CreateCompanyRequest {
  legalName: string;
  displayName: string;
  taxIdentifier?: string;
  email: string;
  phone: string;
  website?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvince: string;
  postalCode: string;
  countryCode: string;
  timeZone: string;
}

export interface CompanyOnboardingResponse {
  membershipId: string;
  companyId: string;
  companyName: string;
  role: CompanyRole;
  membershipStatus: string;
}

export interface CompanySearchResponse {
  companyId: string;
  legalName: string;
  displayName: string;
  city: string;
  stateProvince: string;
  countryCode: string;
}

export interface ApplicationDriver {
  driverCode: string;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  licenseNumber?: string;
  licenseState?: string;
  licenseCountry?: string;
  licenseExpiryDate?: string;
  dateOfBirth?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

export interface ApplicationTruck {
  truckNumber: string;
  vin: string;
  make: string;
  model: string;
  modelYear: number;
  licensePlate: string;
  plateState: string;
  truckType: string;
  capacityLbs: number;
}

export interface CompanyApplicationRequest {
  companyId: string;
  applicationType: ApplicationType;
  driver?: ApplicationDriver;
  truck?: ApplicationTruck;
  dispatcherPhone?: string;
}

export interface CompanyApplicationResponse {
  applicationId: string;
  companyId: string;
  applicantUserId: string;
  applicantFirstName: string;
  applicantLastName: string;
  applicantEmail: string;
  applicationType: ApplicationType;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  driver?: ApplicationDriver;
  truck?: ApplicationTruck;
  dispatcherPhone?: string;
  submittedAt: string;
}

export interface InAppNotification {
  notificationId: string;
  notificationType: string;
  title: string;
  message: string;
  relatedApplicationId?: string;
  createdAt: string;
  readAt?: string;
}

export interface CompanyMemberCreateRequest {
  memberType: ApplicationType;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  driver?: ApplicationDriver;
  truck?: Partial<ApplicationTruck> & Pick<ApplicationTruck, 'truckNumber'>;
}

export interface CompanyMemberCreateResponse {
  userId: string;
  membershipId: string;
  driverId?: string;
  truckId?: string;
  memberType: ApplicationType;
  role: CompanyRole;
  membershipStatus: string;
  email: string;
  invitationSent: boolean;
}

export interface CreateTruckRequest {
  truckNumber: string;
  vin?: string;
  make?: string;
  model?: string;
  modelYear?: number;
  licensePlate?: string;
  plateState?: string;
  truckType?: string;
  capacityLbs?: number;
  status?: 'AVAILABLE' | 'ASSIGNED' | 'IN_MAINTENANCE' | 'OUT_OF_SERVICE' | 'INACTIVE';
}

export interface CreateTrailerRequest {
  trailerNumber: string;
  vin?: string;
  trailerType?: string;
  licensePlate?: string;
  plateState?: string;
  capacityLbs?: number;
  status?: 'AVAILABLE' | 'ASSIGNED' | 'IN_MAINTENANCE' | 'OUT_OF_SERVICE' | 'INACTIVE';
}

export interface CompanyFleet {
  company: {
    id: string;
    legalName: string;
    displayName: string;
  };
  drivers: FleetDriver[];
  trucks: FleetTruck[];
  trailers: FleetTrailer[];
}

export interface FleetDriver {
  id: string;
  driverCode: string;
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  employmentType: string;
  status: string;
}

export interface FleetTruck {
  id: string;
  truckNumber: string;
  make?: string;
  model?: string;
  modelYear?: number;
  truckType?: string;
  status: string;
  ownerDriverId?: string;
}

export interface FleetTrailer {
  id: string;
  trailerNumber: string;
  trailerType?: string;
  licensePlate?: string;
  status: string;
}
