
// Client-side encryption utilities for sensitive data
class EncryptionUtils {
  private static instance: EncryptionUtils;

  public static getInstance(): EncryptionUtils {
    if (!EncryptionUtils.instance) {
      EncryptionUtils.instance = new EncryptionUtils();
    }
    return EncryptionUtils.instance;
  }

  // Generate a random encryption key
  private async generateKey(): Promise<CryptoKey> {
    return await crypto.subtle.generateKey(
      {
        name: 'AES-GCM',
        length: 256,
      },
      true,
      ['encrypt', 'decrypt']
    );
  }

  // Encrypt data using AES-GCM
  public async encrypt(data: string, key?: CryptoKey): Promise<{
    encryptedData: string;
    key: string;
    iv: string;
  }> {
    try {
      const encryptionKey = key || await this.generateKey();
      const iv = crypto.getRandomValues(new Uint8Array(12));
      
      const encodedData = new TextEncoder().encode(data);
      
      const encryptedBuffer = await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv,
        },
        encryptionKey,
        encodedData
      );

      const exportedKey = await crypto.subtle.exportKey('raw', encryptionKey);

      return {
        encryptedData: this.arrayBufferToBase64(encryptedBuffer),
        key: this.arrayBufferToBase64(exportedKey),
        iv: this.arrayBufferToBase64(iv.buffer)
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  // Decrypt data using AES-GCM
  public async decrypt(encryptedData: string, keyData: string, ivData: string): Promise<string> {
    try {
      const key = await crypto.subtle.importKey(
        'raw',
        this.base64ToArrayBuffer(keyData),
        { name: 'AES-GCM' },
        false,
        ['decrypt']
      );

      const iv = this.base64ToArrayBuffer(ivData);
      const encrypted = this.base64ToArrayBuffer(encryptedData);

      const decryptedBuffer = await crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: iv,
        },
        key,
        encrypted
      );

      return new TextDecoder().decode(decryptedBuffer);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  // Hash data using SHA-256
  public async hash(data: string): Promise<string> {
    const encodedData = new TextEncoder().encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encodedData);
    return this.arrayBufferToBase64(hashBuffer);
  }

  // Utility functions
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  // Generate secure random string
  public generateSecureToken(length: number = 32): string {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Validate data integrity
  public async validateIntegrity(data: string, expectedHash: string): Promise<boolean> {
    const actualHash = await this.hash(data);
    return actualHash === expectedHash;
  }
}

export const encryptionUtils = EncryptionUtils.getInstance();
