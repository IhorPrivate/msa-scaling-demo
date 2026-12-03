import { http, toServed } from './http';
import type { InstanceInfo, Served, ServiceName } from '../types';

/** GET /api/{catalog|cart}/instance: which replica answered this very request. */
export async function fetchInstance(service: ServiceName): Promise<Served<InstanceInfo>> {
  const response = await http.get<InstanceInfo>(`/api/${service}/instance`);
  return toServed(response);
}
