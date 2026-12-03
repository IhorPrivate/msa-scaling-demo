const STORAGE_KEY = 'scaleshop.cartId';

/** The cart UUID of this browser: created once with crypto.randomUUID and kept in localStorage. */
export function getOrCreateCartId(): string {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return stored;
  }
  const created = crypto.randomUUID();
  localStorage.setItem(STORAGE_KEY, created);
  return created;
}

/** First block of a UUID, enough to tell carts apart on a slide. */
export function shortId(id: string): string {
  return id.split('-')[0] ?? id;
}
