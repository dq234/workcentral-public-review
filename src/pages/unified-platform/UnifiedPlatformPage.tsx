import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  UserCheck, 
  BarChart3, 
  Settings, 
  MapPin,
  Users,
  Activity,
  Calendar,
  QrCode,
  DollarSign,
  Users2
} from 'lucide-react';
import { UniversalCheckInForm } from '@/components/unified-platform/UniversalCheckInForm';
import { UniversalAccessDashboard } from '@/components/unified-platform/UniversalAccessDashboard';
import { ServiceBookingPanel } from '@/components/unified-platform/ServiceBookingPanel';
import { AdvancedAnalyticsPanel } from '@/components/unified-platform/AdvancedAnalyticsPanel';
import { QRCodeManager } from '@/components/unified-platform/QRCodeManager';
import { FinanceManagementPanel } from '@/components/unified-platform/FinanceManagementPanel';
import { HRManagementPanel } from '@/components/unified-platform/HRManagementPanel';
import { useWorkspaceLocations } from '@/hooks/useWorkspaceLocations';

export const UnifiedPlatformPage: React.FC = () => {
  const { locations, loading } = useWorkspaceLocations();
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Set default location when locations load
  React.useEffect(() => {
    if (locations.length > 0 && !selectedLocationId) {
      setSelectedLocationId(locations[0].id);
    }
  }, [locations, selectedLocationId]);

  const selectedLocation = locations.find(loc => loc.id === selectedLocationId);

  const handleCheckInSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading WorkCentral Unified Platform...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Building2 className="h-8 w-8" />
            WorkCentral Unified Platform
          </h1>
          <p className="text-muted-foreground mt-1">
            Complete visitor, client, and prospect management solution
          </p>
        </div>
        
        {/* Location Selector */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Location:</span>
          </div>
          <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select a location" />
            </SelectTrigger>
            <SelectContent>
              {locations.map((location) => (
                <SelectItem key={location.id} value={location.id}>
                  <div className="flex items-center gap-2">
                    <span>{location.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {location.city}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Platform Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-blue-700">
              <Users className="h-5 w-5" />
              Visitor Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-blue-600">
              Digital logbook for guests and one-time visitors across all locations
            </p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-green-700">
              <Activity className="h-5 w-5" />
              Client Access
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-green-600">
              Attendance tracking for Private, Shared, and Virtual Office clients
            </p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-purple-700">
              <Calendar className="h-5 w-5" />
              Prospect Tracking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-purple-600">
              Tours, demos, and sales pipeline management for potential clients
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Platform Interface */}
      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="checkin" className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            Check-In
          </TabsTrigger>
          <TabsTrigger value="bookings" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Bookings
          </TabsTrigger>
          <TabsTrigger value="finance" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Finance
          </TabsTrigger>
          <TabsTrigger value="hr" className="flex items-center gap-2">
            <Users2 className="h-4 w-4" />
            HR
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="qr-codes" className="flex items-center gap-2">
            <QrCode className="h-4 w-4" />
            QR Codes
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <UniversalAccessDashboard 
            selectedLocationId={selectedLocationId}
            key={`dashboard-${refreshKey}`}
          />
        </TabsContent>

        <TabsContent value="checkin">
          <div className="max-w-4xl mx-auto">
            {selectedLocationId ? (
              <UniversalCheckInForm
                selectedLocationId={selectedLocationId}
                onCheckInSuccess={handleCheckInSuccess}
              />
            ) : (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">Select a Location</h3>
                    <p className="text-muted-foreground">
                      Please select a location to access the check-in system
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="bookings">
          <ServiceBookingPanel 
            selectedLocationId={selectedLocationId}
            onBookingSuccess={handleCheckInSuccess}
          />
        </TabsContent>

        <TabsContent value="finance">
          <FinanceManagementPanel selectedLocationId={selectedLocationId} />
        </TabsContent>

        <TabsContent value="hr">
          <HRManagementPanel selectedLocationId={selectedLocationId} />
        </TabsContent>

        <TabsContent value="analytics">
          <AdvancedAnalyticsPanel selectedLocationId={selectedLocationId} />
        </TabsContent>

        <TabsContent value="qr-codes">
          <QRCodeManager selectedLocationId={selectedLocationId} />
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Platform Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Settings className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Configuration</h3>
                <p className="text-muted-foreground">
                  Platform configuration and customization options will be available in Phase 2
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Location Details */}
      {selectedLocation && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {selectedLocation.name} Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Address</h4>
                <p className="text-sm text-muted-foreground">{selectedLocation.address}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Contact</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedLocation.contact_phone}<br />
                  {selectedLocation.contact_email}
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Capacity</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedLocation.capacity} people
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};