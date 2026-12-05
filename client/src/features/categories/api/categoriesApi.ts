import api from '../../../lib/axios';

import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '../types/categories';

export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get<Category[]>('/categories');
  return response.data;
};

export const createCategory = async (
  request: CreateCategoryRequest
): Promise<Category> => {
  const response = await api.post<Category>('/categories', request);
  return response.data;
};

export const updateCategory = async (
  id: string,
  request: UpdateCategoryRequest
): Promise<Category> => {
  const response = await api.put<Category>(`/categories/${id}`, request);
  return response.data;
};

export const deactivateCategory = async (
  id: string
): Promise<void> => {
  await api.patch(`/categories/${id}/deactivate`);
};

export const activateCategory = async (
  id: string
): Promise<void> => {
  await api.patch(`/categories/${id}/activate`);
};