
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface AttendanceCalendarProps {
  employeeId?: string;
}

// Sample attendance data - in a real app, this would come from an API
const attendanceData = {
  '2023-11-01': 'present',
  '2023-11-02': 'present',
  '2023-11-03': 'present',
  '2023-11-06': 'present',
  '2023-11-07': 'late',
  '2023-11-08': 'present',
  '2023-11-09': 'present',
  '2023-11-10': 'present',
  '2023-11-13': 'present',
  '2023-11-14': 'present',
  '2023-11-15': 'absent',
  '2023-11-16': 'present',
  '2023-11-17': 'present',
  '2023-11-20': 'present',
  '2023-11-21': 'present',
  '2023-11-22': 'present',
  '2023-11-23': 'wfh', // work from home
  '2023-11-24': 'wfh',
  '2023-11-27': 'present',
  '2023-11-28': 'present',
  '2023-11-29': 'present',
  '2023-11-30': 'present',
};

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ employeeId }) => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [month, setMonth] = useState<Date | undefined>(new Date());
  const [selectedEmployee, setSelectedEmployee] = useState<string>(employeeId || 'all');
  
  // In a real app, this would fetch attendance data based on the selected month and employee
  const fetchAttendanceData = () => {
    return attendanceData;
  };
  
  const getAttendanceStatus = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return attendanceData[dateString as keyof typeof attendanceData];
  };
  
  // This function determines if a day has attendance data
  const dayHasAttendanceData = (date: Date) => {
    return getAttendanceStatus(date) !== undefined;
  };
  
  // This maps attendance status to appropriate class names
  const getStatusClass = (status: string | undefined): string => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'late':
        return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
      case 'absent':
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      case 'wfh':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      default:
        return '';
    }
  };
  
  // Create a modifiers object for the Calendar component
  const modifiers = {
    hasAttendance: dayHasAttendanceData,
  };
  
  // Create modifier styles for the Calendar component
  const modifierStyles = {
    hasAttendance: (day: Date) => {
      return getStatusClass(getAttendanceStatus(day));
    }
  };
  
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="outline" className="bg-green-100 text-green-800">Present</Badge>
        <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Late</Badge>
        <Badge variant="outline" className="bg-red-100 text-red-800">Absent</Badge>
        <Badge variant="outline" className="bg-blue-100 text-blue-800">Work From Home</Badge>
      </div>
      
      {!employeeId && (
        <div className="mb-4">
          <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select employee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Employees</SelectItem>
              <SelectItem value="1">Jane Smith</SelectItem>
              <SelectItem value="2">John Doe</SelectItem>
              <SelectItem value="3">Robert Johnson</SelectItem>
              <SelectItem value="4">Sarah Wilson</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        month={month}
        onMonthChange={setMonth}
        className="rounded-md border"
        modifiers={modifiers}
        modifiersStyles={modifierStyles}
      />
      
      {date && getAttendanceStatus(date) && (
        <div className="mt-4 p-3 border rounded-md">
          <h3 className="font-medium">
            {date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </h3>
          <div className="flex flex-wrap gap-2 mt-2">
            {getAttendanceStatus(date) === 'present' && (
              <Badge className="bg-green-100 text-green-800">Present</Badge>
            )}
            {getAttendanceStatus(date) === 'late' && (
              <Badge className="bg-yellow-100 text-yellow-800">Late (9:15 AM)</Badge>
            )}
            {getAttendanceStatus(date) === 'absent' && (
              <Badge className="bg-red-100 text-red-800">Absent</Badge>
            )}
            {getAttendanceStatus(date) === 'wfh' && (
              <Badge className="bg-blue-100 text-blue-800">Work From Home</Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceCalendar;
