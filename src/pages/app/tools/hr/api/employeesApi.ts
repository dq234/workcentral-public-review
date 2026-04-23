import { supabase } from '@/integrations/supabase/client';
import { Employee, HRStats } from '../types';

// ===================================================================
// DB-BACKED API - Uses canonical 'employees' table
// ===================================================================

/**
 * Fetch employees from canonical employees table
 * Workspace isolation is enforced by RLS
 */
export const fetchEmployees = async (userId: string, filterBy?: string): Promise<Employee[]> => {
  let query = supabase
    .from('employees')
    .select('*')
    .order('created_at', { ascending: false });

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching employees:', error);
    throw error;
  }

  // Map DB schema to component's Employee type
  const mappedEmployees: Employee[] = (data || []).map((emp) => ({
    id: emp.id,
    name: `${emp.first_name} ${emp.last_name}`.trim(),
    email: emp.email,
    position: emp.position_title || emp.position || 'Unassigned',
    department: emp.department || 'General',
    hireDate: emp.hire_date || emp.created_at?.split('T')[0] || '',
    status: mapEmploymentStatus(emp.employment_status as string | null),
    phone: emp.phone || undefined,
    salary: emp.salary_amount ? Number(emp.salary_amount) : (emp.salary ? Number(emp.salary) : undefined),
    profileImage: undefined,
  }));

  // Apply client-side filter if provided
  if (filterBy) {
    const filterLower = filterBy.toLowerCase();
    return mappedEmployees.filter(emp =>
      emp.name.toLowerCase().includes(filterLower) ||
      emp.department.toLowerCase().includes(filterLower) ||
      emp.position.toLowerCase().includes(filterLower) ||
      emp.email.toLowerCase().includes(filterLower)
    );
  }

  return mappedEmployees;
};

/**
 * Map DB employment_status to component status type
 * DB uses: active, on_leave, terminated, suspended (from employment_status_type enum)
 */
function mapEmploymentStatus(status: string | null | undefined): 'active' | 'onLeave' | 'terminated' {
  if (!status) return 'active';
  const normalizedStatus = status.toLowerCase();
  
  if (normalizedStatus === 'on_leave' || normalizedStatus === 'suspended') {
    return 'onLeave';
  }
  if (normalizedStatus === 'terminated') {
    return 'terminated';
  }
  // active, full_time, part_time, contract, intern all map to active
  return 'active';
}

/**
 * Get HR statistics from canonical tables
 */
export const getHRStats = async (userId: string): Promise<HRStats> => {
  // Fetch employees
  const { data: employees, error: empError } = await supabase
    .from('employees')
    .select('id, department, employment_status');

  if (empError) {
    console.error('Error fetching employee stats:', empError);
    throw empError;
  }

  // Fetch pending leave requests count
  const { count: pendingLeave, error: leaveError } = await supabase
    .from('leave_requests')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pending');

  if (leaveError) {
    console.error('Error fetching leave stats:', leaveError);
  }

  const empList = employees || [];

  // Calculate department breakdown
  const departments = empList.reduce((acc, emp) => {
    const dept = emp.department || 'General';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Count active employees (status not terminated or on_leave)
  const activeEmployees = empList.filter(emp => {
    const status = (emp.employment_status as string | null)?.toLowerCase();
    return !status || (status !== 'terminated' && status !== 'on_leave' && status !== 'suspended');
  }).length;

  const onLeave = empList.filter(emp => {
    const status = (emp.employment_status as string | null)?.toLowerCase();
    return status === 'on_leave' || status === 'suspended';
  }).length;

  return {
    totalEmployees: empList.length,
    activeEmployees,
    departments,
    newHires: 0, // Would need join with hire_date filter for accurate count
    onLeave,
    openPositions: pendingLeave || 0, // Reusing for pending leaves context
  };
};

/**
 * Add employee to canonical employees table
 */
export const addEmployee = async (userId: string, employee: Omit<Employee, 'id'>): Promise<Employee> => {
  // Get user's workspace
  const { data: profile } = await supabase
    .from('profiles')
    .select('workspace_id')
    .eq('id', userId)
    .single();

  const nameParts = employee.name.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Map component status to DB employment_status
  const dbStatus = employee.status === 'onLeave' ? 'on_leave' : 
                   employee.status === 'terminated' ? 'terminated' : 'active';

  const { data, error } = await supabase
    .from('employees')
    .insert({
      workspace_id: profile?.workspace_id,
      first_name: firstName,
      last_name: lastName,
      email: employee.email,
      position_title: employee.position,
      department: employee.department,
      hire_date: employee.hireDate || null,
      employment_status: dbStatus as any,
      phone: employee.phone || null,
      salary_amount: employee.salary || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error adding employee:', error);
    throw error;
  }

  return {
    id: data.id,
    name: `${data.first_name} ${data.last_name}`.trim(),
    email: data.email,
    position: data.position_title || data.position || 'Unassigned',
    department: data.department || 'General',
    hireDate: data.hire_date || '',
    status: mapEmploymentStatus(data.employment_status as string | null),
    phone: data.phone || undefined,
    salary: data.salary_amount ? Number(data.salary_amount) : undefined,
  };
};

/**
 * Update employee in canonical employees table
 */
export const updateEmployee = async (userId: string, employee: Employee): Promise<Employee> => {
  const nameParts = employee.name.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // Map component status to DB employment_status
  const dbStatus = employee.status === 'onLeave' ? 'on_leave' : 
                   employee.status === 'terminated' ? 'terminated' : 'active';

  const { data, error } = await supabase
    .from('employees')
    .update({
      first_name: firstName,
      last_name: lastName,
      email: employee.email,
      position_title: employee.position,
      department: employee.department,
      hire_date: employee.hireDate || null,
      employment_status: dbStatus as any,
      phone: employee.phone || null,
      salary_amount: employee.salary || null,
    })
    .eq('id', employee.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating employee:', error);
    throw error;
  }

  return {
    id: data.id,
    name: `${data.first_name} ${data.last_name}`.trim(),
    email: data.email,
    position: data.position_title || data.position || 'Unassigned',
    department: data.department || 'General',
    hireDate: data.hire_date || '',
    status: mapEmploymentStatus(data.employment_status as string | null),
    phone: data.phone || undefined,
    salary: data.salary_amount ? Number(data.salary_amount) : undefined,
  };
};

/**
 * Delete employee from canonical employees table
 */
export const deleteEmployee = async (userId: string, employeeId: string): Promise<void> => {
  const { error } = await supabase
    .from('employees')
    .delete()
    .eq('id', employeeId);

  if (error) {
    console.error('Error deleting employee:', error);
    throw error;
  }
};
