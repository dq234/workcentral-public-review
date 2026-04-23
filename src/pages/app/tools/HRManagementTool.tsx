
import React, { useState, useEffect } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import AIInsightsPanel from './components/AIInsightsPanel';
import AIToolsAssistant from './components/AIToolsAssistant';
import useToolsAI from './hooks/useToolsAI';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useEmployees } from './hr/hooks/useEmployees';
import { useLocation } from 'react-router-dom';
import EmployeeDetail from './hr/components/EmployeeDetail';
import JobPositionsTab from './hr/components/JobPositionsTab';
import HRToolHeader from './hr/components/HRToolHeader';
import EmployeesListTab from './hr/components/EmployeesListTab';
import DepartmentsTab from './hr/components/DepartmentsTab';
import AttendanceTab from './hr/components/AttendanceTab';
import PayrollTab from './hr/components/PayrollTab';
import AddEmployeeDialog from './hr/components/AddEmployeeDialog';

// Import REAL DB-backed HR components (not mock)
import EmployeeEngagement from '@/components/hr/enhanced/EmployeeEngagement';
import PerformanceManagement from '@/components/hr/enhanced/PerformanceManagement';
import BiometricAttendance from '@/components/hr/enhanced/BiometricAttendance';
import EmployeeWellbeing from '@/components/hr/enhanced/EmployeeWellbeing';
import PayrollManagement from '@/components/hr/enhanced/PayrollManagement';

// Import REAL DB-backed Leave Management from HRM module (not mock LeaveManagementTab)
import LeaveManagement from '@/modules/hrm/components/LeaveManagement';

// Import HRM module components
import { EmployeeDirectory, HRAnalyticsDashboard } from '@/modules/hrm';
import { ExternalLink, Grid3X3 } from 'lucide-react';

const HRManagementTool: React.FC = () => {
  const [showAIChat, setShowAIChat] = React.useState(false);
  const { aiState, generateAIInsight, dismissInsight } = useToolsAI();
  const [activeTab, setActiveTab] = useState('employees');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const location = useLocation();
  
  // Set the active tab based on the URL
  useEffect(() => {
    // If coming from the attendance route, switch to the attendance tab
    if (location.pathname.includes('attendance')) {
      setActiveTab('attendance');
    }
  }, [location]);
  
  const {
    employees,
    filteredEmployees,
    isLoading,
    searchQuery,
    setSearchQuery,
    sortField,
    sortOrder,
    handleSort,
    filterDepartment,
    setFilterDepartment,
    filterStatus,
    setFilterStatus,
    departments,
    hrStats,
    addEmployeeMutation,
    updateEmployeeMutation,
    deleteEmployeeMutation
  } = useEmployees();
  
  const handleEmployeeSelect = (employeeId: string) => {
    setSelectedEmployeeId(employeeId);
  };
  
  // Generate an HR insight when the tool loads
  React.useEffect(() => {
    if (aiState.aiInsights.filter(insight => insight.tool === 'HR').length === 0) {
      generateAIInsight('HR');
    }
  }, []);
  
  const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);
  
  return (
    <div className="space-y-6">
      <HRToolHeader 
        showAIChat={showAIChat} 
        setShowAIChat={setShowAIChat} 
      />
      
      <div className="flex gap-6">
        <div className={`${showAIChat ? 'w-2/3' : 'w-full'}`}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex justify-between items-center mb-6">
            <TabsList className="grid w-full grid-cols-8">
                <TabsTrigger value="employees">Employees</TabsTrigger>
                <TabsTrigger value="attendance">Attendance</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="engagement">Engagement</TabsTrigger>
                <TabsTrigger value="leave">Leave</TabsTrigger>
                <TabsTrigger value="payroll">Payroll</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="more">More</TabsTrigger>
              </TabsList>
              
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.open('/internal/hr', '_blank')}
                  className="flex items-center gap-2"
                >
                  <Grid3X3 className="h-4 w-4" />
                  Full HR Dashboard
                  <ExternalLink className="h-3 w-3" />
                </Button>
                <Badge variant="secondary" className="text-xs">DB-Backed</Badge>
              </div>
              
              {activeTab === 'employees' && !selectedEmployeeId && (
                <AddEmployeeDialog 
                  addEmployeeMutation={addEmployeeMutation}
                  departments={departments}
                />
              )}
            </div>
            
            <TabsContent value="employees" className="space-y-6">
              {selectedEmployeeId && selectedEmployee ? (
                <EmployeeDetail 
                  employee={selectedEmployee}
                  onBack={() => setSelectedEmployeeId(null)}
                />
              ) : (
                <EmployeesListTab 
                  employees={employees}
                  filteredEmployees={filteredEmployees}
                  isLoading={isLoading}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  sortField={sortField}
                  sortOrder={sortOrder}
                  handleSort={handleSort}
                  filterDepartment={filterDepartment}
                  setFilterDepartment={setFilterDepartment}
                  filterStatus={filterStatus}
                  setFilterStatus={setFilterStatus}
                  departments={departments}
                  hrStats={hrStats}
                  addEmployeeMutation={addEmployeeMutation}
                  updateEmployeeMutation={updateEmployeeMutation}
                  deleteEmployeeMutation={deleteEmployeeMutation}
                  onEmployeeSelect={handleEmployeeSelect}
                />
              )}
            </TabsContent>
            
            <TabsContent value="attendance" className="space-y-6">
              <BiometricAttendance />
            </TabsContent>
            
            <TabsContent value="performance" className="space-y-6">
              <PerformanceManagement />
            </TabsContent>
            
            <TabsContent value="engagement" className="space-y-6">
              <EmployeeEngagement />
            </TabsContent>
            
            {/* REAL DB-BACKED LEAVE MANAGEMENT - No mock data */}
            <TabsContent value="leave" className="space-y-6">
              <LeaveManagement />
            </TabsContent>
            
            <TabsContent value="payroll" className="space-y-6">
              <PayrollManagement />
            </TabsContent>
            
            <TabsContent value="analytics" className="space-y-6">
              <HRAnalyticsDashboard />
            </TabsContent>
            
            <TabsContent value="more" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Department Tools</h3>
                  <Tabs defaultValue="departments" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="departments">Departments</TabsTrigger>
                      <TabsTrigger value="positions">Positions</TabsTrigger>
                    </TabsList>
                    <TabsContent value="departments">
                      <DepartmentsTab stats={hrStats} />
                    </TabsContent>
                    <TabsContent value="positions">
                      <JobPositionsTab />
                    </TabsContent>
                  </Tabs>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Enhanced Features</h3>
                  <EmployeeWellbeing />
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Employee Directory</h3>
                  <EmployeeDirectory />
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="mt-8">
            <h3 className="text-lg font-medium mb-4">AI-Powered Insights</h3>
            <AIInsightsPanel 
              insights={aiState.aiInsights.filter(insight => insight.tool === 'HR')}
              onDismiss={dismissInsight}
              onRefresh={() => generateAIInsight('HR')}
              isLoading={aiState.isAIProcessing}
            />
          </div>
        </div>
        
        {showAIChat && (
          <div className="w-1/3">
            <AIToolsAssistant toolContext="HR Management" />
          </div>
        )}
      </div>
    </div>
  );
};

export default HRManagementTool;