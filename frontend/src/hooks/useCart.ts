import { useCallback, useEffect, useRef, useState } from 'react';
import { addCartItem, deleteCart, fetchCart, removeCartItem } from '../services/cartService';
import { useAppConfig } from '../context/AppConfigContext';
import { getOrCreateCartId, shortId } from '../utils/cartId';
import { httpStatus, toErrorMessage } from '../utils/errors';
import { formatCount, formatPrice } from '../utils/format';
import { unwrapServed } from '../utils/served';
import type { Cart, Served } from '../types';

/** A cart line as the cart panel shows it. */
export interface CartLineView {
  productId: number;
  sku: string;
  name: string;
  quantityLabel: string;
  unitPriceLabel: string;
  lineTotalLabel: string;
}

export interface UseCart {
  /** UUID generated on first visit and kept in localStorage. */
  cartId: string;
  cartIdShort: string;
  cart: Cart | null;
  lines: CartLineView[];
  totalLabel: string;
  isEmpty: boolean;
  /** X-Served-By of the last cart response; null when the service does not expose it. */
  servedBy: string | null;
  loading: boolean;
  error: string | null;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clear: () => Promise<void>;
  reload: () => Promise<void>;
}

type CartAnswer = Cart | Served<Cart>;

function emptyCart(cartId: string): Cart {
  return { cartId, items: [], total: 0 };
}

function toLine(item: Cart['items'][number]): CartLineView {
  return {
    productId: item.productId,
    sku: item.sku,
    name: item.name,
    quantityLabel: `${formatCount(item.quantity)} шт.`,
    unitPriceLabel: formatPrice(item.unitPrice),
    lineTotalLabel: formatPrice(item.unitPrice * item.quantity),
  };
}

/** Cart state and actions (services/cartService); re-reads the cart every `pollingMs`. */
export function useCart(): UseCart {
  const { pollingMs } = useAppConfig();
  const [cartId] = useState(getOrCreateCartId);
  const [cart, setCart] = useState<Cart | null>(null);
  const [servedBy, setServedBy] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Only the answer of the latest request is applied, so a slow poll cannot overwrite a fresh change.
  // A silent poll never invalidates a user action, and is skipped while one is in flight.
  const sequence = useRef(0);
  const busy = useRef(0);

  const run = useCallback(
    async (request: () => Promise<CartAnswer | null>, silent: boolean) => {
      if (silent && busy.current > 0) return;
      const own = silent ? sequence.current : ++sequence.current;
      if (!silent) {
        busy.current += 1;
        setLoading(true);
      }
      try {
        const answer = await request();
        if (own !== sequence.current) return;
        const { data, servedBy: by } = answer ? unwrapServed(answer) : { data: emptyCart(cartId), servedBy: null };
        setCart(data);
        setServedBy(by);
        setError(null);
      } catch (e) {
        if (own !== sequence.current) return;
        if (httpStatus(e) === 404) {
          setCart(emptyCart(cartId));
          setError(null);
        } else {
          setError(toErrorMessage(e));
        }
      } finally {
        if (!silent) {
          busy.current -= 1;
          setLoading(false);
        }
      }
    },
    [cartId],
  );

  const reload = useCallback(() => run(() => fetchCart(cartId), false), [run, cartId]);

  const addItem = useCallback(
    (productId: number, quantity = 1) => run(() => addCartItem(cartId, productId, quantity), false),
    [run, cartId],
  );

  const removeItem = useCallback(
    (productId: number) => run(() => removeCartItem(cartId, productId), false),
    [run, cartId],
  );

  const clear = useCallback(
    () => run(() => deleteCart(cartId).then(() => null), false),
    [run, cartId],
  );

  useEffect(() => {
    void run(() => fetchCart(cartId), false);
    const timer = window.setInterval(() => void run(() => fetchCart(cartId), true), pollingMs);
    return () => window.clearInterval(timer);
  }, [run, cartId, pollingMs]);

  const items = cart?.items ?? [];
  return {
    cartId,
    cartIdShort: shortId(cartId),
    cart,
    lines: items.map(toLine),
    totalLabel: formatPrice(cart?.total ?? 0),
    isEmpty: items.length === 0,
    servedBy,
    loading,
    error,
    addItem,
    removeItem,
    clear,
    reload,
  };
}
