
import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  PrivacyPolicyModal, 
  TermsOfServiceModal, 
  AppRatingPrompt, 
  AppUpdatePrompt,
  ShareAppButton 
} from './AppStoreComponents';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { APP_STORE_CONFIG } from '@/config/app-store';

export const AppStoreReadiness: React.FC = () => {
  useEffect(() => {
    // Track app usage for rating prompts
    const incrementUsageCount = () => {
      const currentCount = parseInt(localStorage.getItem('appUsageCount') || '0');
      localStorage.setItem('appUsageCount', (currentCount + 1).toString());
    };

    incrementUsageCount();

    // Set app version in storage
    localStorage.setItem('appVersion', APP_STORE_CONFIG.version);

    // Initialize native features for app store review
    if (isNativeApp()) {
      NativeFeatures.setStatusBarColor('#f7db15');
      NativeFeatures.setStatusBarStyle('dark');
    }
  }, []);

  return (
    <>
      {/* App Rating Prompt */}
      <AppRatingPrompt />
      
      {/* App Update Prompt */}
      <AppUpdatePrompt />
      
      {/* App Info Panel (for testing/demo) */}
      {!isNativeApp() && (
        <Card className="mx-4 my-4">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              App Store Ready
              <Badge variant="secondary">v{APP_STORE_CONFIG.version}</Badge>
            </CardTitle>
            <CardDescription>
              This app is configured for iOS and Android app stores
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <PrivacyPolicyModal />
              <TermsOfServiceModal />
              <ShareAppButton />
            </div>
            <div className="text-sm text-muted-foreground">
              <p><strong>Category:</strong> {APP_STORE_CONFIG.primaryCategory}</p>
              <p><strong>Age Rating:</strong> {APP_STORE_CONFIG.ageRating}</p>
              <p><strong>Languages:</strong> {APP_STORE_CONFIG.supportedLanguages.join(', ')}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};
