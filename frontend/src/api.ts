export interface Product {
  id: string;
  name: string;
  colour: string;
  price: number;
  createdAtUtc: string;
}

export interface CreateProductRequest {
  name: string;
  colour: string;
  price: number;
}

export interface LoginResponse {
  token: string;
  expiresAtUtc: string;
}

const API_BASE = import.meta.env.VITE_API_URL ?? '';

function authHeaders(token: string | null): HeadersInit {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: authHeaders(null),
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    throw new Error('Login failed. Check your credentials.');
  }

  return response.json();
}

export async function getProducts(token: string, colour?: string): Promise<Product[]> {
  const query = colour ? `?colour=${encodeURIComponent(colour)}` : '';
  const response = await fetch(`${API_BASE}/api/products${query}`, {
    headers: authHeaders(token),
  });

  if (!response.ok) {
    throw new Error('Failed to load products.');
  }

  return response.json();
}

export async function createProduct(token: string, product: CreateProductRequest): Promise<Product> {
  const response = await fetch(`${API_BASE}/api/products`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(product),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message ?? 'Failed to create product.');
  }

  return response.json();
}

export async function checkHealth(): Promise<{ status: string }> {
  const response = await fetch(`${API_BASE}/api/health`);
  if (!response.ok) {
    throw new Error('API health check failed.');
  }
  return response.json();
}
