import axios, { AxiosError } from 'axios';
import { clearSessionToken, getSessionToken } from './session';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  withCredentials: true,
  timeout: 30000,
});

/** Attach Bearer token from the server relay on every request. */
api.interceptors.request.use(async (config) => {
  const token = await getSessionToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Handle 401 → redirect to login. Handle 5xx → friendly error. */
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        clearSessionToken();
        window.location.href = '/login';
      }
    }
    if (error.response && error.response.status >= 500) {
      console.error('[API] Server error', error.response.data);
      return Promise.reject(new Error('A server error occurred. Please try again later.'));
    }
    return Promise.reject(error);
  },
);

export default api;
