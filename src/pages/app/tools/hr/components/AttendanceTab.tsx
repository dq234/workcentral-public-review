
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { User, Clock, AlertCircle, Check, Calendar, FileText, Search, Filter, Download, Plus } from 'lucide-react';
import AttendanceCalendar from './AttendanceCalendar';

const AttendanceTab: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('today');
  const [department, setDepartment] = useState('all');
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <h2 className="text-xl font-semibold">Attendance Management</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Record Attendance
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>
      
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="daily">Daily Records</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Time Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="engineering">Engineering</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
                <SelectItem value="hr">Human Resources</SelectItem>
                <SelectItem value="finance">Finance</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="bg-green-50">
              <CardContent className="p-4 flex flex-row items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Present</p>
                  <p className="text-2xl font-bold text-green-700">18</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                  <Check className="h-4 w-4 text-green-700" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-yellow-50">
              <CardContent className="p-4 flex flex-row items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Late</p>
                  <p className="text-2xl font-bold text-yellow-700">3</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-yellow-700" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-blue-50">
              <CardContent className="p-4 flex flex-row items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Work From Home</p>
                  <p className="text-2xl font-bold text-blue-700">5</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="h-4 w-4 text-blue-700" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-red-50">
              <CardContent className="p-4 flex flex-row items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Absent</p>
                  <p className="text-2xl font-bold text-red-700">1</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertCircle className="h-4 w-4 text-red-700" />
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Attendance Calendar</CardTitle>
            </CardHeader>
            <CardContent>
              <AttendanceCalendar />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="daily" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <CardTitle>Daily Attendance Records</CardTitle>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="search" 
                      placeholder="Search employee..." 
                      className="pl-8 w-full md:w-[200px]"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filters
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <div className="relative w-full overflow-auto">
                  <table className="w-full caption-bottom text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50 transition-colors">
                        <th className="h-10 px-4 text-left align-middle font-medium">Employee</th>
                        <th className="h-10 px-4 text-left align-middle font-medium">Department</th>
                        <th className="h-10 px-4 text-left align-middle font-medium">Clock In</th>
                        <th className="h-10 px-4 text-left align-middle font-medium">Clock Out</th>
                        <th className="h-10 px-4 text-left align-middle font-medium">Hours</th>
                        <th className="h-10 px-4 text-left align-middle font-medium">Status</th>
                        <th className="h-10 px-4 text-left align-middle font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle">John Doe</td>
                        <td className="p-4 align-middle">Engineering</td>
                        <td className="p-4 align-middle">09:00 AM</td>
                        <td className="p-4 align-middle">05:30 PM</td>
                        <td className="p-4 align-middle">8.5</td>
                        <td className="p-4 align-middle">
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                            Present
                          </span>
                        </td>
                        <td className="p-4 align-middle">
                          <Button variant="ghost" size="sm">View</Button>
                        </td>
                      </tr>
                      <tr className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle">Jane Smith</td>
                        <td className="p-4 align-middle">Marketing</td>
                        <td className="p-4 align-middle">09:15 AM</td>
                        <td className="p-4 align-middle">05:45 PM</td>
                        <td className="p-4 align-middle">8.5</td>
                        <td className="p-4 align-middle">
                          <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                            Late
                          </span>
                        </td>
                        <td className="p-4 align-middle">
                          <Button variant="ghost" size="sm">View</Button>
                        </td>
                      </tr>
                      <tr className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle">Michael Brown</td>
                        <td className="p-4 align-middle">Sales</td>
                        <td className="p-4 align-middle">08:45 AM</td>
                        <td className="p-4 align-middle">05:15 PM</td>
                        <td className="p-4 align-middle">8.5</td>
                        <td className="p-4 align-middle">
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                            Present
                          </span>
                        </td>
                        <td className="p-4 align-middle">
                          <Button variant="ghost" size="sm">View</Button>
                        </td>
                      </tr>
                      <tr className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle">Sarah Wilson</td>
                        <td className="p-4 align-middle">Finance</td>
                        <td className="p-4 align-middle">09:00 AM</td>
                        <td className="p-4 align-middle">--:-- --</td>
                        <td className="p-4 align-middle">--</td>
                        <td className="p-4 align-middle">
                          <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                            WFH
                          </span>
                        </td>
                        <td className="p-4 align-middle">
                          <Button variant="ghost" size="sm">View</Button>
                        </td>
                      </tr>
                      <tr className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-4 align-middle">Robert Johnson</td>
                        <td className="p-4 align-middle">HR</td>
                        <td className="p-4 align-middle">--:-- --</td>
                        <td className="p-4 align-middle">--:-- --</td>
                        <td className="p-4 align-middle">0</td>
                        <td className="p-4 align-middle">
                          <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                            Absent
                          </span>
                        </td>
                        <td className="p-4 align-middle">
                          <Button variant="ghost" size="sm">View</Button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <Card className="border-2 hover:border-primary hover:bg-muted/10 cursor-pointer transition-colors">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <FileText className="h-10 w-10 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Monthly Summary</h3>
                    <p className="text-sm text-muted-foreground">Comprehensive monthly attendance analysis for all employees</p>
                  </CardContent>
                </Card>
                <Card className="border-2 hover:border-primary hover:bg-muted/10 cursor-pointer transition-colors">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <User className="h-10 w-10 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Employee Details</h3>
                    <p className="text-sm text-muted-foreground">Detailed attendance records for individual employees</p>
                  </CardContent>
                </Card>
                <Card className="border-2 hover:border-primary hover:bg-muted/10 cursor-pointer transition-colors">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <AlertCircle className="h-10 w-10 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Absence Analysis</h3>
                    <p className="text-sm text-muted-foreground">Analyze patterns in employee absences and late arrivals</p>
                  </CardContent>
                </Card>
              </div>

              <Separator className="my-6" />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Recent Reports</h3>
                <div className="rounded-md border">
                  <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm">
                      <thead>
                        <tr className="border-b bg-muted/50 transition-colors">
                          <th className="h-10 px-4 text-left align-middle font-medium">Report Name</th>
                          <th className="h-10 px-4 text-left align-middle font-medium">Date Generated</th>
                          <th className="h-10 px-4 text-left align-middle font-medium">Created By</th>
                          <th className="h-10 px-4 text-left align-middle font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b transition-colors hover:bg-muted/50">
                          <td className="p-4 align-middle">February 2023 Summary</td>
                          <td className="p-4 align-middle">Mar 1, 2023</td>
                          <td className="p-4 align-middle">Admin User</td>
                          <td className="p-4 align-middle">
                            <Button variant="outline" size="sm">Download</Button>
                          </td>
                        </tr>
                        <tr className="border-b transition-colors hover:bg-muted/50">
                          <td className="p-4 align-middle">Q1 2023 Department Analysis</td>
                          <td className="p-4 align-middle">Apr 5, 2023</td>
                          <td className="p-4 align-middle">HR Manager</td>
                          <td className="p-4 align-middle">
                            <Button variant="outline" size="sm">Download</Button>
                          </td>
                        </tr>
                        <tr className="border-b transition-colors hover:bg-muted/50">
                          <td className="p-4 align-middle">John Doe - Annual Review</td>
                          <td className="p-4 align-middle">Jun 15, 2023</td>
                          <td className="p-4 align-middle">Department Head</td>
                          <td className="p-4 align-middle">
                            <Button variant="outline" size="sm">Download</Button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="policies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Policies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="bg-muted/50 p-4 rounded-md">
                  <h3 className="text-lg font-medium mb-2">Working Hours</h3>
                  <p className="text-sm text-muted-foreground mb-4">Standard working hours are 9:00 AM to 5:30 PM, Monday through Friday.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-1">Flex Time Policy</h4>
                      <p className="text-xs text-muted-foreground">Employees may arrive between 8:00 AM and 10:00 AM and leave between 4:30 PM and 6:30 PM, provided they complete 8 hours of work.</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-1">Core Hours</h4>
                      <p className="text-xs text-muted-foreground">All employees must be present during core hours of 10:00 AM to 4:00 PM unless on approved leave.</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-muted/50 p-4 rounded-md">
                  <h3 className="text-lg font-medium mb-2">Attendance Rules</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="bg-primary h-5 w-5 rounded-full flex items-center justify-center text-primary-foreground text-xs mt-0.5">1</span>
                      <span>Employees arriving more than 15 minutes late will be marked as "Late".</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-primary h-5 w-5 rounded-full flex items-center justify-center text-primary-foreground text-xs mt-0.5">2</span>
                      <span>Three late arrivals in a month may result in disciplinary action.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-primary h-5 w-5 rounded-full flex items-center justify-center text-primary-foreground text-xs mt-0.5">3</span>
                      <span>Unauthorized absences must be reported to HR within 24 hours.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-primary h-5 w-5 rounded-full flex items-center justify-center text-primary-foreground text-xs mt-0.5">4</span>
                      <span>Work from home requests must be approved at least 24 hours in advance except in emergencies.</span>
                    </li>
                  </ul>
                </div>
                
                <div className="bg-muted/50 p-4 rounded-md">
                  <h3 className="text-lg font-medium mb-2">Leave Policy</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium mb-1">Annual Leave</h4>
                      <p className="text-xs text-muted-foreground">Employees are entitled to 20 days of annual leave per calendar year, accrued at 1.67 days per month.</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-1">Sick Leave</h4>
                      <p className="text-xs text-muted-foreground">Employees are entitled to 10 days of sick leave per year. A medical certificate is required for absences exceeding 2 consecutive days.</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-1">Other Leave Types</h4>
                      <p className="text-xs text-muted-foreground">The company provides additional leave types including parental leave, bereavement leave, and study leave. See the full HR policy for details.</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AttendanceTab;
