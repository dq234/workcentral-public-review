
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus, User } from 'lucide-react';

interface EmployeesListProps {
  limit?: number;
}

const EmployeesList: React.FC<EmployeesListProps> = ({ limit = 5 }) => {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">Recent Employees</CardTitle>
        <Button variant="outline" size="icon" className="h-8 w-8">
          <UserPlus className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        {Array.from({ length: limit }).map((_, i) => (
          <div 
            key={i} 
            className="flex items-center justify-between py-2 border-b last:border-0"
          >
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="font-medium">Employee {i + 1}</div>
                <div className="text-xs text-muted-foreground">
                  {i % 3 === 0 ? "Engineering" : i % 3 === 1 ? "Marketing" : "Sales"}
                </div>
              </div>
            </div>
            <div className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
              Active
            </div>
          </div>
        ))}
        <Button variant="ghost" className="w-full mt-2 text-xs" size="sm">
          View All Employees
        </Button>
      </CardContent>
    </Card>
  );
};

export default EmployeesList;
