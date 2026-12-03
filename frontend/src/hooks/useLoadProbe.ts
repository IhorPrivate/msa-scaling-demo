import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchInstance } from '../services/instanceService';
import { fetchQuote } from '../services/catalogService';
import { useAppConfig } from '../context/AppConfigContext';
import { countServedBy, createToneRegistry, toHistogramRows } from '../utils/histogram';
import type { HistogramRow } from '../utils/histogram';
import { toErrorMessage } from '../utils/errors';
import { formatCount, formatMs, parseIntInRange } from '../utils/format';
import { runPool } from '../utils/pool';
import type { Product, ServiceName } from '../types';

export const PROBE_LIMITS = { min: 10, max: 200 } as const;
export const BURST_LIMITS = {
  requests: { min: 1, max: 1000 },
  iterations: { min: 1_000, max: 5_000_000 },
  concurrency: { min: 1, max: 64 },
} as const;

/** Services the distribution probe can target, with their labels. */
export const TARGET_OPTIONS: ReadonlyArray<{ value: ServiceName; label: string }> = [
  { value: 'catalog', label: 'Каталог' },
  { value: 'cart', label: 'Кошик' },
];

export interface ProductOption {
  value: string;
  label: string;
}

export interface UseLoadProbe {
  /** Service whose /instance endpoint is probed. */
  target: ServiceName;
  setTarget: (target: ServiceName) => void;
  /** N of the probe, as typed. */
  probeRequests: string;
  setProbeRequests: (value: string) => void;
  /** Responses of the last probe grouped by X-Served-By, largest first. */
  histogram: HistogramRow[];
  /** Summary of the last probe, e.g. "30 відповідей за 412 мс"; null before the first run. */
  probeSummary: string | null;
  /** Requests of the last probe that failed. */
  failed: number;
  probeError: string | null;
  /** Text in place of the histogram when it has no bars. */
  probeEmptyText: string;
  probing: boolean;
  /** Fires N parallel GET /api/{target}/instance and rebuilds the histogram. */
  probe: () => Promise<void>;
  autoRefresh: boolean;
  setAutoRefresh: (on: boolean) => void;
  pollingLabel: string;

  productOptions: ProductOption[];
  burstProductId: string;
  setBurstProductId: (value: string) => void;
  burstRequests: string;
  setBurstRequests: (value: string) => void;
  burstIterations: string;
  setBurstIterations: (value: string) => void;
  burstConcurrency: string;
  setBurstConcurrency: (value: string) => void;
  bursting: boolean;
  /** Whole percent 0…100, for the progress bar. */
  burstProgress: number;
  /** e.g. "120 з 200, помилок: 3, 8,4 с"; null before the first run. */
  burstSummary: string | null;
  burstFailed: number;
  /** Validation message or the last request error. */
  burstError: string | null;
  /** Responses of the last burst grouped by X-Served-By, largest first. */
  burstHistogram: HistogramRow[];
  burstEmptyText: string;
  /** "Навантаження": K quote requests with at most `burstConcurrency` in flight. */
  burst: () => Promise<void>;
  stopBurst: () => void;
  canBurst: boolean;
}

interface BurstState {
  total: number;
  done: number;
  failed: number;
  ms: number;
  rows: HistogramRow[];
  error: string | null;
}

const IDLE_BURST: BurstState = { total: 0, done: 0, failed: 0, ms: 0, rows: [], error: null };

function clampDefault(value: number): string {
  return String(Math.min(PROBE_LIMITS.max, Math.max(PROBE_LIMITS.min, value)));
}

/** Request distribution probe and burst load (services/instanceService, services/catalogService). */
export function useLoadProbe(products: Product[]): UseLoadProbe {
  const config = useAppConfig();
  const [target, setTarget] = useState<ServiceName>('catalog');
  const [probeRequests, setProbeRequests] = useState(() => clampDefault(config.probeRequests));
  const [histogram, setHistogram] = useState<HistogramRow[]>([]);
  const [probeSummary, setProbeSummary] = useState<string | null>(null);
  const [failed, setFailed] = useState(0);
  const [probeError, setProbeError] = useState<string | null>(null);
  const [probing, setProbing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const probingNow = useRef(false);
  // One registry for both histograms: an instance keeps its colour across probe and load.
  const [toneOf] = useState(createToneRegistry);

  const [burstProductId, setBurstProductId] = useState('');
  const [burstRequests, setBurstRequests] = useState('100');
  const [burstIterations, setBurstIterations] = useState('200000');
  const [burstConcurrency, setBurstConcurrency] = useState('8');
  const [bursting, setBursting] = useState(false);
  const [burstState, setBurstState] = useState<BurstState | null>(null);
  const stopRequested = useRef(false);

  const probe = useCallback(async () => {
    if (probingNow.current) return;
    const n = parseIntInRange(probeRequests, PROBE_LIMITS.min, PROBE_LIMITS.max);
    if (n === null) {
      setProbeError(`Кількість запитів: ціле число від ${PROBE_LIMITS.min} до ${PROBE_LIMITS.max}.`);
      return;
    }
    probingNow.current = true;
    setProbing(true);
    setProbeError(null);
    const started = performance.now();
    const results = await Promise.allSettled(Array.from({ length: n }, () => fetchInstance(target)));
    const ms = performance.now() - started;
    const served: string[] = [];
    let firstError: unknown = null;
    for (const result of results) {
      if (result.status === 'fulfilled') served.push(result.value.servedBy);
      else firstError ??= result.reason;
    }
    const lost = n - served.length;
    setHistogram(toHistogramRows(countServedBy(served), toneOf));
    setFailed(lost);
    setProbeSummary(`${formatCount(served.length)} відповідей з ${formatCount(n)} за ${formatMs(ms)}`);
    setProbeError(lost > 0 ? `Невдалих запитів: ${formatCount(lost)}. ${toErrorMessage(firstError)}` : null);
    probingNow.current = false;
    setProbing(false);
  }, [probeRequests, target, toneOf]);

  useEffect(() => {
    if (!autoRefresh) return;
    void probe();
    const timer = window.setInterval(() => void probe(), config.pollingMs);
    return () => window.clearInterval(timer);
  }, [autoRefresh, probe, config.pollingMs]);

  const effectiveProductId = burstProductId !== '' ? burstProductId : products[0] ? String(products[0].id) : '';

  const burst = useCallback(async () => {
    const productId = Number(effectiveProductId);
    const k = parseIntInRange(burstRequests, BURST_LIMITS.requests.min, BURST_LIMITS.requests.max);
    const iterations = parseIntInRange(burstIterations, BURST_LIMITS.iterations.min, BURST_LIMITS.iterations.max);
    const concurrency = parseIntInRange(burstConcurrency, BURST_LIMITS.concurrency.min, BURST_LIMITS.concurrency.max);
    const invalid =
      effectiveProductId === ''
        ? 'Немає товару для розрахунку: спершу завантажте каталог.'
        : k === null
          ? `Кількість запитів: ціле число від ${BURST_LIMITS.requests.min} до ${BURST_LIMITS.requests.max}.`
          : iterations === null
            ? 'Ітерації: ціле число від 1 000 до 5 000 000.'
            : concurrency === null
              ? `Одночасних запитів: від ${BURST_LIMITS.concurrency.min} до ${BURST_LIMITS.concurrency.max}.`
              : null;
    if (invalid !== null || k === null || iterations === null || concurrency === null) {
      setBurstState({ ...IDLE_BURST, error: invalid });
      return;
    }

    stopRequested.current = false;
    setBursting(true);
    setBurstState({ ...IDLE_BURST, total: k });
    const served: string[] = [];
    let done = 0;
    let lost = 0;
    let lastError: string | null = null;
    const started = performance.now();

    await runPool(
      k,
      concurrency,
      async () => {
        try {
          const { servedBy } = await fetchQuote(productId, iterations);
          served.push(servedBy);
        } catch (e) {
          lost += 1;
          lastError = toErrorMessage(e);
        }
        done += 1;
        setBurstState({
          total: k,
          done,
          failed: lost,
          ms: performance.now() - started,
          rows: toHistogramRows(countServedBy(served), toneOf),
          error: lastError,
        });
      },
      () => stopRequested.current,
    );
    setBursting(false);
  }, [effectiveProductId, burstRequests, burstIterations, burstConcurrency, toneOf]);

  const stopBurst = useCallback(() => {
    stopRequested.current = true;
  }, []);

  const state = burstState ?? IDLE_BURST;
  const hasRun = burstState !== null && state.total > 0;

  return {
    target,
    setTarget,
    probeRequests,
    setProbeRequests,
    histogram,
    probeSummary,
    failed,
    probeError,
    probeEmptyText:
      probeSummary === null ? 'Надішліть запити, щоб побачити, які репліки відповідають.' : 'Жодна репліка не відповіла.',
    probing,
    probe,
    autoRefresh,
    setAutoRefresh,
    pollingLabel: formatMs(config.pollingMs),

    productOptions: products.map((p) => ({ value: String(p.id), label: `${p.name} (${p.sku})` })),
    burstProductId: effectiveProductId,
    setBurstProductId,
    burstRequests,
    setBurstRequests,
    burstIterations,
    setBurstIterations,
    burstConcurrency,
    setBurstConcurrency,
    bursting,
    burstProgress: state.total === 0 ? 0 : Math.round((state.done * 100) / state.total),
    burstSummary: hasRun
      ? `${formatCount(state.done)} з ${formatCount(state.total)}, помилок: ${formatCount(state.failed)}, ${formatMs(state.ms)}`
      : null,
    burstFailed: state.failed,
    burstError: state.error,
    burstHistogram: state.rows,
    burstEmptyText: hasRun
      ? bursting
        ? 'Чекаємо на перші відповіді…'
        : 'Жодна репліка не відповіла.'
      : 'Запустіть навантаження: CPU-важкий розрахунок ціни покаже, як репліки ділять роботу.',
    burst,
    stopBurst,
    canBurst: !bursting && products.length > 0,
  };
}
