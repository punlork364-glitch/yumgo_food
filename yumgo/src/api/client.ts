import { API_BASE_URL } from "../config";

export const apiGet = async (path: string, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(`GET ${path} failed with status ${res.status}`);
  }
  return await res.json();
};

export const apiPost = async (path: string, body: any, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "POST",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    body: JSON.stringify(body),
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(`POST ${path} failed with status ${res.status}`);
  }
  return await res.json();
};

export const apiPut = async (path: string, body: any, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "PUT",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    body: JSON.stringify(body),
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(`PUT ${path} failed with status ${res.status}`);
  }
  return await res.json();
};

export const apiDelete = async (path: string, init?: RequestInit) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(`DELETE ${path} failed with status ${res.status}`);
  }
  return await res.json();
};
