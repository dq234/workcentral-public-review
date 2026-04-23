import React, { useState, useEffect } from 'react';
import { NativeMobileLayout } from '@/components/mobile/NativeMobileLayout';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { Button } from '@/components/ui/button';
import { 
  Mic, 
  Camera, 
  MapPin, 
  Phone, 
  MessageSquare, 
  Target,
  Users,
  TrendingUp,
  Wifi,
  WifiOff
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface MobileCRMLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  currentTab?: string;
  onTabChange?: (tab: string) => void;
}

export const MobileCRMLayout: React.FC<MobileCRMLayoutProps> = ({
  children,
  title = "CRM",
  showBackButton,
  onBackClick,
  currentTab = 'dashboard',
  onTabChange
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isRecording, setIsRecording] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleVoiceCommand = async () => {
    try {
      setIsRecording(true);
      await NativeFeatures.hapticFeedback('light');
      
      // Voice recording logic would go here
      toast.success("Voice command activated");
      
      setTimeout(() => {
        setIsRecording(false);
        toast.info("Processing voice command...");
      }, 2000);
    } catch (error) {
      console.error('Voice command error:', error);
      toast.error("Voice command failed");
      setIsRecording(false);
    }
  };

  const handleCameraCapture = async () => {
    try {
      await NativeFeatures.hapticFeedback('medium');
      const image = await NativeFeatures.takePicture({ quality: 80 });
      
      if (image) {
        toast.success("Business card captured - processing...");
        // Process business card with OCR
      }
    } catch (error) {
      console.error('Camera error:', error);
      toast.error("Camera capture failed");
    }
  };

  const handleLocationCheckin = async () => {
    try {
      await NativeFeatures.hapticFeedback('light');
      const position = await NativeFeatures.getCurrentPosition();
      
      toast.success(`Checked in at location: ${position.coords.latitude}, ${position.coords.longitude}`);
      // Log location for client visit tracking
    } catch (error) {
      console.error('Location error:', error);
      toast.error("Location access failed");
    }
  };

  const quickActions = [
    { 
      icon: Mic, 
      label: 'Voice Note', 
      action: handleVoiceCommand,
      isActive: isRecording,
      className: isRecording ? 'bg-red-500 text-white animate-pulse' : ''
    },
    { icon: Camera, label: 'Scan Card', action: handleCameraCapture },
    { icon: MapPin, label: 'Check In', action: handleLocationCheckin },
    { icon: Phone, label: 'Quick Call', action: () => toast.info("Opening dialer...") },
  ];

  const tabItems = [
    { id: 'dashboard', icon: TrendingUp, label: 'Dashboard' },
    { id: 'contacts', icon: Users, label: 'Contacts' },
    { id: 'deals', icon: Target, label: 'Deals' },
    { id: 'activities', icon: MessageSquare, label: 'Activities' },
  ];

  const rightAction = (
    <div className="flex items-center gap-2">
      <div className={cn(
        "p-1 rounded-full",
        isOnline ? "bg-green-500" : "bg-red-500"
      )}>
        {isOnline ? (
          <Wifi className="h-3 w-3 text-white" />
        ) : (
          <WifiOff className="h-3 w-3 text-white" />
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowQuickActions(!showQuickActions)}
        className="relative"
      >
        <div className="grid grid-cols-2 gap-0.5 w-4 h-4">
          <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
          <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
          <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
          <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
        </div>
      </Button>
    </div>
  );

  return (
    <NativeMobileLayout
      title={title}
      showBackButton={showBackButton}
      onBackClick={onBackClick}
      rightAction={rightAction}
      className="relative"
    >
      {/* Quick Actions Panel */}
      {showQuickActions && (
        <div className="absolute top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b p-4">
          <div className="grid grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={action.action}
                className={cn(
                  "flex flex-col items-center gap-2 h-auto py-3",
                  action.className
                )}
              >
                <action.icon className="h-5 w-5" />
                <span className="text-xs">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b px-4 py-2">
        <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
          {tabItems.map((tab) => (
            <Button
              key={tab.id}
              variant={currentTab === tab.id ? "default" : "ghost"}
              size="sm"
              onClick={() => onTabChange?.(tab.id)}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <tab.icon className="h-4 w-4" />
              <span className="text-xs">{tab.label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className={cn(
        "transition-all duration-300",
        showQuickActions && "pt-24"
      )}>
        {children}
      </div>

      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 left-4 right-4 bg-orange-500 text-white p-3 rounded-lg flex items-center gap-2 z-50">
          <WifiOff className="h-4 w-4" />
          <span className="text-sm">Working offline - changes will sync when connected</span>
        </div>
      )}
    </NativeMobileLayout>
  );
};