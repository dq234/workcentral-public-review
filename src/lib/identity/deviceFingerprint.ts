/**
 * Lightweight Device Fingerprint Generator
 * 
 * Generates a stable-ish browser fingerprint for kiosk returning-visitor recognition.
 * NOT a security primitive — used only as a weak identity signal (confidence ~60).
 * 
 * Combines: screen resolution, timezone, language, platform, canvas hash.
 * Stored in localStorage for stability across sessions on the same device.
 */

const STORAGE_KEY = 'wc_kiosk_device_fp';

async function computeFingerprint(): Promise<string> {
  const signals: string[] = [];

  // Screen
  signals.push(`${screen.width}x${screen.height}x${screen.colorDepth}`);

  // Timezone
  signals.push(Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown_tz');

  // Language
  signals.push(navigator.language || 'en');

  // Platform
  signals.push(navigator.platform || 'unknown_platform');

  // Canvas fingerprint (fast, no visible element)
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 50;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#f60';
      ctx.fillRect(0, 0, 200, 50);
      ctx.fillStyle = '#069';
      ctx.fillText('WorkCentral Kiosk FP', 2, 15);
      signals.push(canvas.toDataURL().slice(-50));
    }
  } catch {
    signals.push('no_canvas');
  }

  // Hash the combined signals
  const raw = signals.join('|');
  const encoder = new TextEncoder();
  const data = encoder.encode(raw);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Get a stable device fingerprint. Cached in localStorage.
 * Call this once on kiosk load and pass to identity resolution.
 */
export async function getDeviceFingerprint(): Promise<string> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored.length === 64) return stored;

    const fp = await computeFingerprint();
    localStorage.setItem(STORAGE_KEY, fp);
    return fp;
  } catch {
    // Fallback: random ID (won't match across sessions but won't crash)
    const fallback = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
    return fallback.slice(0, 64);
  }
}
