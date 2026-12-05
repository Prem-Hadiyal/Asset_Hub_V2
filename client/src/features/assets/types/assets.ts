export interface Asset {
  id: string;
  categoryId: string;
  categoryName: string;
  assetTag: string;
  name: string;
  serialNumber: string | null;
  manufacturer: string | null;
  model: string | null;
  description: string | null;
  purchaseDate: string | null;
  purchaseCost: number | null;
  status: string;
  createdAtUtc: string;
}

export interface CreateAssetRequest {
  categoryId: string;
  assetTag: string;
  name: string;
  serialNumber: string | null;
  manufacturer: string | null;
  model: string | null;
  description: string | null;
  purchaseDate: string | null;
  purchaseCost: number | null;
}

export type UpdateAssetRequest = CreateAssetRequest;