import { useQuotes } from '../hooks/useQuotes';
import type { ProductView } from '../hooks/useProducts';

export interface ProductListProps {
  items: ProductView[];
  loading: boolean;
  error: string | null;
  onReload: () => void;
  onAdd: (productId: number) => void;
  addDisabled: boolean;
}

/** Catalog: product cards with 'add to cart' and 'calculate price' actions. */
export function ProductList({ items, loading, error, onReload, onAdd, addDisabled }: ProductListProps) {
  const { quotes, requestQuote } = useQuotes();
  return (
    <section className="products" aria-labelledby="products-title" aria-busy={loading}>
      <div className="products__head">
        <h2 id="products-title" className="products__title">
          Каталог
        </h2>
        <button type="button" className="button button--quiet" onClick={onReload} disabled={loading}>
          Оновити
        </button>
      </div>

      {error && (
        <p className="notice notice--error" role="alert">
          Каталог не завантажився. {error}
        </p>
      )}
      {loading && <p className="notice notice--muted">Завантажуємо товари…</p>}
      {!loading && !error && items.length === 0 && <p className="notice notice--muted">У каталозі ще немає товарів.</p>}

      <ul className="products__grid">
        {items.map((item) => {
          const quote = quotes[item.id];
          return (
            <li key={item.id} className="product">
              <h3 className="product__name">{item.name}</h3>
              <span className="product__sku">{item.sku}</span>
              <span className="product__price">{item.priceLabel}</span>
              <span className={item.inStock ? 'product__stock' : 'product__stock product__stock--out'}>
                {item.stockLabel}
              </span>
              <div className="product__actions">
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => onAdd(item.id)}
                  disabled={addDisabled || !item.inStock}
                >
                  У кошик
                </button>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => void requestQuote(item.id)}
                  disabled={quote?.loading}
                >
                  {quote?.loading ? 'Рахуємо…' : 'Розрахувати ціну'}
                </button>
              </div>
              {quote?.error && (
                <p className="notice notice--error" role="alert">
                  {quote.error}
                </p>
              )}
              {quote?.priceLabel && (
                <p className="product__quote" aria-live="polite">
                  <span className="product__quote-price">Ціна з розрахунку: {quote.priceLabel}</span>
                  <span className="product__quote-meta">
                    Обчислено за {quote.computeLabel} на <span className="product__served">{quote.servedBy}</span>
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
