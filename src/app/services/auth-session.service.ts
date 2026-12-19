import { Injectable, computed, signal } from '@angular/core';
import {
  AuthSession,
  CompanyMembershipSummary,
  SignInResponse,
  SignUpResponse,
} from '../models/auth.model';
import { JwtUtil } from '../utils/jwt.util';

const SESSION_STORAGE_KEY = 'freight_loom_auth_session';

@Injectable({
  providedIn: 'root',
})
export class AuthSessionService {
  private readonly sessionSignal = signal<AuthSession | null>(this.loadSession());

  readonly session = this.sessionSignal.asReadonly();
  readonly user = computed(() => this.sessionSignal()?.user ?? null);
  readonly accessToken = computed(() => this.sessionSignal()?.accessToken ?? null);

  setCompanyContext(
    companyId: string,
    role: AuthSession['user']['role'] = null,
    companyName: string | null = null,
  ): void {
    const current = this.sessionSignal();
    if (!current) {
      return;
    }
    this.persistSession({
      ...current,
      user: { ...current.user, companyId, role, companyName },
    });
  }

  isAuthenticated(): boolean {
    const current = this.sessionSignal();
    if (!current || !current.accessToken) {
      return false;
    }
    if (JwtUtil.isExpired(current.expiresAt)) {
      this.clearSession();
      return false;
    }
    return true;
  }

  setSessionFromSignIn(response: SignInResponse): AuthSession {
    const expiresAt = JwtUtil.resolveExpirationMs(
      response.accessToken,
      response.expiresIn,
    );

    const memberships: CompanyMembershipSummary[] = response.memberships ?? [];
    const defaultMembership = memberships[0];
    const nextSession: AuthSession = {
      user: {
        userId: response.userId,
        firstName: response.firstName,
        lastName: response.lastName,
        email: response.email,
        accountStatus: response.accountStatus,
        companyId: defaultMembership?.companyId ?? null,
        companyName: defaultMembership?.companyName ?? null,
        role: defaultMembership?.role ?? null,
        memberships,
      },
      accessToken: response.accessToken,
      refreshToken: response.refreshToken ?? null,
      expiresAt,
      tokenType: response.tokenType || 'bearer',
    };

    this.persistSession(nextSession);
    return nextSession;
  }

  setSessionFromSignUp(response: SignUpResponse): AuthSession | null {
    if (!response.accessToken) {
      return null;
    }
    const expiresAt = JwtUtil.resolveExpirationMs(response.accessToken);

    const nextSession: AuthSession = {
      user: {
        userId: response.userId,
        firstName: response.firstName,
        lastName: response.lastName,
        email: response.email,
        accountStatus: response.accountStatus,
        companyId: response.companyId,
        role: response.role,
      },
      accessToken: response.accessToken,
      refreshToken: null,
      expiresAt,
      tokenType: 'bearer',
    };

    this.persistSession(nextSession);
    return nextSession;
  }

  clearSession(): void {
    this.sessionSignal.set(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  private persistSession(session: AuthSession): void {
    this.sessionSignal.set(session);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  private loadSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as AuthSession;
      if (!parsed?.accessToken || !parsed?.user?.userId) {
        return null;
      }
      if (JwtUtil.isExpired(parsed.expiresAt)) {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }
}
