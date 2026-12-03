import type { Served } from '../types';

/**
 * Accepts a plain body or a Served<T> pair. Lets hooks read X-Served-By from services that
 * return Served<T> and still work with services that return only the body (servedBy = null).
 */
export function unwrapServed<T extends object>(value: T | Served<T>): { data: T; servedBy: string | null } {
  if ('servedBy' in value && 'data' in value) {
    const served = value as Served<T>;
    return { data: served.data, servedBy: served.servedBy };
  }
  return { data: value as T, servedBy: null };
}
