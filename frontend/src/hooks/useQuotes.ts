import { useCallback, useState } from 'react';
import { fetchQuote } from '../services/catalogService';
import { formatMs, formatPrice } from '../utils/format';
import { toErrorMessage } from '../utils/errors';

/** State of the "calculate price" action of one product card. */
export interface QuoteView {
  loading: boolean;
  error: string | null;
  priceLabel: string | null;
  computeLabel: string | null;
  servedBy: string | null;
}

export interface UseQuotes {
  /** Keyed by product id; absent until the price was requested. */
  quotes: Record<number, QuoteView>;
  requestQuote: (productId: number) => Promise<void>;
}

const EMPTY: QuoteView = { loading: false, error: null, priceLabel: null, computeLabel: null, servedBy: null };

/** CPU-heavy price quote per product (GET /api/catalog/products/{id}/quote, server default iterations). */
export function useQuotes(): UseQuotes {
  const [quotes, setQuotes] = useState<Record<number, QuoteView>>({});

  const update = useCallback((productId: number, patch: Partial<QuoteView>) => {
    setQuotes((all) => ({ ...all, [productId]: { ...(all[productId] ?? EMPTY), ...patch } }));
  }, []);

  const requestQuote = useCallback(
    async (productId: number) => {
      update(productId, { loading: true, error: null });
      try {
        const { data, servedBy } = await fetchQuote(productId);
        update(productId, {
          loading: false,
          priceLabel: formatPrice(data.quotedPrice),
          computeLabel: formatMs(data.computeMs),
          servedBy,
        });
      } catch (e) {
        update(productId, { loading: false, error: toErrorMessage(e) });
      }
    },
    [update],
  );

  return { quotes, requestQuote };
}
