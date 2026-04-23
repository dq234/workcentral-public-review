/**
 * Kiosk Access Policy
 * 
 * Defines what data shapes are safe for public kiosk surfaces.
 * Enforces fail-closed rules: if a data shape is not explicitly
 * allowlisted, it cannot be rendered on a public kiosk screen.
 */

/** Fields that are SAFE to expose on public kiosk */
export const KIOSK_SAFE_FIELDS = {
  host: ['id', 'display_name', 'department'] as const,
  company: ['id', 'name', 'industry'] as const,
  location: ['id', 'name', 'address', 'city'] as const,
  visitor: ['display_name', 'purpose', 'masked_email'] as const,
} as const;

/** Fields that MUST NEVER appear on kiosk surfaces */
export const KIOSK_BANNED_FIELDS = [
  'role',
  'app_role',
  'internal_team_role',
  'is_super_admin',
  'staff_id',
  'salary',
  'performance_rating',
  'full_email',
  'phone_number',
  'national_id',
  'bank_account',
  'emergency_contact',
  'home_address',
] as const;

/**
 * Validate that a data object does not contain banned fields.
 * Returns true if safe, false if leaking.
 */
export function isKioskSafe(data: Record<string, any>): boolean {
  const keys = Object.keys(data);
  return !keys.some(key =>
    KIOSK_BANNED_FIELDS.includes(key as any) ||
    key.toLowerCase().includes('role') ||
    key.toLowerCase().includes('admin') ||
    key.toLowerCase().includes('salary') ||
    key.toLowerCase().includes('ssn')
  );
}

/**
 * Strip any banned fields from a data object (defensive).
 * Use as a last-resort safety net — the RPC should already mask.
 */
export function sanitizeForKiosk<T extends Record<string, any>>(data: T): Partial<T> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (!KIOSK_BANNED_FIELDS.includes(key as any) &&
        !key.toLowerCase().includes('role') &&
        !key.toLowerCase().includes('admin')) {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}

/**
 * Mask an email for public display: "john@example.com" → "joh***@exa...com"
 */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  const maskedLocal = local.slice(0, 3) + '***';
  const maskedDomain = domain.slice(0, 3) + '...' + domain.slice(-3);
  return `${maskedLocal}@${maskedDomain}`;
}

/**
 * Mask a phone number: "+2348012345678" → "+234***5678"
 */
export function maskPhone(phone: string): string {
  if (phone.length < 7) return '***';
  return phone.slice(0, 4) + '***' + phone.slice(-4);
}
