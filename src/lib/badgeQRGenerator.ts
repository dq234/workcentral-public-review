import QRCode from 'qrcode';

export interface BadgeQRData {
  visitorId: string;
  badgeId: string;
  workspaceId: string;
  issuedAt: string;
  validUntil?: string;
}

/**
 * Generate QR code for visitor badge checkout with enhanced source tracking
 * Format: JSON payload with source and table information
 */
export async function generateCheckoutQRCode(
  visitorId: string,
  badgeId: string,
  options?: {
    source?: 'reception' | 'enhanced' | 'legacy';
    visitorProfileId?: string;
    tableName?: string;
  }
): Promise<string> {
  // Enhanced QR data with source tracking for proper dual-system handling
  // Use server time to prevent client clock skew issues
  const qrPayload = {
    badge_id: badgeId,
    visitor_id: visitorId,
    type: 'checkout',
    issued_at: new Date().toISOString(), // QR generation is immediate, client time OK for reference
    source: options?.source || 'reception',
    visitor_profile_id: options?.visitorProfileId || null,
    table_name: options?.tableName || 'reception_visitors'
  };

  const qrData = JSON.stringify(qrPayload);
  
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    return qrCodeDataUrl;
  } catch (error) {
    console.error('Error generating checkout QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Legacy format QR generator (for backward compatibility)
 */
export async function generateLegacyCheckoutQRCode(
  visitorId: string,
  badgeId: string
): Promise<string> {
  const qrData = `CHECKOUT:${visitorId}:${badgeId}`;
  
  try {
    return await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
  } catch (error) {
    console.error('Error generating legacy checkout QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Generate visitor badge number in format: VB-YYYYMMDD-XXXX
 */
export function generateBadgeNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  
  return `VB-${year}${month}${day}-${random}`;
}

/**
 * Parse checkout QR code data
 */
export function parseCheckoutQRCode(qrData: string): {
  visitorId: string;
  badgeId: string;
} | null {
  const pattern = /^CHECKOUT:([a-f0-9-]+):([a-f0-9-]+)$/i;
  const match = qrData.match(pattern);
  
  if (!match) {
    return null;
  }
  
  return {
    visitorId: match[1],
    badgeId: match[2]
  };
}
