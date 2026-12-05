export interface AssetInventoryReport {
  assetId: string;
  assetTag: string;
  assetName: string;
  categoryName: string;
  manufacturer: string | null;
  model: string | null;
  status: string | number;
  purchaseDate: string | null;
  purchaseCost: number | null;
}

export interface MaintenanceReport {
  maintenanceId: string;
  assetTag: string;
  assetName: string;
  problemDescription: string;
  workPerformed: string | null;
  serviceProvider: string | null;
  cost: number | null;
  reportedAtUtc: string;
  completedAtUtc: string | null;
  isCompleted: boolean;
}