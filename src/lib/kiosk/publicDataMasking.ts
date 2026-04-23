/**
 * Public Data Masking
 * 
 * Utilities for masking sensitive data on public-facing surfaces.
 * Used by kiosk, career page, and any anonymous-accessible UI.
 */

/**
 * Mask a full name to "FirstName L." format.
 */
export function maskFullName(firstName?: string, lastName?: string): string {
  const first = firstName || 'User';
  const lastInitial = lastName ? ` ${lastName.charAt(0)}.` : '';
  return `${first}${lastInitial}`;
}

/**
 * Mask an email address: "sadiq@workcentral.io" → "sad***@wor...l.io"
 */
export function maskEmailAddress(email: string): string {
  if (!email || !email.includes('@')) return '***@***.***';
  const [local, domain] = email.split('@');
  const maskedLocal = local.length > 3
    ? local.slice(0, 3) + '***'
    : local.charAt(0) + '***';
  const parts = domain.split('.');
  const tld = parts.pop() || '';
  const domainBase = parts.join('.');
  const maskedDomain = domainBase.length > 3
    ? domainBase.slice(0, 3) + '...' + tld
    : domainBase + '.' + tld;
  return `${maskedLocal}@${maskedDomain}`;
}

/**
 * Mask a phone number: "+2348012345678" → "+234***5678"
 */
export function maskPhoneNumber(phone: string): string {
  if (!phone || phone.length < 7) return '***';
  return phone.slice(0, 4) + '***' + phone.slice(-4);
}

/**
 * Generic PII masker — masks any string longer than 4 chars.
 */
export function maskPII(value: string, visibleChars: number = 3): string {
  if (!value || value.length <= visibleChars) return '***';
  return value.slice(0, visibleChars) + '***';
}

/**
 * Strip all potential PII keys from an object (defensive layer).
 * Returns a new object with only safe keys.
 */
const PII_KEYS = new Set([
  'email', 'phone', 'phone_number', 'mobile', 'address',
  'national_id', 'ssn', 'bank_account', 'salary',
  'emergency_contact', 'home_address', 'date_of_birth',
]);

export function stripPII<T extends Record<string, any>>(data: T): Partial<T> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (!PII_KEYS.has(key.toLowerCase())) {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}
