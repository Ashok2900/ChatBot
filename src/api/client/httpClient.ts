import { AxiosInstance, AxiosRequestConfig } from 'axios';
import { createAxiosInstance, addAuthToken, removeAuthToken } from './axiosConfig';
import { API_URL } from '@env';

export interface ApiResponse<T = any> {
  data: T;
  status: number;
  message?: string;
  error?: string;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

const defaultAxiosInstance = createAxiosInstance(API_URL || '');

const makeRequest = async <T>(
  instance: AxiosInstance,
  config: AxiosRequestConfig
): Promise<ApiResponse<T>> => {
  try {
    const response = await instance.request<T>(config);

    return {
      data: response.data,
      status: response.status,
      message: response.statusText,
    };
  } catch (error) {
    if (error && typeof error === 'object' && 'message' in error) {
      throw error as ApiError;
    }

    throw {
      message: 'Unknown error occurred',
      status: 0,
    } as ApiError;
  }
};

export const get = async <T>(
  endpoint: string,
  headers?: Record<string, string>,
  instance: AxiosInstance = defaultAxiosInstance
): Promise<ApiResponse<T>> => {
  return makeRequest<T>(instance, {
    url: endpoint,
    method: 'GET',
    headers,
  });
};

export const post = async <T>(
  endpoint: string,
  body?: any,
  headers?: Record<string, string>,
  instance: AxiosInstance = defaultAxiosInstance
): Promise<ApiResponse<T>> => {
  return makeRequest<T>(instance, {
    url: endpoint,
    method: 'POST',
    data: body,
    headers,
  });
};

export const put = async <T>(
  endpoint: string,
  body?: any,
  headers?: Record<string, string>,
  instance: AxiosInstance = defaultAxiosInstance
): Promise<ApiResponse<T>> => {
  return makeRequest<T>(instance, {
    url: endpoint,
    method: 'PUT',
    data: body,
    headers,
  });
};

export const deleteRequest = async <T>(
  endpoint: string,
  headers?: Record<string, string>,
  instance: AxiosInstance = defaultAxiosInstance
): Promise<ApiResponse<T>> => {
  return makeRequest<T>(instance, {
    url: endpoint,
    method: 'DELETE',
    headers,
  });
};

export const setAuthToken = (
  token: string,
  instance: AxiosInstance = defaultAxiosInstance
): void => {
  addAuthToken(instance, token);
};

export const removeAuthTokenFromClient = (
  instance: AxiosInstance = defaultAxiosInstance
): void => {
  removeAuthToken(instance);
};

export const getAxiosInstance = (): AxiosInstance => {
  return defaultAxiosInstance;
};

export const createHttpClient = (baseURL?: string) => {
  const instance = createAxiosInstance(baseURL || API_URL || '');

  return {
    get: <T>(endpoint: string, headers?: Record<string, string>) =>
      get<T>(endpoint, headers, instance),
    post: <T>(endpoint: string, body?: any, headers?: Record<string, string>) =>
      post<T>(endpoint, body, headers, instance),
    put: <T>(endpoint: string, body?: any, headers?: Record<string, string>) =>
      put<T>(endpoint, body, headers, instance),
    delete: <T>(endpoint: string, headers?: Record<string, string>) =>
      deleteRequest<T>(endpoint, headers, instance),
    setAuthToken: (token: string) => setAuthToken(token, instance),
    removeAuthToken: () => removeAuthTokenFromClient(instance),
    getInstance: () => instance,
  };
};

export const httpClient = createHttpClient();
export default httpClient;