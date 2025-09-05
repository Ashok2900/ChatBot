import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { API_URL } from '@env';
import { ApiError } from '../../types/api';

const defaultConfig: AxiosRequestConfig = {
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
};

export const createAxiosInstance = (
  baseURL: string = API_URL || '',
  config: AxiosRequestConfig = {}
): AxiosInstance => {
  const instance = axios.create({
    baseURL,
    ...defaultConfig,
    ...config,
  });

  instance.interceptors.request.use(
    (requestConfig) => {
      if (__DEV__) {
        console.log(` ${requestConfig.method?.toUpperCase()} ${requestConfig.baseURL}${requestConfig.url}`);
      }
      return requestConfig;
    },
    (error) => {
      console.error(' Request interceptor error:', error);
      return Promise.reject(error);
    }
  );

  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      if (__DEV__) {
        console.log(`${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
      }
      return response;
    },
    (error: AxiosError) => {
      const errorData = error.response?.data as any;
      const apiError: ApiError = {
        message: errorData?.message || errorData?.error?.message || error.message || 'Request failed',
        status: error.response?.status || 0,
        code: errorData?.code || errorData?.error?.code || error.code,
      };

      if (__DEV__) {
        console.error(`${apiError.status} ${error.config?.method?.toUpperCase()} ${error.config?.url}:`, apiError.message);
      }

      return Promise.reject(apiError);
    }
  );

  return instance;
};

export const defaultAxiosInstance = createAxiosInstance();

export const groqAxiosInstance = createAxiosInstance('https://api.groq.com/openai/v1', {
  timeout: 60000,
});

export const addAuthToken = (instance: AxiosInstance, token: string): void => {
  instance.defaults.headers.common.Authorization = `Bearer ${token}`;
};

export const removeAuthToken = (instance: AxiosInstance): void => {
  delete instance.defaults.headers.common.Authorization;
};

export const createAuthenticatedInstance = (
  baseURL: string,
  token: string,
  config?: AxiosRequestConfig
): AxiosInstance => {
  const instance = createAxiosInstance(baseURL, config);
  addAuthToken(instance, token);
  return instance;
};

export default {
  createAxiosInstance,
  defaultAxiosInstance,
  groqAxiosInstance,
  addAuthToken,
  removeAuthToken,
  createAuthenticatedInstance,
};
