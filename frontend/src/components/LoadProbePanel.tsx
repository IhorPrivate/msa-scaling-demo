import { BURST_LIMITS, PROBE_LIMITS, TARGET_OPTIONS, useLoadProbe } from '../hooks/useLoadProbe';
import type { Product } from '../types';
import { Histogram } from './Histogram';

export interface LoadProbePanelProps {
  products: Product[];
}

/** 'Request distribution': X-Served-By histogram, probe and burst load. */
export function LoadProbePanel({ products }: LoadProbePanelProps) {
  const p = useLoadProbe(products);
  return (
    <section className="probe" aria-labelledby="probe-title">
      <h2 id="probe-title" className="probe__title">
        Розподіл запитів
      </h2>
      <p className="probe__lead">
        Кожна відповідь несе заголовок X-Served-By з іменем репліки. Смуги показують, скільки запитів обробила кожна.
      </p>

      <div className="probe__section">
        <div className="probe__controls">
          <div>
            <p className="segmented-label" id="probe-target">
              Сервіс
            </p>
            <div className="segmented" role="radiogroup" aria-labelledby="probe-target">
              {TARGET_OPTIONS.map((option) => (
                <label key={option.value} className="segmented__option">
                  <input
                    type="radio"
                    name="probe-target"
                    value={option.value}
                    checked={p.target === option.value}
                    onChange={() => p.setTarget(option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>
          <label className="field">
            Кількість запитів, {PROBE_LIMITS.min}–{PROBE_LIMITS.max}
            <input
              type="number"
              inputMode="numeric"
              min={PROBE_LIMITS.min}
              max={PROBE_LIMITS.max}
              value={p.probeRequests}
              onChange={(e) => p.setProbeRequests(e.target.value)}
            />
          </label>
          <div className="probe__buttons">
            <button type="button" className="button button--primary" onClick={() => void p.probe()} disabled={p.probing}>
              {p.probing ? 'Надсилаємо…' : 'Надіслати запити'}
            </button>
          </div>
          <label className="probe__toggle">
            <input type="checkbox" checked={p.autoRefresh} onChange={(e) => p.setAutoRefresh(e.target.checked)} />
            Повторювати кожні {p.pollingLabel}
          </label>
        </div>

        <div className="probe__result" aria-live="polite">
          {p.probeSummary && <p className="probe__summary">{p.probeSummary}</p>}
          {p.probeError && (
            <p className="notice notice--error" role="alert">
              {p.probeError}
            </p>
          )}
          <Histogram
            rows={p.histogram}
            label="Розподіл запитів за репліками"
            emptyText={p.probeEmptyText}
          />
        </div>
      </div>

      <div className="probe__section">
        <div className="probe__controls">
          <h3 className="probe__subtitle">Навантаження</h3>
          <label className="field">
            Товар
            <select value={p.burstProductId} onChange={(e) => p.setBurstProductId(e.target.value)} disabled={p.bursting}>
              {p.productOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <div className="probe__row">
            <label className="field">
              Запитів
              <input
                type="number"
                inputMode="numeric"
                min={BURST_LIMITS.requests.min}
                max={BURST_LIMITS.requests.max}
                value={p.burstRequests}
                onChange={(e) => p.setBurstRequests(e.target.value)}
                disabled={p.bursting}
              />
            </label>
            <label className="field">
              Одночасно
              <input
                type="number"
                inputMode="numeric"
                min={BURST_LIMITS.concurrency.min}
                max={BURST_LIMITS.concurrency.max}
                value={p.burstConcurrency}
                onChange={(e) => p.setBurstConcurrency(e.target.value)}
                disabled={p.bursting}
              />
            </label>
          </div>
          <label className="field">
            Ітерацій на запит
            <input
              type="number"
              inputMode="numeric"
              min={BURST_LIMITS.iterations.min}
              max={BURST_LIMITS.iterations.max}
              step={1000}
              value={p.burstIterations}
              onChange={(e) => p.setBurstIterations(e.target.value)}
              disabled={p.bursting}
            />
          </label>
          <div className="probe__buttons">
            <button type="button" className="button button--primary" onClick={() => void p.burst()} disabled={!p.canBurst}>
              {p.bursting ? 'Навантажуємо…' : 'Запустити навантаження'}
            </button>
            {p.bursting && (
              <button type="button" className="button button--secondary" onClick={p.stopBurst}>
                Зупинити
              </button>
            )}
          </div>
        </div>

        <div className="probe__result" aria-live="polite">
          {p.burstSummary && <p className="probe__summary">{p.burstSummary}</p>}
          {p.burstSummary && (
            <div
              className="probe__progress"
              role="progressbar"
              aria-label="Виконано запитів"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={p.burstProgress}
            >
              <div className="probe__progress-fill" style={{ width: `${p.burstProgress}%` }} />
            </div>
          )}
          {p.burstError && (
            <p className="notice notice--error" role="alert">
              {p.burstError}
            </p>
          )}
          <Histogram
            rows={p.burstHistogram}
            label="Розподіл навантаження за репліками"
            emptyText={p.burstEmptyText}
          />
        </div>
      </div>
    </section>
  );
}
