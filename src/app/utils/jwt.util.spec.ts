import { JwtUtil } from './jwt.util';

function makeToken(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe('JwtUtil', () => {
  it('decodes JWT payload claims safely', () => {
    const token = makeToken({ sub: 'user-1', exp: 123456 });
    expect(JwtUtil.decodePayload(token)).toEqual({ sub: 'user-1', exp: 123456 });
    expect(JwtUtil.decodePayload('malformed')).toBeNull();
  });

  it('resolves expiration from exp claim or expiresInSeconds fallback', () => {
    const tokenWithExp = makeToken({ exp: 2000 });
    expect(JwtUtil.resolveExpirationMs(tokenWithExp, 3600)).toBe(2000 * 1000);

    const tokenWithoutExp = makeToken({ sub: 'user-1' });
    const resolved = JwtUtil.resolveExpirationMs(tokenWithoutExp, 60);
    expect(resolved).toBeGreaterThan(Date.now());
  });

  it('checks expiration correctly', () => {
    expect(JwtUtil.isExpired(Date.now() - 1000)).toBe(true);
    expect(JwtUtil.isExpired(Date.now() + 60000)).toBe(false);
    expect(JwtUtil.isExpired(null)).toBe(false);
  });
});
