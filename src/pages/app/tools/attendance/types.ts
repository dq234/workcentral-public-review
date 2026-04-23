
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn?: string;
  checkOut?: string | null;
  status: 'present' | 'late' | 'absent' | 'wfh' | 'weekend' | 'holiday' | 'halfDay';
  workHours: number;
  notes?: string;
  approvedBy?: string;
  location?: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  profileImage?: string;
}

export interface TimeOffRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  type: 'vacation' | 'sick' | 'personal' | 'other';
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
}

export interface AttendanceStats {
  present: number;
  absent: number;
  late: number;
  onLeave: number;
  total: number;
  averageWorkHours: number;
  attendanceRate: number;
}

export interface AttendancePolicy {
  id: string;
  name: string;
  description: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  flexTimeEnabled: boolean;
  flexTimeStart?: string;
  flexTimeEnd?: string;
  coreHoursStart?: string;
  coreHoursEnd?: string;
  lateThresholdMinutes: number;
  workWeekDays: string[]; // e.g., ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceReport {
  id: string;
  name: string;
  type: 'summary' | 'employee' | 'department' | 'absence' | 'custom';
  dateRange: {
    start: string;
    end: string;
  };
  createdBy: string;
  createdAt: string;
  downloadUrl?: string;
  filters?: Record<string, any>;
}
