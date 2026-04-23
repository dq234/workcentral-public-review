import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { MapPin, AlertTriangle, Shield, Bell } from 'lucide-react';
import { toast } from 'sonner';

interface GeofenceBoundary {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  isActive: boolean;
  alertsEnabled: boolean;
  violations: number;
}

export const GeofencingSetup: React.FC = () => {
  const [boundaries, setBoundaries] = useState<GeofenceBoundary[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [newBoundary, setNewBoundary] = useState({
    name: '',
    radius: 100
  });

  useEffect(() => {
    // Empty state — boundaries are created via the UI
    setBoundaries([]);
    
    // Get current location
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast.error('Unable to get current location');
        }
      );
    } else {
      toast.error('Geolocation is not supported by this browser');
    }
  };

  const startLocationTracking = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported');
      return;
    }

    setIsTracking(true);
    
    // Watch position changes
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const newLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setCurrentLocation(newLocation);
        checkGeofenceViolations(newLocation);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );

    toast.success('Location tracking started');

    // Store watchId for cleanup
    return () => {
      navigator.geolocation.clearWatch(watchId);
      setIsTracking(false);
    };
  };

  const checkGeofenceViolations = (location: { lat: number; lng: number }) => {
    boundaries.forEach(boundary => {
      if (!boundary.isActive || !boundary.alertsEnabled) return;

      const distance = calculateDistance(
        location.lat,
        location.lng,
        boundary.latitude,
        boundary.longitude
      );

      if (distance > boundary.radius) {
        // Violation detected
        setBoundaries(prev => 
          prev.map(b => 
            b.id === boundary.id 
              ? { ...b, violations: b.violations + 1 }
              : b
          )
        );
        
        toast.error(`Geofence violation: ${boundary.name}`);
        
        // In a real implementation, you would:
        // 1. Send push notification
        // 2. Log the violation
        // 3. Alert security team
      }
    });
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lng2-lng1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  };

  const createGeofence = () => {
    if (!newBoundary.name || !currentLocation) {
      toast.error('Please provide a name and ensure location is available');
      return;
    }

    const boundary: GeofenceBoundary = {
      id: Date.now().toString(),
      name: newBoundary.name,
      latitude: currentLocation.lat,
      longitude: currentLocation.lng,
      radius: newBoundary.radius,
      isActive: true,
      alertsEnabled: false,
      violations: 0
    };

    setBoundaries(prev => [...prev, boundary]);
    setNewBoundary({ name: '', radius: 100 });
    toast.success('Geofence boundary created');
  };

  const toggleBoundary = (id: string, field: 'isActive' | 'alertsEnabled') => {
    setBoundaries(prev =>
      prev.map(boundary =>
        boundary.id === id
          ? { ...boundary, [field]: !boundary[field] }
          : boundary
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Current Location & Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Location Tracking
          </CardTitle>
          <CardDescription>
            Real-time location monitoring and geofence management
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Current Location</h3>
              {currentLocation ? (
                <div className="text-sm text-blue-700">
                  <p>Lat: {currentLocation.lat.toFixed(6)}</p>
                  <p>Lng: {currentLocation.lng.toFixed(6)}</p>
                </div>
              ) : (
                <p className="text-sm text-gray-600">Location not available</p>
              )}
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-medium text-green-900 mb-2">Tracking Status</h3>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isTracking ? 'bg-green-500' : 'bg-gray-400'}`} />
                <span className="text-sm">{isTracking ? 'Active' : 'Inactive'}</span>
              </div>
              <Button 
                size="sm" 
                onClick={startLocationTracking}
                disabled={isTracking}
                className="mt-2"
              >
                {isTracking ? 'Tracking...' : 'Start Tracking'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create New Boundary */}
      <Card>
        <CardHeader>
          <CardTitle>Create Geofence Boundary</CardTitle>
          <CardDescription>
            Set up virtual boundaries with automatic alerts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Boundary name"
              value={newBoundary.name}
              onChange={(e) => setNewBoundary({...newBoundary, name: e.target.value})}
            />
            <Input
              type="number"
              placeholder="Radius (meters)"
              value={newBoundary.radius}
              onChange={(e) => setNewBoundary({...newBoundary, radius: parseInt(e.target.value) || 100})}
            />
            <Button onClick={createGeofence} disabled={!currentLocation}>
              Create Boundary
            </Button>
          </div>
          
          {!currentLocation && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-800">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">Location access required to create boundaries</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Existing Boundaries */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Geofence Boundaries</span>
            <Badge variant="secondary">{boundaries.length} boundaries</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {boundaries.map((boundary) => (
              <div key={boundary.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <MapPin className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">{boundary.name}</h4>
                    <p className="text-sm text-gray-600">
                      Radius: {boundary.radius}m
                    </p>
                    <p className="text-xs text-gray-500">
                      {boundary.latitude.toFixed(4)}, {boundary.longitude.toFixed(4)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="font-medium text-red-600">{boundary.violations}</div>
                    <div className="text-xs text-gray-500">violations</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={boundary.isActive}
                        onCheckedChange={() => toggleBoundary(boundary.id, 'isActive')}
                      />
                      <span className="text-sm">Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={boundary.alertsEnabled}
                        onCheckedChange={() => toggleBoundary(boundary.id, 'alertsEnabled')}
                      />
                      <span className="text-sm">Alerts</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {boundaries.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No geofence boundaries created yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <Shield className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-medium">Real-time Monitoring</h3>
            <p className="text-sm text-gray-600">Continuous location tracking</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Bell className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-medium">Instant Alerts</h3>
            <p className="text-sm text-gray-600">Immediate violation notifications</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <MapPin className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h3 className="font-medium">Custom Boundaries</h3>
            <p className="text-sm text-gray-600">Flexible area definitions</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
