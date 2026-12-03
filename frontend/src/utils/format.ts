const money = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' });
const integer = new Intl.NumberFormat('uk-UA');

export function formatPrice(value: number): string {
  return money.format(value);
}

export function formatCount(value: number): string {
  return integer.format(value);
}

const seconds = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 });

/** "268 мс" under a second, "2,9 с" or "5 с" above. */
export function formatMs(ms: number): string {
  return ms < 1000 ? `${integer.format(Math.round(ms))} мс` : `${seconds.format(ms / 1000)} с`;
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

/** Whole number from an input field if it lies in [min, max], otherwise null. */
export function parseIntInRange(raw: string, min: number, max: number): number | null {
  const value = Number(raw.trim().replace(/\s/g, ''));
  return Number.isInteger(value) && value >= min && value <= max ? value : null;
}
