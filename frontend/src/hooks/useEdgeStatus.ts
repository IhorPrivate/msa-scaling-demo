import { useAppConfig } from '../context/AppConfigContext';
import { formatMs } from '../utils/format';

export interface UseEdgeStatus {
  /** Where API calls go: the configured base URL, or this page's origin (the edge). */
  edgeLabel: string;
  pollingLabel: string;
}

/** Header status line, from the general parameters in AppConfigContext. */
export function useEdgeStatus(): UseEdgeStatus {
  const { apiBaseUrl, pollingMs } = useAppConfig();
  return {
    edgeLabel: apiBaseUrl !== '' ? apiBaseUrl : window.location.origin,
    pollingLabel: formatMs(pollingMs),
  };
}
