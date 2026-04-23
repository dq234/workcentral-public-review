import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Camera, 
  Fingerprint, 
  MapPin, 
  Clock, 
  Users, 
  BarChart3,
  CheckCircle,
  AlertTriangle,
  Settings,
  Smartphone,
  Wifi,
  Shield,
  Eye,
  Calendar,
  TrendingUp,
  Monitor,
  Zap
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

const BiometricAttendance: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('today');

  const { attendanceRecords, isLoading } = useComprehensiveHR();
  
  // Transform attendance data for biometric display
  const attendanceData = attendanceRecords?.map((record: any) => ({
    id: record.id,
    employee: `${record.employee?.first_name || ''} ${record.employee?.last_name || ''}`.trim(),
    employeeId: record.employee?.employee_id || 'N/A',
    department: record.employee?.department?.name || 'Unknown',
    checkIn: record.check_in ? new Date(record.check_in).toLocaleTimeString() : '-',
    checkOut: record.check_out ? new Date(record.check_out).toLocaleTimeString() : '-',
    method: 'biometric',
    location: 'Lagos Office',
    status: 'present',
    workingHours: '8h 0m',
    overtime: '0h 0m',
    breaks: ['12:30-13:30'],
    accuracy: 98.5
  })) || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading attendance data...</p>
        </div>
      </div>
    );
  }

  const deviceStatus = [
    {
      id: 1,
      name: 'Lagos Office - Main Entrance',
      type: 'Fingerprint Scanner',
      status: 'online',
      batteryLevel: 85,
      lastSync: '2 minutes ago',
      totalScans: 234,
      accuracy: 99.2,
      location: 'Ground Floor'
    },
    {
      id: 2,
      name: 'Lagos Office - Floor 3',
      type: 'Face Recognition',
      status: 'online',
      batteryLevel: null,
      lastSync: '1 minute ago',
      totalScans: 156,
      accuracy: 98.8,
      location: '3rd Floor'
    },
    {
      id: 3,
      name: 'Abuja Office - Reception',
      type: 'Hybrid Scanner',
      status: 'offline',
      batteryLevel: 15,
      lastSync: '2 hours ago',
      totalScans: 89,
      accuracy: 97.5,
      location: 'Reception'
    },
    {
      id: 4,
      name: 'Mobile App - Geofencing',
      type: 'GPS Tracking',
      status: 'online',
      batteryLevel: null,
      lastSync: 'Real-time',
      totalScans: 345,
      accuracy: 95.8,
      location: 'Various Locations'
    }
  ];

  const geofenceZones = [
    {
      id: 1,
      name: 'Lagos Office',
      address: '123 Victoria Island, Lagos',
      radius: '50 meters',
      activeEmployees: 45,
      totalEmployees: 60,
      accuracy: 98.5,
      status: 'active'
    },
    {
      id: 2,
      name: 'Abuja Office',
      address: '456 Central Business District, Abuja',
      radius: '75 meters',
      activeEmployees: 28,
      totalEmployees: 35,
      accuracy: 97.2,
      status: 'active'
    },
    {
      id: 3,
      name: 'Port Harcourt Branch',
      address: '789 GRA Phase 2, Port Harcourt',
      radius: '100 meters',
      activeEmployees: 0,
      totalEmployees: 15,
      accuracy: 96.8,
      status: 'inactive'
    }
  ];

  const analyticsData = {
    attendance: {
      present: 89,
      absent: 8,
      late: 12,
      earlyLeave: 3
    },
    methods: {
      fingerprint: 45,
      faceRecognition: 32,
      geofence: 12
    },
    accuracy: {
      overall: 98.2,
      fingerprint: 99.5,
      faceRecognition: 98.8,
      geofence: 96.2
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-800';
      case 'absent': return 'bg-red-100 text-red-800';
      case 'late': return 'bg-yellow-100 text-yellow-800';
      case 'early-leave': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDeviceStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-100 text-green-800';
      case 'offline': return 'bg-red-100 text-red-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'fingerprint': return <Fingerprint className="h-4 w-4" />;
      case 'face_recognition': return <Camera className="h-4 w-4" />;
      case 'geofence': return <MapPin className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 98) return 'text-green-600';
    if (accuracy >= 95) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Smart Attendance System</h2>
          <p className="text-muted-foreground">Biometric and geo-fenced attendance tracking with AI analytics</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Device Settings
          </Button>
          <Button className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            Live Monitor
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Present Today</p>
                <p className="text-2xl font-bold">{analyticsData.attendance.present}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">System Accuracy</p>
                <p className="text-2xl font-bold">{analyticsData.accuracy.overall}%</p>
              </div>
              <Shield className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Devices</p>
                <p className="text-2xl font-bold">3/4</p>
              </div>
              <Monitor className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Late Arrivals</p>
                <p className="text-2xl font-bold">{analyticsData.attendance.late}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="attendance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="attendance">Live Attendance</TabsTrigger>
          <TabsTrigger value="devices">Device Status</TabsTrigger>
          <TabsTrigger value="geofencing">Geofencing</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Real-time Attendance Tracking</CardTitle>
              <CardDescription>Live employee check-in/check-out status with biometric verification</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {attendanceData.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {record.employee.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium">{record.employee}</p>
                        <p className="text-sm text-muted-foreground">{record.employeeId} • {record.department}</p>
                        {record.location && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {record.location}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      {record.method && (
                        <div className="flex items-center gap-2">
                          {getMethodIcon(record.method)}
                          <span className="text-sm capitalize">{record.method.replace('_', ' ')}</span>
                          {record.accuracy && (
                            <Badge variant="outline" className={getAccuracyColor(record.accuracy)}>
                              {record.accuracy}%
                            </Badge>
                          )}
                        </div>
                      )}
                      
                      <div className="text-center min-w-[80px]">
                        <p className="text-sm font-medium">{record.checkIn || '--:--'}</p>
                        <p className="text-xs text-muted-foreground">Check In</p>
                      </div>
                      
                      <div className="text-center min-w-[80px]">
                        <p className="text-sm font-medium">{record.checkOut || '--:--'}</p>
                        <p className="text-xs text-muted-foreground">Check Out</p>
                      </div>
                      
                      <div className="text-center min-w-[80px]">
                        <p className="text-sm font-medium">{record.workingHours}</p>
                        <p className="text-xs text-muted-foreground">Hours</p>
                      </div>
                      
                      <Badge className={getStatusColor(record.status)}>
                        {record.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {deviceStatus.map((device) => (
              <Card key={device.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{device.name}</CardTitle>
                      <CardDescription>{device.type} • {device.location}</CardDescription>
                    </div>
                    <Badge className={getDeviceStatusColor(device.status)}>
                      {device.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Accuracy</p>
                      <p className={`font-medium ${getAccuracyColor(device.accuracy)}`}>
                        {device.accuracy}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Today's Scans</p>
                      <p className="font-medium">{device.totalScans}</p>
                    </div>
                  </div>

                  {device.batteryLevel && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Battery Level</span>
                        <span>{device.batteryLevel}%</span>
                      </div>
                      <Progress value={device.batteryLevel} className="h-2" />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Last Sync:</span>
                    <span className="font-medium">{device.lastSync}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Settings className="h-4 w-4 mr-2" />
                      Configure
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Eye className="h-4 w-4 mr-2" />
                      Monitor
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="geofencing" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Geofence Zones</CardTitle>
                <CardDescription>Manage location-based attendance tracking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {geofenceZones.map((zone) => (
                  <div key={zone.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{zone.name}</p>
                        <p className="text-sm text-muted-foreground">{zone.address}</p>
                        <p className="text-xs text-muted-foreground">Radius: {zone.radius}</p>
                      </div>
                      <Badge className={zone.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {zone.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="text-center">
                        <p className="font-medium">{zone.activeEmployees}</p>
                        <p className="text-muted-foreground">Present</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium">{zone.totalEmployees}</p>
                        <p className="text-muted-foreground">Total</p>
                      </div>
                      <div className="text-center">
                        <p className={`font-medium ${getAccuracyColor(zone.accuracy)}`}>
                          {zone.accuracy}%
                        </p>
                        <p className="text-muted-foreground">Accuracy</p>
                      </div>
                    </div>
                    
                    <Progress value={(zone.activeEmployees / zone.totalEmployees) * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mobile App Integration</CardTitle>
                <CardDescription>Smartphone-based attendance tracking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                  <Smartphone className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="font-medium">WorkCentral Mobile App</p>
                    <p className="text-sm text-muted-foreground">GPS-based check-in/check-out</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">App Downloads</span>
                    <span className="font-medium">124/150</span>
                  </div>
                  <Progress value={82.7} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-lg font-bold text-green-600">95</p>
                    <p className="text-muted-foreground">Active Users</p>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-lg font-bold text-blue-600">98.2%</p>
                    <p className="text-muted-foreground">Reliability</p>
                  </div>
                </div>

                <Button className="w-full">
                  <Smartphone className="h-4 w-4 mr-2" />
                  App Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Attendance by Method</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Fingerprint className="h-4 w-4" />
                      <span>Fingerprint</span>
                    </div>
                    <span className="font-medium">{analyticsData.methods.fingerprint}</span>
                  </div>
                  <Progress value={(analyticsData.methods.fingerprint / 89) * 100} className="h-2" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Camera className="h-4 w-4" />
                      <span>Face Recognition</span>
                    </div>
                    <span className="font-medium">{analyticsData.methods.faceRecognition}</span>
                  </div>
                  <Progress value={(analyticsData.methods.faceRecognition / 89) * 100} className="h-2" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>Geofencing</span>
                    </div>
                    <span className="font-medium">{analyticsData.methods.geofence}</span>
                  </div>
                  <Progress value={(analyticsData.methods.geofence / 89) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Overall Accuracy</span>
                    <span className={`font-bold text-lg ${getAccuracyColor(analyticsData.accuracy.overall)}`}>
                      {analyticsData.accuracy.overall}%
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span>Fingerprint Accuracy</span>
                      <span className={getAccuracyColor(analyticsData.accuracy.fingerprint)}>
                        {analyticsData.accuracy.fingerprint}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Face Recognition Accuracy</span>
                      <span className={getAccuracyColor(analyticsData.accuracy.faceRecognition)}>
                        {analyticsData.accuracy.faceRecognition}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Geofence Accuracy</span>
                      <span className={getAccuracyColor(analyticsData.accuracy.geofence)}>
                        {analyticsData.accuracy.geofence}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <span className="text-sm text-green-700">
                      Accuracy improved by 2.3% this month
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Attendance Reports
              </CardTitle>
              <CardDescription>Generate comprehensive attendance and biometric reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Clock className="h-6 w-6 mb-2" />
                  <span>Daily Attendance Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Calendar className="h-6 w-6 mb-2" />
                  <span>Monthly Summary Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Fingerprint className="h-6 w-6 mb-2" />
                  <span>Biometric Accuracy Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <MapPin className="h-6 w-6 mb-2" />
                  <span>Location-based Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Monitor className="h-6 w-6 mb-2" />
                  <span>Device Performance Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Zap className="h-6 w-6 mb-2" />
                  <span>System Health Report</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BiometricAttendance;