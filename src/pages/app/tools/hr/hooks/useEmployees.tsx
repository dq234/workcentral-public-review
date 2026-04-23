
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Employee, HRStats } from "../types";
import { useAuth } from '@/hooks/useAuth';
import { fetchEmployees, getHRStats, addEmployee, updateEmployee, deleteEmployee } from "../api/employeesApi";
import { toast } from "sonner";

export const useEmployees = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterDepartment, setFilterDepartment] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  // Fetch employees from canonical employees table via API
  const {
    data: employees = [],
    isLoading, 
    error 
  } = useQuery({
    queryKey: ['employees', searchQuery],
    queryFn: async () => {
      if (!user) return [];
      return fetchEmployees(user.id, searchQuery);
    },
    enabled: !!user
  });

  // Fetch HR statistics
  const { 
    data: hrStats = { 
      totalEmployees: 0, 
      activeEmployees: 0, 
      departments: {}, 
      newHires: 0,
      onLeave: 0,
      openPositions: 0
    }, 
    isLoading: isStatsLoading
  } = useQuery({
    queryKey: ['hrStats'],
    queryFn: async () => {
      if (!user) return { 
        totalEmployees: 0, 
        activeEmployees: 0, 
        departments: {}, 
        newHires: 0,
        onLeave: 0,
        openPositions: 0
      };
      return getHRStats(user.id);
    },
    enabled: !!user
  });

  // Add employee mutation
  const addEmployeeMutation = useMutation({
    mutationFn: (newEmployee: Omit<Employee, 'id'>) => {
      if (!user) throw new Error('User not authenticated');
      return addEmployee(user.id, newEmployee);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['hrStats'] });
      toast.success('Employee added successfully');
    },
    onError: (error) => {
      console.error('Error adding employee:', error);
      toast.error('Failed to add employee');
    }
  });

  // Update employee mutation
  const updateEmployeeMutation = useMutation({
    mutationFn: (updatedEmployee: Employee) => {
      if (!user) throw new Error('User not authenticated');
      return updateEmployee(user.id, updatedEmployee);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['hrStats'] });
      toast.success('Employee updated successfully');
    },
    onError: (error) => {
      console.error('Error updating employee:', error);
      toast.error('Failed to update employee');
    }
  });

  // Delete employee mutation
  const deleteEmployeeMutation = useMutation({
    mutationFn: (employeeId: string) => {
      if (!user) throw new Error('User not authenticated');
      return deleteEmployee(user.id, employeeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['hrStats'] });
      toast.success('Employee deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting employee:', error);
      toast.error('Failed to delete employee');
    }
  });

  // Handle sort changes
  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Apply filters and sorting to the employees list
  const filteredEmployees = employees
    .filter(employee => {
      if (filterDepartment && employee.department !== filterDepartment) return false;
      if (filterStatus && employee.status !== filterStatus) return false;
      return true;
    })
    .sort((a, b) => {
      const aValue = a[sortField as keyof Employee];
      const bValue = b[sortField as keyof Employee];
      
      if (aValue === undefined || bValue === undefined) return 0;
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortOrder === 'asc' 
          ? aValue.localeCompare(bValue) 
          : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortOrder === 'asc' 
          ? aValue - bValue 
          : bValue - aValue;
      }
      
      return 0;
    });

  // Get unique departments for filters
  const departments = [...new Set(employees.map(emp => emp.department))];

  return {
    employees,
    filteredEmployees,
    isLoading: isLoading || isStatsLoading,
    error,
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
  };
};
