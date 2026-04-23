import React from 'react';
import { LeaveManagementList } from '@/components/hrm/LeaveManagementList';

const LeaveManagementPage: React.FC = () => {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Leave Management</h1>
        <p className="text-muted-foreground">
          Review and manage employee leave requests and approvals
        </p>
      </div>
      
      <LeaveManagementList />
    </div>
  );
};

export default LeaveManagementPage;