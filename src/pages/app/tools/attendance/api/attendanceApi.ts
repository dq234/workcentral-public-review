
import { AttendanceRecord, AttendanceStats, TimeOffRequest, Employee } from '../types';

// API Functions — return empty data; populate from real backend
export const fetchAttendanceRecords = async (userId: string, date?: string): Promise<AttendanceRecord[]> => {
  return [];
};

export const fetchTimeOffRequests = async (userId: string): Promise<TimeOffRequest[]> => {
  return [];
};

export const fetchAttendanceStats = async (userId: string): Promise<AttendanceStats> => {
  return {
    present: 0,
    absent: 0,
    late: 0,
    onLeave: 0,
    total: 0,
    averageWorkHours: 0,
    attendanceRate: 0
  };
};

export const fetchEmployees = async (userId: string): Promise<Employee[]> => {
  return [];
};
