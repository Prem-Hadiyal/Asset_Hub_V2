export interface EmployeeDashboardAsset {
  assetId: string;
  assetTag: string;
  assetName: string;
  categoryName: string;
  assignedAtUtc: string;
}

export interface EmployeeDashboard {
  employeeName: string;
  department: string | null;
  jobTitle: string | null;
  totalAssignedAssets: number;
  assignedAssets: EmployeeDashboardAsset[];
}