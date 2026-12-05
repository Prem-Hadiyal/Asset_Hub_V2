import api from '../../../lib/axios';
import type {
    CreateEmployeeRequest,
    Employee,
} from '../types/employees';

export const getEmployees = async (): Promise<Employee[]> => {
    const response = await api.get<Employee[]>('/employees');
    return response.data;
};

export const createEmployee = async (
    request: CreateEmployeeRequest,
): Promise<Employee> => {
    const response = await api.post<Employee>('/employees', request);
    return response.data;
};