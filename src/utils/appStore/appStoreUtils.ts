
import { APP_STORE_CONFIG } from '@/config/app-store';

export const getAppStoreUrl = (platform: 'ios' | 'android') => {
  switch (platform) {
    case 'ios':
      return APP_STORE_CONFIG.iosAppStoreUrl;
    case 'android':
      return APP_STORE_CONFIG.androidPlayStoreUrl;
    default:
      return APP_STORE_CONFIG.websiteUrl;
  }
};

export const generateAppStoreMetadata = () => {
  return {
    title: APP_STORE_CONFIG.appName,
    description: APP_STORE_CONFIG.shortDescription,
    keywords: APP_STORE_CONFIG.keywords.join(', '),
    author: 'WorkCentral Team',
    category: APP_STORE_CONFIG.primaryCategory,
  };
};

export const generateAppSubmissionData = (platform: 'ios' | 'android') => {
  const baseData = {
    name: APP_STORE_CONFIG.appName,
    description: APP_STORE_CONFIG.longDescription,
    category: APP_STORE_CONFIG.primaryCategory,
    keywords: APP_STORE_CONFIG.keywords,
    supportEmail: APP_STORE_CONFIG.supportEmail,
    privacyPolicy: APP_STORE_CONFIG.privacyPolicyUrl,
    permissions: APP_STORE_CONFIG.permissions,
    version: APP_STORE_CONFIG.version,
  };

  if (platform === 'ios') {
    return {
      ...baseData,
      ageRating: APP_STORE_CONFIG.ageRating,
      supportedLanguages: APP_STORE_CONFIG.supportedLanguages,
    };
  }

  return {
    ...baseData,
    targetSdk: '34',
    description: APP_STORE_CONFIG.longDescription,
    supportEmail: APP_STORE_CONFIG.supportEmail,
  };
};

export const checkAppStoreCompliance = () => {
  const compliance = {
    hasDescription: !!APP_STORE_CONFIG.longDescription,
    hasKeywords: APP_STORE_CONFIG.keywords.length > 0,
    hasPrivacyPolicy: !!APP_STORE_CONFIG.privacyPolicyUrl,
    hasSupportEmail: !!APP_STORE_CONFIG.supportEmail,
    hasVersion: !!APP_STORE_CONFIG.version,
    hasAgeRating: !!APP_STORE_CONFIG.ageRating,
    hasPermissions: APP_STORE_CONFIG.permissions.length > 0
  };

  const score = Object.values(compliance).filter(Boolean).length / Object.keys(compliance).length * 100;
  
  return {
    ...compliance,
    score: Math.round(score),
    isCompliant: score >= 80
  };
};
