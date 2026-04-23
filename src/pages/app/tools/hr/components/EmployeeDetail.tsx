import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2 } from 'lucide-react';
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  Building,
  User,
  FileText,
  Clock
} from 'lucide-react';
import { Employee } from '../types';
import DocumentUpload from '@/components/documents/DocumentUpload';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface EmployeeDetailProps {
  employee: Employee;
  onBack: () => void;
}

const EmployeeDetail: React.FC<EmployeeDetailProps> = ({ employee, onBack }) => {
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch employee's leave balance from canonical table
  const { data: leaveBalances, isLoading: balancesLoading } = useQuery({
    queryKey: ['employee-leave-balances', employee.id],
    queryFn: async () => {
      // First find the employee record by matching name/email
      const { data: empData } = await supabase
        .from('employees')
        .select('id')
        .or(`email.eq.${employee.email},id.eq.${employee.id}`)
        .single();

      if (!empData) return null;

      const { data, error } = await supabase
        .from('leave_balances')
        .select('*')
        .eq('employee_id', empData.id)
        .eq('year', new Date().getFullYear());

      if (error) {
        console.error('Error fetching leave balances:', error);
        return null;
      }
      return data || [];
    },
  });

  // Fetch employee's leave requests from canonical table
  const { data: leaveRequests, isLoading: requestsLoading } = useQuery({
    queryKey: ['employee-leave-requests', employee.id],
    queryFn: async () => {
      const { data: empData } = await supabase
        .from('employees')
        .select('id')
        .or(`email.eq.${employee.email},id.eq.${employee.id}`)
        .single();

      if (!empData) return [];

      const { data, error } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('employee_id', empData.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching leave requests:', error);
        return [];
      }
      return data || [];
    },
  });

  // Fetch employee documents from storage
  const { data: documents } = useQuery({
    queryKey: ['employee-documents', employee.id],
    queryFn: async () => {
      try {
        const { data, error } = await supabase.storage
          .from('documents')
          .list(`employees/${employee.id}`, { limit: 10 });

        if (error) return [];

        return (data || []).map(file => ({
          id: file.id || file.name,
          name: file.name,
          type: file.metadata?.mimetype || 'application/octet-stream',
          size: file.metadata?.size || 0,
          uploaded_at: file.updated_at || new Date().toISOString(),
        }));
      } catch {
        return [];
      }
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'border-green-500 text-green-700 bg-green-50';
      case 'onLeave':
        return 'border-yellow-500 text-yellow-700 bg-yellow-50';
      case 'terminated':
        return 'border-destructive text-destructive bg-destructive/10';
      default:
        return 'border-muted text-muted-foreground bg-muted';
    }
  };

  const getLeaveStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'border-green-500 text-green-700 bg-green-50';
      case 'pending':
        return 'border-yellow-500 text-yellow-700 bg-yellow-50';
      case 'rejected':
        return 'border-destructive text-destructive bg-destructive/10';
      default:
        return 'border-muted text-muted-foreground bg-muted';
    }
  };

  // Calculate leave summary from balances
  const leaveSummary = leaveBalances
    ? leaveBalances.reduce(
        (acc, bal) => ({
          available: acc.available + (bal.annual_entitlement - bal.used_days - bal.pending_days),
          used: acc.used + bal.used_days,
          pending: acc.pending + bal.pending_days,
        }),
        { available: 0, used: 0, pending: 0 }
      )
    : { available: 0, used: 0, pending: 0 };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Employees
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employee Overview Card */}
        <Card className="lg:col-span-1">
          <CardHeader className="text-center">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-xl">{employee.name}</CardTitle>
            <Badge variant="outline" className={getStatusColor(employee.status)}>
              {employee.status === 'onLeave' ? 'On Leave' : employee.status.charAt(0).toUpperCase() + employee.status.slice(1)}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{employee.email}</span>
            </div>
            {employee.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{employee.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              <Building className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{employee.department}</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                Joined {employee.hireDate ? format(new Date(employee.hireDate), 'MMM d, yyyy') : 'N/A'}
              </span>
            </div>
            {employee.salary && (
              <div className="flex items-center gap-3">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  ${employee.salary.toLocaleString()}/year
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detailed Information */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="timeoff">Time Off</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Employment Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Position</label>
                    <p className="text-sm mt-1">{employee.position}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Department</label>
                    <p className="text-sm mt-1">{employee.department}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Employee ID</label>
                    <p className="text-sm mt-1">{employee.id.slice(0, 8)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Employment Status</label>
                    <p className="text-sm mt-1 capitalize">{employee.status === 'onLeave' ? 'On Leave' : employee.status}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="text-sm mt-1">{employee.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                    <p className="text-sm mt-1">{employee.phone || 'Not provided'}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents">
              <DocumentUpload
                entityId={employee.id}
                entityType="employee"
                existingDocuments={documents || []}
                onUploadComplete={(doc) => {
                  console.log('Document uploaded:', doc);
                }}
              />
            </TabsContent>

            <TabsContent value="timeoff" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Time Off Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {balancesLoading ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{leaveSummary.available}</p>
                        <p className="text-sm text-muted-foreground">Available Days</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-primary">{leaveSummary.used}</p>
                        <p className="text-sm text-muted-foreground">Used Days</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-yellow-600">{leaveSummary.pending}</p>
                        <p className="text-sm text-muted-foreground">Pending Requests</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Time Off Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  {requestsLoading ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : leaveRequests && leaveRequests.length > 0 ? (
                    <div className="space-y-3">
                      {leaveRequests.slice(0, 5).map((request: any) => (
                        <div
                          key={request.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <p className="font-medium capitalize">
                              {request.leave_type.replace('_', ' ')}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(request.start_date), 'MMM d, yyyy')}
                              {request.end_date !== request.start_date &&
                                ` - ${format(new Date(request.end_date), 'MMM d, yyyy')}`}
                            </p>
                          </div>
                          <Badge variant="outline" className={getLeaveStatusColor(request.status)}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No leave requests found
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Performance reviews data is managed through the internal HR portal
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetail;
