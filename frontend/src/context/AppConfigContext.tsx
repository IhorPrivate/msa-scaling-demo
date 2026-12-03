import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

/** General parameters shared by the whole application. */
export interface AppConfig {
  /** Prefix of every API call; empty string = same origin (the edge). */
  apiBaseUrl: string;
  /** How many parallel requests one "request distribution" probe sends. */
  probeRequests: number;
  /** Polling interval of periodically refreshed data, in milliseconds. */
  pollingMs: number;
}

export const defaultAppConfig: AppConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  probeRequests: 30,
  pollingMs: 5000,
};

const AppConfigContext = createContext<AppConfig>(defaultAppConfig);

export interface AppConfigProviderProps {
  config?: AppConfig;
  children: ReactNode;
}

export function AppConfigProvider({ config = defaultAppConfig, children }: AppConfigProviderProps) {
  return <AppConfigContext value={config}>{children}</AppConfigContext>;
}

export function useAppConfig(): AppConfig {
  return useContext(AppConfigContext);
}
