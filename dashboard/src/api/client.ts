import { API_BASE_URL } from "../config";

/** Read the JWT from localStorage and build Authorization headers. */
const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('authToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleResponseError = async (res: Response, path: string, method: string) => {
  let errorMessage = `${method} ${path} failed with status ${res.status}`;
  try {
    const errorData = await res.json();
    if (errorData && errorData.detail) {
      if (typeof errorData.detail === 'string') {
        errorMessage = errorData.detail;
      } else if (Array.isArray(errorData.detail)) {
        errorMessage = errorData.detail.map((err: any) => err.msg).join(', ');
      }
    }
  } catch (e) {
    try {
      const text = await res.text();
      if (text) errorMessage = text;
    } catch (_) {}
  }

  // Intercept 401 Unauthorized errors (excluding login/registration endpoints)
  if (res.status === 401 && !path.includes('/auth/login') && !path.includes('/auth/register')) {
    localStorage.removeItem('authToken');
    window.location.href = '/login';
  }

  throw new Error(errorMessage);
};

export const apiGet = async (path: string, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "GET",
    credentials: "include",
    headers: { ...getAuthHeaders(), ...(init?.headers || {}) },
  });
  if (!res.ok) {
    await handleResponseError(res, path, "GET");
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

export const apiPost = async (path: string, body: any, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...getAuthHeaders(), ...(init?.headers || {}) },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    await handleResponseError(res, path, "POST");
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

export const apiPut = async (path: string, body: any, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...getAuthHeaders(), ...(init?.headers || {}) },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    await handleResponseError(res, path, "PUT");
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

export const apiPatch = async (path: string, body: any, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...getAuthHeaders(), ...(init?.headers || {}) },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    await handleResponseError(res, path, "PATCH");
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

export const apiDelete = async (path: string, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "DELETE",
    credentials: "include",
    headers: { ...getAuthHeaders(), ...(init?.headers || {}) },
  });
  if (!res.ok) {
    await handleResponseError(res, path, "DELETE");
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};
