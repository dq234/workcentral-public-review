import React from 'react';
import { EmployeesList } from '@/components/hrm/EmployeesList';

const EmployeesPage: React.FC = () => {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Employees</h1>
        <p className="text-muted-foreground">
          Manage employee profiles, departments, and organizational structure
        </p>
      </div>
      
      <EmployeesList />
    </div>
  );
};

export default EmployeesPage;