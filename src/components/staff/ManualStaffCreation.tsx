import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { Copy, Eye, EyeOff } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface StaffResult {
  email: string;
  success: boolean;
  temporaryPassword?: string;
  error?: string;
  userId?: string;
}

const ManualStaffCreation: React.FC = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const [isCreating, setIsCreating] = useState(false);
  const [results, setResults] = useState<StaffResult[]>([]);
  const [showPasswords, setShowPasswords] = useState(false);

  // Predefined staff data from the screenshot
  const staffData = [
    { email: 'micheal@workcentral.ng', firstName: 'Micheal', lastName: 'Soetan', position: 'Chief Operating Officer', internalTeamRole: 'operations_team', department: 'Operations', appRole: 'admin', employeeId: 'WC002', salary: 520000 },
    { email: 'opeyemi.abdul@workcentral.ng', firstName: 'Opeyemi', lastName: 'Abdul', position: 'HR Manager', internalTeamRole: 'hr_team', department: 'Human Resources', appRole: 'manager', employeeId: 'WC003', salary: 300000 },
    { email: 'olanike@workcentral.io', firstName: 'Olanike', lastName: 'Bello', position: 'Business Development Manager', internalTeamRole: 'sales_team', department: 'Sales/Marketing', appRole: 'manager', employeeId: 'WC004', salary: 238000 },
    { email: 'israel@workcentral.info', firstName: 'Israel', lastName: 'Ibobo', position: 'Head of Operations', internalTeamRole: 'operations_team', department: 'Operations', appRole: 'manager', employeeId: 'WC005', salary: 210000 },
    { email: 'jumoke@workcentral.ng', firstName: 'Olajumoke', lastName: 'Amusan', position: 'Customer Support Executive', internalTeamRole: 'operations_team', department: 'Customer Support', appRole: 'member', employeeId: 'WC006', salary: 112000 },
    { email: 'shola@workcentral.info', firstName: 'Shola', lastName: 'Agbele', position: 'Customer Support Executive', internalTeamRole: 'operations_team', department: 'Customer Support', appRole: 'member', employeeId: 'WC007', salary: 112000 },
    { email: 'emmanuel@workcentral.info', firstName: 'Emmanuel', lastName: 'Alakpa', position: 'Customer Support Executive', internalTeamRole: 'operations_team', department: 'Customer Support', appRole: 'member', employeeId: 'WC008', salary: 100000 },
    { email: 'tolulope@workcentral.io', firstName: 'Tolulope', lastName: 'Afolayan', position: 'Sales Executive', internalTeamRole: 'sales_team', department: 'Sales/Marketing', appRole: 'member', employeeId: 'WC009', salary: 250000 },
    { email: 'amarachi.a@workcentral.io', firstName: 'Amarachi', lastName: 'Agwu', position: 'Office Assistant', internalTeamRole: 'admin_team', department: 'Admin', appRole: 'member', employeeId: 'WC010', salary: 70000 },
    { email: 'amarachi.l@workcentral.io', firstName: 'Amarachi', lastName: 'Leonard', position: 'Office Assistant', internalTeamRole: 'admin_team', department: 'Admin', appRole: 'member', employeeId: 'WC011', salary: 98000 },
    { email: 'blossom@workcentral.io', firstName: 'Blossom', lastName: 'Johnfinlay', position: 'Digital Marketing Intern', internalTeamRole: 'sales_team', department: 'Sales/Marketing', appRole: 'member', employeeId: 'WC012', salary: 50000 },
    { email: 'ayoola@workcentral.io', firstName: 'Ayoola', lastName: 'Olasiyan', position: 'Data Analyst Intern', internalTeamRole: 'sales_team', department: 'Sales/Marketing', appRole: 'member', employeeId: 'WC013', salary: 50000 },
    { email: 'joseph@workcentral.io', firstName: 'Joseph', lastName: 'Oloowokere', position: 'Digital Marketing Intern', internalTeamRole: 'sales_team', department: 'Sales/Marketing', appRole: 'member', employeeId: 'WC014', salary: 50000 }
  ];

  const handleCreateStaff = async () => {
    if (!user || !activeWorkspace) {
      toast.error('User or workspace not available');
      return;
    }

    setIsCreating(true);
    setResults([]);

    try {
      const { data, error } = await supabase.functions.invoke('manual-staff-creation', {
        body: {
          staffMembers: staffData,
          workspaceId: activeWorkspace.id,
          createdBy: user.id
        }
      });

      if (error) throw error;

      setResults(data.results);
      
      const successCount = data.results.filter((r: StaffResult) => r.success).length;
      const failureCount = data.results.filter((r: StaffResult) => !r.success).length;
      
      toast.success(`Staff creation completed: ${successCount} successful, ${failureCount} failed`);
      
    } catch (error: any) {
      console.error('Error creating staff:', error);
      toast.error(error.message || 'Failed to create staff members');
    } finally {
      setIsCreating(false);
    }
  };

  const copyPassword = (password: string) => {
    navigator.clipboard.writeText(password);
    toast.success('Password copied to clipboard');
  };

  const copyAllCredentials = () => {
    const credentials = results
      .filter(r => r.success && r.temporaryPassword)
      .map(r => `${r.email}: ${r.temporaryPassword}`)
      .join('\n');
    
    navigator.clipboard.writeText(credentials);
    toast.success('All credentials copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Manual Staff Creation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertDescription>
              This will create {staffData.length} staff accounts with temporary passwords that must be changed on first login.
            </AlertDescription>
          </Alert>

          <div className="flex gap-2">
            <Button 
              onClick={handleCreateStaff}
              disabled={isCreating}
              size="lg"
            >
              {isCreating ? 'Creating Staff...' : `Create ${staffData.length} Staff Members`}
            </Button>
          </div>

          {results.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Creation Results</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPasswords(!showPasswords)}
                  >
                    {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    {showPasswords ? 'Hide' : 'Show'} Passwords
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyAllCredentials}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy All Credentials
                  </Button>
                </div>
              </div>

              <div className="grid gap-2 max-h-96 overflow-y-auto">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      result.success 
                        ? 'bg-success/10 border-success/20' 
                        : 'bg-destructive/10 border-destructive/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{result.email}</p>
                        {result.success ? (
                          showPasswords && result.temporaryPassword && (
                            <div className="flex items-center gap-2 mt-1">
                              <code className="text-sm bg-muted px-2 py-1 rounded">
                                {result.temporaryPassword}
                              </code>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyPassword(result.temporaryPassword!)}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          )
                        ) : (
                          <p className="text-sm text-destructive">{result.error}</p>
                        )}
                      </div>
                      <div className={`px-2 py-1 rounded text-xs ${
                        result.success 
                          ? 'bg-success text-success-foreground' 
                          : 'bg-destructive text-destructive-foreground'
                      }`}>
                        {result.success ? 'Success' : 'Failed'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ManualStaffCreation;