
export interface Employee {
  id: string;
  name: string;
  email: string;
  position: string;
  department: string;
  hireDate: string;
  status: 'active' | 'onLeave' | 'terminated';
  phone?: string;
  salary?: number;
  manager?: string;
  profileImage?: string;
}

export interface Department {
  id: string;
  name: string;
  head: string;
  employeeCount: number;
  budget: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'annual' | 'sick' | 'parental' | 'unpaid' | 'other';
  startDate: string;
  endDate: string;
  status: 'pending' | 'approved' | 'rejected';
  reason?: string;
  notes?: string;
}

export interface HRStats {
  totalEmployees: number;
  activeEmployees: number;
  departments: Record<string, number>;
  newHires: number;
  onLeave: number;
  openPositions: number;
}
