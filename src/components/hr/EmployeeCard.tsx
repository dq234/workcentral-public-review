import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  UserPlus, 
  Calendar, 
  TrendingUp, 
  Award, 
  Clock, 
  CheckCircle,
  AlertCircle,
  DollarSign,
  Building,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { Employee } from '@/modules/hrm/types';
import { formatCurrency } from '@/utils/currency';

interface EmployeeCardProps {
  employee: Employee;
  onEdit?: (employee: Employee) => void;
  showSalary?: boolean;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ 
  employee, 
  onEdit, 
  showSalary = false 
}) => {
  const getStatusBadge = () => {
    switch (employee.status) {
      case 'active':
        return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
      case 'on_leave':
        return <Badge variant="secondary">On Leave</Badge>;
      case 'inactive':
        return <Badge variant="destructive">Inactive</Badge>;
      case 'terminated':
        return <Badge variant="outline">Terminated</Badge>;
      default:
        return <Badge variant="secondary">{employee.status}</Badge>;
    }
  };

  const getEmploymentTypeIcon = () => {
    // Mock employment type based on position or default
    const empType = employee.position?.toLowerCase().includes('contract') ? 'contract' : 'full_time';
    if (empType === 'full_time') {
      return <Clock className="h-4 w-4 text-blue-500" />;
    } else {
      return <Award className="h-4 w-4 text-purple-500" />;
    }
  };

  const initials = `${employee.first_name.charAt(0)}${employee.last_name.charAt(0)}`;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg font-semibold">
                {employee.first_name} {employee.last_name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {employee.job_title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getEmploymentTypeIcon()}
            {getStatusBadge()}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Mail className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground truncate">{employee.email}</span>
            </div>
            {employee.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">{employee.phone}</span>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Building className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">ID: {employee.employee_id}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">
                Joined {new Date(employee.hire_date).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {showSalary && employee.salary && (
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Salary</span>
              <span className="font-semibold">
                ${employee.salary.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {onEdit && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(employee)}
            className="w-full"
          >
            View Details
          </Button>
        )}
      </CardContent>
    </Card>
  );
};