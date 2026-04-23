import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { 
  UserPlus2, 
  Shield, 
  Building, 
  Lock,
  Key,
  CheckCircle,
  Users,
  AlertCircle,
  FileText,
  Download
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type AppRole = 'super_admin' | 'admin' | 'manager' | 'member';
type InternalTeamRole = 'sales_team' | 'support_team' | 'finance_team' | 'hr_team' | 'legal_team' | 'executive_team';

interface ManualStaffData {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  position: string;
  department: string;
  startDate: string;
  salary?: number;
  appRole: AppRole;
  internalTeamRole: InternalTeamRole;
  tempPassword: string;
  skipEmailVerification: boolean;
  immediateActivation: boolean;
  generateAccessCode: boolean;
  notes?: string;
}

interface ManualStaffOnboardingProps {
  onSwitchToBulkImport?: () => void;
}

const ManualStaffOnboarding: React.FC<ManualStaffOnboardingProps> = ({ onSwitchToBulkImport }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [createdStaff, setCreatedStaff] = useState<any[]>([]);
  
  const [formData, setFormData] = useState<ManualStaffData>({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    position: '',
    department: '',
    startDate: '',
    salary: undefined,
    appRole: 'manager',
    internalTeamRole: 'support_team',
    tempPassword: '',
    skipEmailVerification: true,
    immediateActivation: true,
    generateAccessCode: true,
    notes: ''
  });

  const internalTeams = [
    { value: 'sales_team', label: 'Sales Team', icon: '💼', modules: ['CRM', 'Sales'] },
    { value: 'support_team', label: 'Customer Support', icon: '🎧', modules: ['CRM', 'Support'] },
    { value: 'finance_team', label: 'Finance Team', icon: '💰', modules: ['Finance', 'CRM'] },
    { value: 'hr_team', label: 'HR Team', icon: '👥', modules: ['HR', 'CRM'] },
    { value: 'legal_team', label: 'Legal Team', icon: '⚖️', modules: ['Legal', 'CRM'] },
    { value: 'executive_team', label: 'Executive Team', icon: '🏢', modules: ['Executive', 'All Modules'] }
  ];

  const departments = [
    'Sales', 'Customer Support', 'Finance', 'Human Resources', 
    'Legal', 'Executive', 'Engineering', 'Marketing', 'Operations'
  ];

  const baseRoles = [
    { value: 'manager', label: 'Manager', description: 'Standard management access with module permissions' },
    { value: 'admin', label: 'Admin', description: 'Administrative access with user management' },
    { value: 'super_admin', label: 'Super Admin', description: 'Full system access and control' }
  ];

  const updateFormData = (field: keyof ManualStaffData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    updateFormData('tempPassword', password);
  };

  const generateAccessCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    return code;
  };

  const getModulesForTeam = (teamRole: InternalTeamRole): string[] => {
    const team = internalTeams.find(t => t.value === teamRole);
    return team?.modules || [];
  };

  const handleManualCreate = async () => {
    if (!formData.email || !formData.firstName || !formData.lastName || !formData.position) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      // Generate access code if requested
      const accessCode = formData.generateAccessCode ? generateAccessCode() : null;
      
      // Call edge function to create staff account directly
      const { data, error } = await supabase.functions.invoke('manual-staff-creation', {
        body: {
          operation: 'create_staff_direct',
          staffData: {
            ...formData,
            accessCode,
            modules: getModulesForTeam(formData.internalTeamRole)
          }
        }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      const newStaff = {
        ...formData,
        id: data.userId,
        accessCode,
        modules: getModulesForTeam(formData.internalTeamRole),
        createdAt: new Date().toISOString()
      };

      setCreatedStaff(prev => [...prev, newStaff]);

      toast.success('Staff member created successfully! 🎉', {
        description: `${formData.firstName} has been added with immediate access.`
      });
      
      // Reset form
      setFormData({
        email: '',
        firstName: '',
        lastName: '',
        phone: '',
        position: '',
        department: '',
        startDate: '',
        salary: undefined,
        appRole: 'manager',
        internalTeamRole: 'support_team',
        tempPassword: '',
        skipEmailVerification: true,
        immediateActivation: true,
        generateAccessCode: true,
        notes: ''
      });
      
    } catch (error) {
      console.error('Error creating staff:', error);
      toast.error('Failed to create staff member. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const exportCredentials = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Name,Email,Position,Department,Role,Team,Temporary Password,Access Code,Modules\n" +
      createdStaff.map(staff => 
        `"${staff.firstName} ${staff.lastName}","${staff.email}","${staff.position}","${staff.department}","${staff.appRole}","${staff.internalTeamRole}","${staff.tempPassword}","${staff.accessCode || 'N/A'}","${staff.modules.join('; ')}"`
      ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `staff_credentials_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <UserPlus2 className="h-12 w-12 text-primary" />
        </div>
        <h2 className="text-3xl font-bold">Manual Staff Onboarding</h2>
        <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
          Create staff accounts directly without email dependency. Perfect for bypassing domain restrictions 
          and providing immediate access with granular role control.
        </p>
      </div>

      {/* Key Features */}
      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Shield className="h-5 w-5 mr-2" />
            Manual Onboarding Benefits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <div className="font-medium text-sm">No Email Dependencies</div>
                <div className="text-xs text-muted-foreground">Bypass domain restrictions</div>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Key className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <div className="font-medium text-sm">Immediate Access</div>
                <div className="text-xs text-muted-foreground">Skip verification steps</div>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Building className="h-5 w-5 text-purple-600 mt-0.5" />
              <div>
                <div className="font-medium text-sm">Granular Control</div>
                <div className="text-xs text-muted-foreground">Module-level permissions</div>
              </div>
            </div>
              <div className="flex items-start space-x-3 cursor-pointer hover:bg-muted/50 p-2 rounded-md transition-colors" onClick={onSwitchToBulkImport}>
                <Users className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">Bulk Operations</div>
                  <div className="text-xs text-muted-foreground">Import multiple staff via CSV</div>
                </div>
              </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Create Staff Account</CardTitle>
              <CardDescription>
                Directly create staff accounts with immediate activation and role assignment
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div>
                <h4 className="font-medium mb-3">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => updateFormData('firstName', e.target.value)}
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => updateFormData('lastName', e.target.value)}
                      placeholder="Doe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      placeholder="john.doe@company.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => updateFormData('phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Position Details */}
              <div>
                <h4 className="font-medium mb-3">Position & Department</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="position">Job Title *</Label>
                    <Input
                      id="position"
                      value={formData.position}
                      onChange={(e) => updateFormData('position', e.target.value)}
                      placeholder="Customer Success Manager"
                    />
                  </div>
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select value={formData.department} onValueChange={(value) => updateFormData('department', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map(dept => (
                          <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => updateFormData('startDate', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="salary">Annual Salary</Label>
                    <Input
                      id="salary"
                      type="number"
                      value={formData.salary || ''}
                      onChange={(e) => updateFormData('salary', e.target.value ? Number(e.target.value) : undefined)}
                      placeholder="75000"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Role & Access Control */}
              <div>
                <h4 className="font-medium mb-3">Role & Access Control</h4>
                
                <div className="space-y-4">
                  <div>
                    <Label>Application Role *</Label>
                    <div className="grid grid-cols-1 gap-3 mt-2">
                      {baseRoles.map(role => (
                        <Card 
                          key={role.value} 
                          className={`cursor-pointer transition-all ${
                            formData.appRole === role.value ? 'ring-2 ring-primary bg-primary/5' : 'hover:shadow-md'
                          }`}
                          onClick={() => updateFormData('appRole', role.value)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center space-x-3">
                              <input
                                type="radio"
                                name="appRole"
                                value={role.value}
                                checked={formData.appRole === role.value}
                                onChange={() => updateFormData('appRole', role.value)}
                                className="text-primary"
                              />
                              <div>
                                <div className="font-medium">{role.label}</div>
                                <div className="text-sm text-muted-foreground">{role.description}</div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Internal Team & Module Access *</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                      {internalTeams.map(team => (
                        <Card 
                          key={team.value} 
                          className={`cursor-pointer transition-all ${
                            formData.internalTeamRole === team.value ? 'ring-2 ring-primary bg-primary/5' : 'hover:shadow-md'
                          }`}
                          onClick={() => updateFormData('internalTeamRole', team.value)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start space-x-3">
                              <div className="text-2xl">{team.icon}</div>
                              <div className="flex-1">
                                <div className="font-medium">{team.label}</div>
                                <div className="text-xs text-muted-foreground mb-2">
                                  Modules: {team.modules.join(', ')}
                                </div>
                                <input
                                  type="radio"
                                  name="internalTeamRole"
                                  value={team.value}
                                  checked={formData.internalTeamRole === team.value}
                                  onChange={() => updateFormData('internalTeamRole', team.value)}
                                  className="mt-1"
                                />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Security & Access */}
              <div>
                <h4 className="font-medium mb-3">Security & Access Settings</h4>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="tempPassword">Temporary Password</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="tempPassword"
                        type="text"
                        value={formData.tempPassword}
                        onChange={(e) => updateFormData('tempPassword', e.target.value)}
                        placeholder="Auto-generate or enter custom password"
                      />
                      <Button type="button" variant="outline" onClick={generateRandomPassword}>
                        Generate
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="skipEmailVerification"
                        checked={formData.skipEmailVerification}
                        onCheckedChange={(checked) => updateFormData('skipEmailVerification', checked)}
                      />
                      <Label htmlFor="skipEmailVerification">Skip email verification</Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="immediateActivation"
                        checked={formData.immediateActivation}
                        onCheckedChange={(checked) => updateFormData('immediateActivation', checked)}
                      />
                      <Label htmlFor="immediateActivation">Immediate account activation</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="generateAccessCode"
                        checked={formData.generateAccessCode}
                        onCheckedChange={(checked) => updateFormData('generateAccessCode', checked)}
                      />
                      <Label htmlFor="generateAccessCode">Generate access code for manual distribution</Label>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Notes */}
              <div>
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => updateFormData('notes', e.target.value)}
                  placeholder="Any additional information or special instructions..."
                  rows={3}
                />
              </div>

              <Button 
                onClick={handleManualCreate}
                disabled={isSubmitting || !formData.email || !formData.firstName || !formData.lastName}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? 'Creating Staff Account...' : 'Create Staff Account'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recently Created Staff */}
          {createdStaff.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Created Staff</CardTitle>
                  <Button variant="outline" size="sm" onClick={exportCredentials}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
                <CardDescription>
                  Recently created staff members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {createdStaff.slice(-5).map((staff, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="font-medium text-sm">
                        {staff.firstName} {staff.lastName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {staff.email}
                      </div>
                      <div className="flex items-center space-x-1 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {staff.appRole}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {internalTeams.find(t => t.value === staff.internalTeamRole)?.label}
                        </Badge>
                      </div>
                      {staff.accessCode && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Access Code: <span className="font-mono font-medium">{staff.accessCode}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Warning Notice */}
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center text-lg text-amber-800">
                <AlertCircle className="h-5 w-5 mr-2" />
                Important Notice
              </CardTitle>
            </CardHeader>
            <CardContent className="text-amber-700 text-sm space-y-2">
              <p>• Manually created accounts bypass email verification</p>
              <p>• Temporary passwords should be changed on first login</p>
              <p>• Access codes are for manual credential distribution</p>
              <p>• Export credentials before leaving this page</p>
            </CardContent>
          </Card>

          {/* Bulk Import */}
          {onSwitchToBulkImport && (
            <Card className="border-dashed cursor-pointer hover:shadow-md transition-shadow" onClick={onSwitchToBulkImport}>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <FileText className="h-5 w-5 mr-2" />
                  Bulk Import
                </CardTitle>
                <CardDescription>
                  Import multiple staff from CSV/Excel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  Switch to Bulk Import
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManualStaffOnboarding;