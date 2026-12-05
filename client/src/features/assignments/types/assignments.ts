
export interface Assignment {
  id: string;
  assetId: string;
  assetTag: string;
  assetName: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  assignedByUserId: string;
  assignedAtUtc: string;
  returnedAtUtc: string | null;
  notes: string | null;
  isReturned: boolean;
}

export interface CreateAssignmentRequest {
  assetId: string;
  employeeId: string;
  notes: string | null;
}
