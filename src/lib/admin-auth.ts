import crypto from 'crypto';

export const ADMIN_COOKIE_NAME = 'kudos_admin_session';

function getSecret(): string | null {
  return process.env.ADMIN_PASSWORD || null;
}

export function isAdminConfigured(): boolean {
  return !!getSecret();
}

export function createAdminToken(): string {
  const secret = getSecret();
  if (!secret) throw new Error('ADMIN_PASSWORD is not configured');
  return crypto.createHmac('sha256', secret).update('kudos-admin-session').digest('hex');
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPassword(password: string): boolean {
  const secret = getSecret();
  if (!secret) return false;
  return timingSafeStringEqual(password, secret);
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token || !isAdminConfigured()) return false;
  return timingSafeStringEqual(token, createAdminToken());
}
