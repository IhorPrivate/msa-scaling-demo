import type { UseCart } from '../hooks/useCart';

export interface CartPanelProps {
  cart: UseCart;
}

/** Cart: items, quantities, total, remove and clear actions, and the instance that answered. */
export function CartPanel({ cart }: CartPanelProps) {
  const { cartIdShort, cartId, lines, totalLabel, isEmpty, servedBy, loading, error, removeItem, clear, reload } = cart;
  return (
    <section className="cart" aria-labelledby="cart-title" aria-busy={loading}>
      <h2 id="cart-title" className="cart__title">
        Кошик
      </h2>
      <dl className="cart__meta">
        <dt>Кошик</dt>
        <dd title={cartId}>{cartIdShort}</dd>
        <dt>Відповіла</dt>
        <dd>{servedBy ?? 'невідомо'}</dd>
      </dl>

      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}

      {isEmpty ? (
        <p className="cart__empty">Кошик порожній. Додайте товар з каталогу.</p>
      ) : (
        <ul className="cart__lines">
          {lines.map((line) => (
            <li key={line.productId} className="cart__line">
              <span className="cart__name">{line.name}</span>
              <span className="cart__line-total">{line.lineTotalLabel}</span>
              <span className="cart__detail">
                {line.quantityLabel} × {line.unitPriceLabel}
              </span>
              <button
                type="button"
                className="button button--quiet cart__remove"
                onClick={() => void removeItem(line.productId)}
                disabled={loading}
                aria-label={`Прибрати ${line.name}`}
              >
                Прибрати
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="cart__total">
        <span>Разом</span>
        <span>{totalLabel}</span>
      </p>

      <div className="cart__actions">
        <button type="button" className="button button--secondary" onClick={() => void reload()} disabled={loading}>
          {loading ? 'Оновлюємо…' : 'Оновити'}
        </button>
        <button type="button" className="button button--quiet" onClick={() => void clear()} disabled={loading || isEmpty}>
          Очистити кошик
        </button>
      </div>
    </section>
  );
}
