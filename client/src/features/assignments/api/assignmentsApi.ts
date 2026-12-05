
import api from '../../../lib/axios';

import type {
  Assignment,
  CreateAssignmentRequest,
} from '../types/assignments';

export const getAssignments = async (): Promise<Assignment[]> => {
  const response = await api.get<Assignment[]>('/assignments');
  return response.data;
};

export const createAssignment = async (
  request: CreateAssignmentRequest
): Promise<Assignment> => {
  const response = await api.post<Assignment>('/assignments', request);
  return response.data;
};

export const returnAssignment = async (
  id: string
): Promise<Assignment> => {
  const response = await api.patch<Assignment>(`/assignments/${id}/return`);
  return response.data;
};
