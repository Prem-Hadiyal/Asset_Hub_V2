import api from '../../../lib/axios';

import type {
    MaintenanceRecord,
    CreateMaintenanceRequest,
    CompleteMaintenanceRequest,
} from '../types/maintenance';

// Get all maintenance records
export const getMaintenanceRecords = async (): Promise<MaintenanceRecord[]> => {
    const response = await api.get<MaintenanceRecord[]>('/maintenance');
    return response.data;
};

// Get maintenance record by ID
export const getMaintenanceById = async (
    id: string
): Promise<MaintenanceRecord> => {
    const response = await api.get<MaintenanceRecord>(`/maintenance/${id}`);
    return response.data;
};

// Start new maintenance
export const createMaintenance = async (
    request: CreateMaintenanceRequest
): Promise<MaintenanceRecord> => {
    const response = await api.post<MaintenanceRecord>('/maintenance', request);
    return response.data;
};

// Complete maintenance
export const completeMaintenance = async (
    id: string,
    request: CompleteMaintenanceRequest
): Promise<MaintenanceRecord> => {
    const response = await api.patch<MaintenanceRecord>(
        `/maintenance/${id}/complete`,
        request
    );

    return response.data;
};