import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Download, Share } from 'lucide-react';
import { usePWA } from './EnhancedPWAProvider';
import { useGlobalMobile } from './GlobalMobileProvider';
import { cn } from '@/lib/utils';

export const PWAInstallBanner: React.FC = () => {
  const { canInstall, promptInstall, dismissInstall, shareApp } = usePWA();
  const { isMobile, isNative } = useGlobalMobile();
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Show banner after 3 seconds if conditions are met
    const timer = setTimeout(() => {
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (canInstall && !isNative && !dismissed) {
        setIsVisible(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [canInstall, isNative]);

  const handleInstall = async () => {
    const success = await promptInstall();
    if (success) {
      setIsVisible(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true);
    dismissInstall();
    localStorage.setItem('pwa-install-dismissed', 'true');
  };

  const handleShare = async () => {
    await shareApp();
  };

  if (!isVisible || !canInstall || isNative || isDismissed) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed bottom-20 left-4 right-4 z-50 animate-fade-in",
        isMobile ? "bottom-24" : "bottom-6"
      )}
    >
      <Card className="border-primary/20 bg-background/95 backdrop-blur-sm">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <h3 className="font-semibold text-sm mb-1">
                Install WorkCentral
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Get the full app experience with offline access and push notifications.
              </p>
              
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleInstall}
                  className="flex-1"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Install
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleShare}
                >
                  <Share className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDismiss}
              className="h-8 w-8 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};