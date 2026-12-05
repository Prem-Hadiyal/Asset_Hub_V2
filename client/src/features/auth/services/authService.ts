import api from '../../../lib/axios';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
} from '../types/auth';

function getResponseData(responseData: unknown): unknown {
  if (
    typeof responseData === 'object' &&
    responseData !== null &&
    'data' in responseData
  ) {
    return responseData.data;
  }

  return responseData;
}

export async function login(
  request: LoginRequest,
): Promise<AuthResponse> {
  const response = await api.post('/auth/login', request);

  const result = getResponseData(response.data) as AuthResponse;

  if (!result?.accessToken) {
    throw new Error('Login response did not contain an access token.');
  }

  localStorage.setItem('assethub_token', result.accessToken);
  localStorage.setItem('assethub_email', result.email);
  localStorage.setItem('assethub_role', result.role);

  return result;
}

export async function register(
  request: RegisterRequest,
): Promise<void> {
  await api.post('/auth/register', request);
}

export function logout(): void {
  localStorage.removeItem('assethub_token');
  localStorage.removeItem('assethub_email');
  localStorage.removeItem('assethub_role');
}