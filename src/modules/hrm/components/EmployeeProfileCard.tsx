
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Mail, Phone, MapPin, Calendar, Building } from 'lucide-react';
import { Employee } from '../types';

interface EmployeeProfileCardProps {
  employee: Employee;
  compact?: boolean;
}

const EmployeeProfileCard: React.FC<EmployeeProfileCardProps> = ({ 
  employee, 
  compact = false 
}) => {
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
    <Card className={compact ? 'p-4' : ''}>
      <CardHeader className={compact ? 'p-0 pb-3' : ''}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className={compact ? 'h-12 w-12' : 'h-14 w-14'}>
              <AvatarFallback className="text-sm">
                {employee.first_name[0]}{employee.last_name[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className={compact ? 'text-base' : 'text-lg'}>
                {employee.first_name} {employee.last_name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{employee.position}</p>
              <p className="text-xs text-muted-foreground">{employee.department}</p>
            </div>
          </div>
          <Badge className={getStatusColor(employee.status)}>
            {employee.status.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      
      {!compact && (
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{employee.email}</span>
            </div>
            
            {employee.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{employee.phone}</span>
              </div>
            )}
            
            <div className="flex items-center gap-2 text-sm">
              <Building className="h-4 w-4 text-muted-foreground" />
              <span>{employee.job_title}</span>
            </div>
            
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Hired {new Date(employee.hire_date).toLocaleDateString()}</span>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default EmployeeProfileCard;
