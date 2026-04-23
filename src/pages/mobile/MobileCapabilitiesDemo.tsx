import React, { useEffect, useState } from 'react';
import { CameraResultType } from '@capacitor/camera';
import { NotificationType } from '@capacitor/haptics';
import { CapacitorService } from '@/utils/capacitor';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Smartphone, 
  Camera, 
  MapPin, 
  Vibrate, 
  Bell, 
  Share2, 
  Wifi, 
  WifiOff,
  Battery,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';

export const MobileCapabilitiesDemo: React.FC = () => {
  const [isNative, setIsNative] = useState(false);
  const [platform, setPlatform] = useState('');
  const [networkStatus, setNetworkStatus] = useState<any>(null);
  const [location, setLocation] = useState<any>(null);
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    setIsNative(CapacitorService.isNative());
    setPlatform(CapacitorService.getPlatform());
    
    // Initialize network status
    CapacitorService.getNetworkStatus().then(setNetworkStatus);
    
    // Listen for network changes
    CapacitorService.addNetworkListener(setNetworkStatus);
  }, []);

  const testCamera = async () => {
    try {
      const photo = await CapacitorService.takePicture({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri
      });
      
      setImage(photo.webPath || '');
      toast.success('Photo captured successfully!');
      CapacitorService.hapticNotification(NotificationType.Success);
    } catch (error: any) {
      toast.error('Camera error: ' + error.message);
    }
  };

  const testGeolocation = async () => {
    try {
      const position = await CapacitorService.getCurrentPosition();
      setLocation(position);
      toast.success('Location retrieved successfully!');
      CapacitorService.hapticImpact();
    } catch (error: any) {
      toast.error('Location error: ' + error.message);
    }
  };

  const testHaptics = async () => {
    await CapacitorService.hapticImpact();
    toast.success('Haptic feedback triggered!');
  };

  const testShare = async () => {
    try {
      await CapacitorService.share({
        title: 'WorkCentral Mobile App',
        text: 'Check out this amazing business management platform!',
        url: 'https://workcentral.ng',
        dialogTitle: 'Share WorkCentral'
      });
      toast.success('Share dialog opened!');
    } catch (error: any) {
      toast.error('Share error: ' + error.message);
    }
  };

  const testNotifications = async () => {
    try {
      const permission = await CapacitorService.initializePushNotifications();
      if (permission.receive === 'granted') {
        toast.success('Push notifications enabled!');
        CapacitorService.hapticNotification(NotificationType.Success);
      } else {
        toast.warning('Push notifications permission denied');
      }
    } catch (error: any) {
      toast.error('Notification error: ' + error.message);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">📱 WorkCentral Mobile Capabilities</h1>
        <p className="text-muted-foreground">
          Testing native mobile features and capabilities
        </p>
        
        <div className="flex justify-center gap-2 mt-4">
          <Badge variant={isNative ? "default" : "secondary"} className="flex items-center gap-1">
            {isNative ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
            {isNative ? 'Native App' : 'Web App'}
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <Smartphone className="h-3 w-3" />
            Platform: {platform || 'web'}
          </Badge>
          {networkStatus && (
            <Badge variant={networkStatus.connected ? "default" : "destructive"} className="flex items-center gap-1">
              {networkStatus.connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {networkStatus.connected ? 'Online' : 'Offline'}
            </Badge>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Camera Test */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <Camera className="h-5 w-5 mr-2" />
            <CardTitle className="text-lg">Camera</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Access device camera for document uploads and profile pictures
            </p>
            <Button onClick={testCamera} className="w-full" disabled={!isNative}>
              <Camera className="h-4 w-4 mr-2" />
              Take Photo
            </Button>
            {image && (
              <div className="mt-2">
                <img src={image} alt="Captured" className="w-full h-32 object-cover rounded" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Geolocation Test */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <MapPin className="h-5 w-5 mr-2" />
            <CardTitle className="text-lg">Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Get current location for office check-ins and nearby services
            </p>
            <Button onClick={testGeolocation} className="w-full" disabled={!isNative}>
              <MapPin className="h-4 w-4 mr-2" />
              Get Location
            </Button>
            {location && (
              <div className="text-xs text-muted-foreground">
                <p>Lat: {location.coords.latitude.toFixed(4)}</p>
                <p>Lng: {location.coords.longitude.toFixed(4)}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Haptics Test */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <Vibrate className="h-5 w-5 mr-2" />
            <CardTitle className="text-lg">Haptics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Tactile feedback for button presses and interactions
            </p>
            <Button onClick={testHaptics} className="w-full" disabled={!isNative}>
              <Vibrate className="h-4 w-4 mr-2" />
              Test Vibration
            </Button>
          </CardContent>
        </Card>

        {/* Push Notifications Test */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <Bell className="h-5 w-5 mr-2" />
            <CardTitle className="text-lg">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Push notifications for bookings, meetings, and updates
            </p>
            <Button onClick={testNotifications} className="w-full" disabled={!isNative}>
              <Bell className="h-4 w-4 mr-2" />
              Enable Notifications
            </Button>
          </CardContent>
        </Card>

        {/* Share Test */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <Share2 className="h-5 w-5 mr-2" />
            <CardTitle className="text-lg">Sharing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Native sharing for documents, contacts, and app promotion
            </p>
            <Button onClick={testShare} className="w-full">
              <Share2 className="h-4 w-4 mr-2" />
              Test Share
            </Button>
          </CardContent>
        </Card>

        {/* Network Status */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            {networkStatus?.connected ? <Wifi className="h-5 w-5 mr-2" /> : <WifiOff className="h-5 w-5 mr-2" />}
            <CardTitle className="text-lg">Network</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Monitor network connectivity for offline/online functionality
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Status:</span>
                <Badge variant={networkStatus?.connected ? "default" : "destructive"}>
                  {networkStatus?.connected ? 'Connected' : 'Disconnected'}
                </Badge>
              </div>
              {networkStatus?.connectionType && (
                <div className="flex justify-between text-sm">
                  <span>Type:</span>
                  <span className="capitalize">{networkStatus.connectionType}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mobile Development Instructions */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Mobile Development Instructions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">For Testing on Physical Device:</h3>
              <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                <li>Export project to GitHub via "Export to GitHub" button</li>
                <li>Clone to your machine: <code className="bg-muted px-1 rounded">git clone &lt;repo&gt;</code></li>
                <li>Install dependencies: <code className="bg-muted px-1 rounded">npm install</code></li>
                <li>Add platforms: <code className="bg-muted px-1 rounded">npx cap add ios/android</code></li>
                <li>Build project: <code className="bg-muted px-1 rounded">npm run build</code></li>
                <li>Sync Capacitor: <code className="bg-muted px-1 rounded">npx cap sync</code></li>
                <li>Run on device: <code className="bg-muted px-1 rounded">npx cap run ios/android</code></li>
              </ol>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Mobile Features Available:</h3>
              <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
                <li>📸 Camera access for document uploads</li>
                <li>📍 Location services for check-ins</li>
                <li>📳 Haptic feedback for interactions</li>
                <li>🔔 Push notifications for updates</li>
                <li>📤 Native sharing capabilities</li>
                <li>💾 Local storage for offline use</li>
                <li>🎨 Custom status bar styling</li>
                <li>🌐 Network status monitoring</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};