import api from '../../../lib/axios';
import type { AdminDashboard } from '../types/dashboard';
import type { EmployeeDashboard } from '../types/employeeDashboard';

export const getAdminDashboard = async (): Promise<AdminDashboard> => {
  const response = await api.get<AdminDashboard>('/dashboard/admin');

  return response.data;
};

export const getEmployeeDashboard = async (): Promise<EmployeeDashboard> => {
  const response = await api.get<EmployeeDashboard>('/dashboard/employee');

  return response.data;
};