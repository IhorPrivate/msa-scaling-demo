import axios from 'axios';
import type { AxiosResponse } from 'axios';
import type { Served } from '../types';

/** The only axios instance of the application. Paths passed to it start with /api. */
export const http = axios.create({
  baseURL: '',
  timeout: 30_000,
});

/** Called once by AppConfigProvider with the base URL from the application config. */
export function configureHttp(apiBaseUrl: string): void {
  http.defaults.baseURL = apiBaseUrl;
}

/** Pairs the response body with the value of the X-Served-By header. */
export function toServed<T>(response: AxiosResponse<T>): Served<T> {
  const header: unknown = response.headers['x-served-by'];
  return {
    data: response.data,
    servedBy: typeof header === 'string' && header !== '' ? header : 'unknown',
  };
}
