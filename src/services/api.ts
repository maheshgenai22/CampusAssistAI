const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export interface ApiError extends Error {
  status?: number;
}

export function getToken(): string | null {
  return localStorage.getItem('campusai_token');
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem('campusai_token', token);
  } else {
    localStorage.removeItem('campusai_token');
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (!isFormData && !headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed with status ${response.status}`) as ApiError;
    err.status = response.status;
    throw err;
  }

  return data as T;
}

export function downloadFileUrl(pathUrl: string, fileName?: string) {
  const link = document.createElement('a');
  link.href = pathUrl;
  if (fileName) {
    link.download = fileName;
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
