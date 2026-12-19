export type CompanyRole =
  | 'COMPANY_ADMIN'
  | 'SAFETY_MANAGER'
  | 'ACCOUNTANT'
  | 'FLEET_MANAGER'
  | 'DISPATCHER'
  | 'DRIVER';

export type MemberStatus = 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'REMOVED';

export type UserStatus = 'INVITED' | 'ACTIVE' | 'LOCKED' | 'DISABLED';

export interface SignUpRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface SignUpResponse {
  userId: string;
  companyId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  role: CompanyRole | null;
  membershipStatus: MemberStatus | null;
  accessToken: string | null;
  accountStatus: UserStatus;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignInResponse {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  accountStatus: UserStatus;
  accessToken: string;
  refreshToken: string;
  expiresIn: number | null;
  tokenType: string;
  memberships?: CompanyMembershipSummary[];
}

export interface CompanyMembershipSummary {
  companyId: string;
  companyName: string;
  role: CompanyRole;
}

export interface AuthUser {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  accountStatus: UserStatus;
  companyId?: string | null;
  companyName?: string | null;
  role?: CompanyRole | null;
  memberships?: CompanyMembershipSummary[];
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number | null;
  tokenType: string;
}

export interface ApiProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
}
