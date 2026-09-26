export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://to-backendapi-v1-kctb.onrender.com').replace(/\/+$/, '').replace(/\/api$/, '');
export const WEBSITE_URL = 'https://www.to-analytics.com';

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
let token: string | null = null;
let onUnauthorized: (() => void) | undefined;
export function configureSession(value: string | null, callback?: () => void) {
  token = value;
  onUnauthorized = callback;
}
export async function request<T>(path: string, body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  const requestToken = token;
  try {
    const response = await fetch(`${API_URL}/api${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...(requestToken ? { Authorization: `Bearer ${requestToken}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body), signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401 && requestToken && requestToken === token) onUnauthorized?.();
      throw new ApiError(data?.message || data?.error || 'The server could not complete your request.', response.status);
    }
    if (data === null) throw new Error('The server returned an unexpected response. Please try again.');
    return data as T;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error('The server is taking longer than usual. Please try again.');
    if (error instanceof TypeError) throw new Error('Unable to connect. Check your internet connection and try again.');
    throw error;
  } finally { clearTimeout(timeout); }
}

export type User = { name: string; email: string };
export type AuthResponse = { token: string; email: string; data: { name?: string; email?: string } };
export type Material = { _id: string; title: string; description?: string; fileUrl: string; fileType?: string };
export type Announcement = { _id: string; message: string; date?: string };
export type ClassLink = { _id: string; link: string; date?: string };
