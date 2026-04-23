
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Mail, Phone, MapPin, Calendar, Building, User } from 'lucide-react';
import { Employee } from '../types';

interface EmployeeProfileProps {
  employee: Employee;
  showSensitiveInfo?: boolean;
}

const EmployeeProfile: React.FC<EmployeeProfileProps> = ({ employee, showSensitiveInfo = false }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'on_leave': return 'bg-yellow-100 text-yellow-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'terminated': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-lg">
                  {employee.first_name[0]}{employee.last_name[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold">{employee.first_name} {employee.last_name}</h2>
                <p className="text-muted-foreground">{employee.position || employee.job_title}</p>
                <p className="text-sm text-muted-foreground">{employee.department}</p>
              </div>
            </div>
            <Badge className={getStatusColor(employee.status)}>
              {employee.status.replace('_', ' ')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Contact Information
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{employee.email}</span>
                  </div>
                  {employee.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{employee.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  Employment Details
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{employee.department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>Hired on {new Date(employee.hire_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Employee ID:</span>
                    <span>{employee.employee_id}</span>
                  </div>
                </div>
              </div>
            </div>

            {showSensitiveInfo && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-3">Sensitive Information</h3>
                  <div className="space-y-2">
                    {employee.salary && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Salary:</span>
                        <span>${employee.salary.toLocaleString()}</span>
                      </div>
                    )}
                    {employee.manager_id && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Manager ID:</span>
                        <span>{employee.manager_id}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmployeeProfile;
