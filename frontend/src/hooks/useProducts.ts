import { useCallback, useEffect, useState } from 'react';
import { fetchProducts } from '../services/catalogService';
import { formatCount, formatPrice } from '../utils/format';
import { toErrorMessage } from '../utils/errors';
import type { Product } from '../types';

/** A product as the catalog card shows it. */
export interface ProductView {
  id: number;
  sku: string;
  name: string;
  priceLabel: string;
  stockLabel: string;
  inStock: boolean;
}

export interface UseProducts {
  products: Product[];
  items: ProductView[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

function toView(product: Product): ProductView {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    priceLabel: formatPrice(product.price),
    stockLabel: product.stock > 0 ? `${formatCount(product.stock)} шт. на складі` : 'Немає на складі',
    inStock: product.stock > 0,
  };
}

/** Loads the product list from catalog-service (services/catalogService). */
export function useProducts(): UseProducts {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError(null);
    fetchProducts()
      .then((list) => {
        if (current) setProducts(list);
      })
      .catch((e: unknown) => {
        if (current) setError(toErrorMessage(e));
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { products, items: products.map(toView), loading, error, reload };
}
