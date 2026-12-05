import api from '../../../lib/axios';

import type {
  Asset,
  CreateAssetRequest,
  UpdateAssetRequest,
} from '../types/assets';

export const getAssets = async (): Promise<Asset[]> => {
  const response = await api.get<Asset[]>('/assets');
  return response.data;
};

export const getAssetById = async (id: string): Promise<Asset> => {
  const response = await api.get<Asset>(`/assets/${id}`);
  return response.data;
};

export const createAsset = async (
  request: CreateAssetRequest
): Promise<Asset> => {
  const response = await api.post<Asset>('/assets', request);
  return response.data;
};

export const updateAsset = async (
  id: string,
  request: UpdateAssetRequest
): Promise<Asset> => {
  const response = await api.put<Asset>(`/assets/${id}`, request);
  return response.data;
};

export const retireAsset = async (id: string): Promise<void> => {
  await api.patch(`/assets/${id}/retire`);
};