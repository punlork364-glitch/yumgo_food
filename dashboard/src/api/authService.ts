// src/api/authService.ts
import { apiPost } from './client';

export interface LoginResponse {
  access_token: string;
  // FastAPI may also return user info; we will decode the JWT
}

export interface RegisterResponse {
  access_token: string;
}

/**
 * Calls the backend login endpoint.
 * Expected payload: { email, password }
 * Returns the JWT access token.
 */
export const login = async (email: string, password: string): Promise<LoginResponse> => {
  // Placeholder path – will be adjusted when FastAPI auth is ready
  return await apiPost('/auth/login', { email, password });
};

/**
 * Calls the backend registration endpoint.
 * Expected payload: { first_name, last_name, email, password }
 */
export const register = async (firstName: string, lastName: string, email: string, password: string): Promise<RegisterResponse> => {
  return await apiPost('/auth/register', { first_name: firstName, last_name: lastName, email, password });
};
