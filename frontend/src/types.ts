// Shapes of the REST API (see README: "REST API").

export interface Product {
  id: number;
  sku: string;
  name: string;
  price: number;
  stock: number;
}

export interface NewProduct {
  sku: string;
  name: string;
  price: number;
  stock: number;
}

export interface Quote {
  productId: number;
  basePrice: number;
  quotedPrice: number;
  iterations: number;
  computeMs: number;
}

export interface InstanceInfo {
  service: string;
  instanceId: string;
  pid: number;
  startedAt: string;
  availableProcessors: number;
  maxHeapMb: number;
  javaVersion: string;
}

export interface CartItem {
  productId: number;
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
  total: number;
}

/** Backend services reachable through the edge under /api/<name>. */
export type ServiceName = 'catalog' | 'cart';

/** A response body together with the instance that produced it (X-Served-By header). */
export interface Served<T> {
  data: T;
  servedBy: string;
}

/** One bar of the "request distribution" histogram. */
export interface ProbeBucket {
  servedBy: string;
  count: number;
}
