import api from "../../../lib/axios";
import type {
  AssetInventoryReport,
  MaintenanceReport,
} from "../types/reports";

export const getAssetInventoryReport = async (): Promise<
  AssetInventoryReport[]
> => {
  const response = await api.get<AssetInventoryReport[]>("/reports/assets");
  return response.data;
};

export const getMaintenanceReport = async (): Promise<
  MaintenanceReport[]
> => {
  const response =
    await api.get<MaintenanceReport[]>("/reports/maintenance");

  return response.data;
};