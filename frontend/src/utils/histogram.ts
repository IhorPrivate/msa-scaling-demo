import { formatCount, formatPercent } from './format';
import type { ProbeBucket } from '../types';

/** Number of instance colours defined in styles/variables.less (@tones). */
export const TONE_COUNT = 6;

/** One bar of the histogram, ready to render. */
export interface HistogramRow extends ProbeBucket {
  /** Host part of `service@hostname`. */
  instance: string;
  /** Service part of `service@hostname`. */
  service: string;
  /** Share of all answered requests, 0…100. */
  percent: number;
  percentLabel: string;
  countLabel: string;
  /** Stable colour index of this instance, 1…TONE_COUNT (CSS class histogram__bar--tone-N). */
  tone: number;
}

/** Gives each X-Served-By value its own colour on first sight and keeps it (cycles after TONE_COUNT). */
export type ToneOf = (servedBy: string) => number;

export function createToneRegistry(): ToneOf {
  const tones = new Map<string, number>();
  return (servedBy) => {
    let tone = tones.get(servedBy);
    if (tone === undefined) {
      tone = (tones.size % TONE_COUNT) + 1;
      tones.set(servedBy, tone);
    }
    return tone;
  };
}

/** Counts X-Served-By values; largest bucket first, ties by name. */
export function countServedBy(values: readonly string[]): ProbeBucket[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([servedBy, count]) => ({ servedBy, count }))
    .sort((a, b) => b.count - a.count || a.servedBy.localeCompare(b.servedBy));
}

export function toHistogramRows(buckets: readonly ProbeBucket[], toneOf: ToneOf): HistogramRow[] {
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  return buckets.map((bucket) => {
    const at = bucket.servedBy.indexOf('@');
    const percent = total === 0 ? 0 : (bucket.count * 100) / total;
    return {
      ...bucket,
      service: at > 0 ? bucket.servedBy.slice(0, at) : '',
      instance: at >= 0 ? bucket.servedBy.slice(at + 1) : bucket.servedBy,
      percent,
      percentLabel: formatPercent(percent),
      countLabel: formatCount(bucket.count),
      tone: toneOf(bucket.servedBy),
    };
  });
}

