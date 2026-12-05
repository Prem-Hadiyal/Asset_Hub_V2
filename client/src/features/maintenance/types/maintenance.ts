export interface MaintenanceRecord {
    id: string;

    assetId: string;
    assetTag: string;
    assetName: string;

    problemDescription: string;
    workPerformed: string | null;

    serviceProvider: string | null;
    cost: number | null;

    reportedAtUtc: string;
    completedAtUtc: string | null;

    isCompleted: boolean;
    notes: string | null;
}

export interface CreateMaintenanceRequest {
    assetId: string;
    problemDescription: string;
    serviceProvider: string | null;
    notes: string | null;
}

export interface CompleteMaintenanceRequest {
    workPerformed: string;
    cost: number | null;
    notes: string | null;
}