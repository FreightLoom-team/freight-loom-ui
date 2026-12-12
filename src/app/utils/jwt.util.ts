export class JwtUtil {
  static decodePayload(token: string): Record<string, unknown> | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      return JSON.parse(atob(padded)) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  static resolveExpirationMs(
    token: string,
    expiresInSeconds: number | null = null,
  ): number | null {
    const claims = JwtUtil.decodePayload(token);
    if (typeof claims?.['exp'] === 'number') {
      return claims['exp'] * 1000;
    }
    if (typeof expiresInSeconds === 'number' && expiresInSeconds > 0) {
      return Date.now() + expiresInSeconds * 1000;
    }
    return null;
  }

  static isExpired(expiresAtMs: number | null): boolean {
    return expiresAtMs !== null && Date.now() >= expiresAtMs;
  }
}
