import { http, toServed } from './http';
import type { NewProduct, Product, Quote, Served } from '../types';

export async function fetchProducts(): Promise<Product[]> {
  const response = await http.get<Product[]>('/api/catalog/products');
  return response.data;
}

export async function fetchProduct(id: number): Promise<Product> {
  const response = await http.get<Product>(`/api/catalog/products/${id}`);
  return response.data;
}

export async function createProduct(product: NewProduct): Promise<Product> {
  const response = await http.post<Product>('/api/catalog/products', product);
  return response.data;
}

/** CPU-heavy call; `iterations` is 1 000…5 000 000, the server default is 200 000. */
export async function fetchQuote(productId: number, iterations?: number): Promise<Served<Quote>> {
  const response = await http.get<Quote>(`/api/catalog/products/${productId}/quote`, {
    params: iterations === undefined ? undefined : { iterations },
  });
  return toServed(response);
}
