// Centralized secrets management with environment variables
interface SecretsConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  openaiApiKey?: string;
  stripePublishableKey?: string;
  sentryDsn?: string;
  analyticsId?: string;
}

class SecretsManager {
  private secrets: SecretsConfig;

  constructor() {
    this.secrets = this.loadSecrets();
    this.validateRequiredSecrets();
  }

  private loadSecrets(): SecretsConfig {
    return {
      supabaseUrl: import.meta.env.VITE_SUPABASE_URL || 'https://hlfjigpwjrxxjowzealr.supabase.co',
      supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_qms5W7YefN6mhKuLiPU7Sg_IGSPJzEj',
      openaiApiKey: import.meta.env.VITE_OPENAI_API_KEY,
      stripePublishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,
      sentryDsn: import.meta.env.VITE_SENTRY_DSN,
      analyticsId: import.meta.env.VITE_ANALYTICS_ID,
    };
  }

  private validateRequiredSecrets() {
    const required = ['supabaseUrl', 'supabaseAnonKey'];
    const missing = required.filter(key => !this.secrets[key as keyof SecretsConfig]);
    
    if (missing.length > 0) {
      console.error('Missing required environment variables:', missing);
      throw new Error(`Missing required secrets: ${missing.join(', ')}`);
    }
  }

  get supabaseUrl(): string {
    return this.secrets.supabaseUrl;
  }

  get supabaseAnonKey(): string {
    return this.secrets.supabaseAnonKey;
  }

  get openaiApiKey(): string | undefined {
    return this.secrets.openaiApiKey;
  }

  get stripePublishableKey(): string | undefined {
    return this.secrets.stripePublishableKey;
  }

  get sentryDsn(): string | undefined {
    return this.secrets.sentryDsn;
  }

  get analyticsId(): string | undefined {
    return this.secrets.analyticsId;
  }

  // Helper method to check if a secret is available
  hasSecret(key: keyof SecretsConfig): boolean {
    return !!this.secrets[key];
  }

  // Development helper to list available secrets (without values)
  getAvailableSecrets(): string[] {
    return Object.keys(this.secrets).filter(key => 
      this.secrets[key as keyof SecretsConfig]
    );
  }

  // Get all secrets for debugging (in development only)
  getAllSecrets(): Partial<SecretsConfig> {
    if (import.meta.env.PROD) {
      throw new Error('Cannot access all secrets in production');
    }
    
    // Return secrets with masked values
    return Object.fromEntries(
      Object.entries(this.secrets).map(([key, value]) => [
        key,
        value ? `${value.substring(0, 8)}...` : undefined
      ])
    );
  }
}

export const secrets = new SecretsManager();

// Type-safe environment variable helpers
export const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = import.meta.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value;
};

export const getOptionalEnvVar = (key: string, defaultValue?: string): string | undefined => {
  return import.meta.env[key] || defaultValue;
};
