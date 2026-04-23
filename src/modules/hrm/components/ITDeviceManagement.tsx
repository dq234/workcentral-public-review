import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  Laptop, 
  Monitor, 
  Smartphone, 
  Package, 
  Plus, 
  Key,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  Shield,
  Boxes,
  UserCheck,
  Calendar
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface HardwareDevice {
  id: string;
  asset_tag: string;
  device_type: string;
  manufacturer: string;
  model: string;
  serial_number: string;
  purchase_date: string;
  purchase_price: number;
  warranty_expiry: string;
  specifications: any;
  condition: string;
  status: string;
  location: string;
}

interface SoftwareLicense {
  id: string;
  software_name: string;
  vendor: string;
  license_type: string;
  license_key: string;
  total_seats: number;
  used_seats: number;
  cost_per_seat: number;
  expiry_date: string;
  status: string;
}

interface DeviceAssignment {
  id: string;
  device_id: string;
  employee_id: string;
  assigned_date: string;
  status: string;
  device?: HardwareDevice;
  employee?: { first_name: string; last_name: string };
}

const DEVICE_TYPES = [
  { value: 'laptop', label: 'Laptop', icon: Laptop },
  { value: 'desktop', label: 'Desktop', icon: Monitor },
  { value: 'phone', label: 'Phone', icon: Smartphone },
  { value: 'tablet', label: 'Tablet', icon: Smartphone },
  { value: 'monitor', label: 'Monitor', icon: Monitor },
  { value: 'keyboard', label: 'Keyboard', icon: Package },
  { value: 'mouse', label: 'Mouse', icon: Package },
  { value: 'headset', label: 'Headset', icon: Package },
  { value: 'other', label: 'Other', icon: Package },
];

export default function ITDeviceManagement() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('inventory');
  const [showAddDeviceDialog, setShowAddDeviceDialog] = useState(false);
  const [showAddLicenseDialog, setShowAddLicenseDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<HardwareDevice | null>(null);

  // Get workspace
  const { data: profile } = useQuery({
    queryKey: ['user_profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  const workspaceId = profile?.workspace_id;

  // Fetch hardware inventory
  const { data: devices = [], isLoading: devicesLoading } = useQuery({
    queryKey: ['it_hardware_inventory', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('it_hardware_inventory')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as HardwareDevice[];
    },
    enabled: !!workspaceId,
  });

  // Fetch software licenses
  const { data: licenses = [] } = useQuery({
    queryKey: ['it_software_licenses', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('it_software_licenses')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as SoftwareLicense[];
    },
    enabled: !!workspaceId,
  });

  // Fetch device assignments
  const { data: assignments = [] } = useQuery({
    queryKey: ['it_device_assignments', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('it_device_assignments')
        .select(`
          *,
          device:device_id (asset_tag, device_type, manufacturer, model),
          employee:employee_id (first_name, last_name)
        `)
        .eq('workspace_id', workspaceId)
        .eq('status', 'active');
      if (error) throw error;
      return data;
    },
    enabled: !!workspaceId,
  });

  // Fetch app access
  const { data: appAccess = [] } = useQuery({
    queryKey: ['it_app_access', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('it_app_access')
        .select(`
          *,
          employee:employee_id (first_name, last_name)
        `)
        .eq('workspace_id', workspaceId)
        .eq('status', 'active');
      if (error) throw error;
      return data;
    },
    enabled: !!workspaceId,
  });

  // Stats
  const stats = {
    totalDevices: devices.length,
    assignedDevices: devices.filter(d => d.status === 'assigned').length,
    availableDevices: devices.filter(d => d.status === 'available').length,
    maintenanceDevices: devices.filter(d => d.status === 'maintenance').length,
    totalLicenses: licenses.length,
    usedSeats: licenses.reduce((sum, l) => sum + (l.used_seats || 0), 0),
    totalSeats: licenses.reduce((sum, l) => sum + (l.total_seats || 0), 0),
    expiringLicenses: licenses.filter(l => {
      const expiry = new Date(l.expiry_date);
      const thirtyDays = new Date();
      thirtyDays.setDate(thirtyDays.getDate() + 30);
      return expiry <= thirtyDays;
    }).length,
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
  };

  const getDeviceIcon = (type: string) => {
    const deviceType = DEVICE_TYPES.find(d => d.value === type);
    const Icon = deviceType?.icon || Package;
    return <Icon className="h-4 w-4" />;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      available: 'default',
      assigned: 'secondary',
      maintenance: 'outline',
      retired: 'destructive',
      lost: 'destructive',
    };
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold">IT & Device Management</h2>
          <p className="text-muted-foreground mt-1">
            Manage hardware inventory, software licenses, and app access
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDeviceDialog} onOpenChange={setShowAddDeviceDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Laptop className="h-4 w-4 mr-2" />
                Add Device
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Hardware Device</DialogTitle>
                <DialogDescription>Add a new device to the inventory</DialogDescription>
              </DialogHeader>
              <AddDeviceForm 
                workspaceId={workspaceId}
                onSuccess={() => {
                  setShowAddDeviceDialog(false);
                  queryClient.invalidateQueries({ queryKey: ['it_hardware_inventory'] });
                }}
              />
            </DialogContent>
          </Dialog>
          <Dialog open={showAddLicenseDialog} onOpenChange={setShowAddLicenseDialog}>
            <DialogTrigger asChild>
              <Button>
                <Key className="h-4 w-4 mr-2" />
                Add License
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Software License</DialogTitle>
                <DialogDescription>Register a new software license</DialogDescription>
              </DialogHeader>
              <AddLicenseForm 
                workspaceId={workspaceId}
                onSuccess={() => {
                  setShowAddLicenseDialog(false);
                  queryClient.invalidateQueries({ queryKey: ['it_software_licenses'] });
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Devices</p>
                <p className="text-2xl font-bold">{stats.totalDevices}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-full">
                <Boxes className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div className="flex gap-2 mt-2 text-xs">
              <span className="text-green-600">{stats.availableDevices} available</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-amber-600">{stats.assignedDevices} assigned</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">License Seats</p>
                <p className="text-2xl font-bold">{stats.usedSeats}/{stats.totalSeats}</p>
              </div>
              <div className="p-2 bg-purple-100 rounded-full">
                <Key className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <div className="w-full bg-muted rounded-full h-2 mt-2">
              <div 
                className="bg-purple-600 h-2 rounded-full" 
                style={{ width: `${stats.totalSeats > 0 ? (stats.usedSeats / stats.totalSeats) * 100 : 0}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Assignments</p>
                <p className="text-2xl font-bold">{assignments.length}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-full">
                <UserCheck className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Devices with employees</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Expiring Soon</p>
                <p className="text-2xl font-bold text-amber-600">{stats.expiringLicenses}</p>
              </div>
              <div className="p-2 bg-amber-100 rounded-full">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Licenses expiring in 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="inventory">Hardware Inventory</TabsTrigger>
          <TabsTrigger value="licenses">Software Licenses</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="apps">App Access</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <CardTitle>Hardware Inventory</CardTitle>
              <CardDescription>All devices in your organization</CardDescription>
            </CardHeader>
            <CardContent>
              {devicesLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : devices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Laptop className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No devices in inventory</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={() => setShowAddDeviceDialog(true)}>
                    Add First Device
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset Tag</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Device</TableHead>
                      <TableHead>Serial</TableHead>
                      <TableHead>Condition</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {devices.map(device => (
                      <TableRow key={device.id}>
                        <TableCell className="font-mono font-medium">{device.asset_tag}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getDeviceIcon(device.device_type)}
                            <span className="capitalize">{device.device_type}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{device.manufacturer}</p>
                            <p className="text-sm text-muted-foreground">{device.model}</p>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{device.serial_number}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{device.condition}</Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(device.status)}</TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            disabled={device.status !== 'available'}
                            onClick={() => {
                              setSelectedDevice(device);
                              setShowAssignDialog(true);
                            }}
                          >
                            Assign
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="licenses">
          <Card>
            <CardHeader>
              <CardTitle>Software Licenses</CardTitle>
              <CardDescription>Manage software subscriptions and licenses</CardDescription>
            </CardHeader>
            <CardContent>
              {licenses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Key className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No licenses registered</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={() => setShowAddLicenseDialog(true)}>
                    Add First License
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Software</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Seats</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {licenses.map(license => (
                      <TableRow key={license.id}>
                        <TableCell className="font-medium">{license.software_name}</TableCell>
                        <TableCell>{license.vendor}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{license.license_type}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span>{license.used_seats}/{license.total_seats}</span>
                            <div className="w-16 bg-muted rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full" 
                                style={{ width: `${(license.used_seats / license.total_seats) * 100}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {license.expiry_date ? new Date(license.expiry_date).toLocaleDateString() : 'Perpetual'}
                        </TableCell>
                        <TableCell>
                          <Badge variant={license.status === 'active' ? 'default' : 'destructive'}>
                            {license.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assignments">
          <Card>
            <CardHeader>
              <CardTitle>Device Assignments</CardTitle>
              <CardDescription>Track who has which devices</CardDescription>
            </CardHeader>
            <CardContent>
              {assignments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No active assignments</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Device</TableHead>
                      <TableHead>Asset Tag</TableHead>
                      <TableHead>Assigned Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignments.map((assignment: any) => (
                      <TableRow key={assignment.id}>
                        <TableCell className="font-medium">
                          {assignment.employee?.first_name} {assignment.employee?.last_name}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getDeviceIcon(assignment.device?.device_type)}
                            <span>{assignment.device?.manufacturer} {assignment.device?.model}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono">{assignment.device?.asset_tag}</TableCell>
                        <TableCell>{new Date(assignment.assigned_date).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant="default">{assignment.status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="apps">
          <Card>
            <CardHeader>
              <CardTitle>App Access</CardTitle>
              <CardDescription>SaaS and internal app provisioning</CardDescription>
            </CardHeader>
            <CardContent>
              {appAccess.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Shield className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No app access records</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>App</TableHead>
                      <TableHead>Access Level</TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead>Provisioned</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appAccess.map((access: any) => (
                      <TableRow key={access.id}>
                        <TableCell className="font-medium">
                          {access.employee?.first_name} {access.employee?.last_name}
                        </TableCell>
                        <TableCell>{access.app_name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{access.access_level}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{access.user_account}</TableCell>
                        <TableCell>{new Date(access.provisioned_date).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant={access.status === 'active' ? 'default' : 'secondary'}>
                            {access.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Assign Device Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Device</DialogTitle>
            <DialogDescription>
              Assign {selectedDevice?.manufacturer} {selectedDevice?.model} to an employee
            </DialogDescription>
          </DialogHeader>
          <AssignDeviceForm 
            device={selectedDevice}
            workspaceId={workspaceId}
            onSuccess={() => {
              setShowAssignDialog(false);
              setSelectedDevice(null);
              queryClient.invalidateQueries({ queryKey: ['it'] });
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Sub-components
function AddDeviceForm({ workspaceId, onSuccess }: { workspaceId?: string; onSuccess: () => void }) {
  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from('it_hardware_inventory').insert({
        ...data,
        workspace_id: workspaceId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Device added to inventory');
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(`Failed to add device: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: any = {};
    formData.forEach((value, key) => {
      data[key] = value;
    });
    if (data.purchase_price) data.purchase_price = parseFloat(data.purchase_price);
    mutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Asset Tag *</Label>
          <Input name="asset_tag" required placeholder="e.g., LAP-2024-001" />
        </div>
        <div>
          <Label>Device Type *</Label>
          <Select name="device_type" required>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {DEVICE_TYPES.map(type => (
                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Manufacturer</Label>
          <Input name="manufacturer" placeholder="e.g., Dell, Apple, HP" />
        </div>
        <div>
          <Label>Model</Label>
          <Input name="model" placeholder="e.g., MacBook Pro 14" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Serial Number</Label>
          <Input name="serial_number" placeholder="Device serial number" />
        </div>
        <div>
          <Label>Purchase Price (₦)</Label>
          <Input name="purchase_price" type="number" placeholder="0.00" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Purchase Date</Label>
          <Input name="purchase_date" type="date" />
        </div>
        <div>
          <Label>Warranty Expiry</Label>
          <Input name="warranty_expiry" type="date" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Condition</Label>
          <Select name="condition" defaultValue="new">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="good">Good</SelectItem>
              <SelectItem value="fair">Fair</SelectItem>
              <SelectItem value="poor">Poor</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Location</Label>
          <Input name="location" placeholder="e.g., Lagos Office" />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Adding...' : 'Add Device'}
        </Button>
      </div>
    </form>
  );
}

function AddLicenseForm({ workspaceId, onSuccess }: { workspaceId?: string; onSuccess: () => void }) {
  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from('it_software_licenses').insert({
        ...data,
        workspace_id: workspaceId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('License registered');
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(`Failed to add license: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: any = {};
    formData.forEach((value, key) => {
      data[key] = value;
    });
    if (data.total_seats) data.total_seats = parseInt(data.total_seats);
    if (data.cost_per_seat) data.cost_per_seat = parseFloat(data.cost_per_seat);
    if (data.total_cost) data.total_cost = parseFloat(data.total_cost);
    mutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Software Name *</Label>
          <Input name="software_name" required placeholder="e.g., Microsoft 365" />
        </div>
        <div>
          <Label>Vendor</Label>
          <Input name="vendor" placeholder="e.g., Microsoft" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>License Type *</Label>
          <Select name="license_type" required>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="subscription">Subscription</SelectItem>
              <SelectItem value="perpetual">Perpetual</SelectItem>
              <SelectItem value="per_seat">Per Seat</SelectItem>
              <SelectItem value="concurrent">Concurrent</SelectItem>
              <SelectItem value="site">Site License</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Total Seats</Label>
          <Input name="total_seats" type="number" placeholder="0" />
        </div>
      </div>
      <div>
        <Label>License Key</Label>
        <Input name="license_key" type="password" placeholder="Enter license key" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Cost per Seat (₦)</Label>
          <Input name="cost_per_seat" type="number" placeholder="0.00" />
        </div>
        <div>
          <Label>Total Cost (₦)</Label>
          <Input name="total_cost" type="number" placeholder="0.00" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Purchase Date</Label>
          <Input name="purchase_date" type="date" />
        </div>
        <div>
          <Label>Expiry Date</Label>
          <Input name="expiry_date" type="date" />
        </div>
      </div>
      <div>
        <Label>Admin Portal URL</Label>
        <Input name="admin_portal_url" type="url" placeholder="https://..." />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Adding...' : 'Add License'}
        </Button>
      </div>
    </form>
  );
}

function AssignDeviceForm({ device, workspaceId, onSuccess }: { device: HardwareDevice | null; workspaceId?: string; onSuccess: () => void }) {
  const queryClient = useQueryClient();
  
  const { data: employees } = useQuery({
    queryKey: ['employees_for_assignment', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('id, first_name, last_name, department')
        .eq('workspace_id', workspaceId)
        .in('employment_status', ['full_time', 'part_time', 'contract']);
      if (error) throw error;
      return data;
    },
    enabled: !!workspaceId,
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      // Create assignment
      const { error: assignError } = await supabase.from('it_device_assignments').insert({
        device_id: device?.id,
        employee_id: data.employee_id,
        workspace_id: workspaceId,
        assigned_date: new Date().toISOString().split('T')[0],
        condition_at_assignment: device?.condition,
        assignment_notes: data.notes,
      });
      if (assignError) throw assignError;

      // Update device status
      const { error: deviceError } = await supabase
        .from('it_hardware_inventory')
        .update({ status: 'assigned' })
        .eq('id', device?.id);
      if (deviceError) throw deviceError;
    },
    onSuccess: () => {
      toast.success('Device assigned successfully');
      queryClient.invalidateQueries({ queryKey: ['it'] });
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(`Failed to assign device: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    mutation.mutate({
      employee_id: formData.get('employee_id'),
      notes: formData.get('notes'),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Employee *</Label>
        <Select name="employee_id" required>
          <SelectTrigger>
            <SelectValue placeholder="Select employee" />
          </SelectTrigger>
          <SelectContent>
            {employees?.map(emp => (
              <SelectItem key={emp.id} value={emp.id}>
                {emp.first_name} {emp.last_name} - {emp.department}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Notes</Label>
        <Textarea name="notes" placeholder="Assignment notes..." />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Assigning...' : 'Assign Device'}
        </Button>
      </div>
    </form>
  );
}
