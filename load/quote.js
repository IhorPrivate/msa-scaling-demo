// k6 load script: a constant arrival rate against the CPU-heavy quote endpoint.
//
//   BASE_URL    target, default http://localhost:8080 (the edge)
//   RATE        requests per second, default 20
//   DURATION    test length, default 60s
//   ITERATIONS  Monte Carlo iterations per request, default 200000
//   PRODUCT_ID  product to quote, default 1
import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const RATE = parseInt(__ENV.RATE || '20', 10);
const DURATION = __ENV.DURATION || '60s';
const ITERATIONS = __ENV.ITERATIONS || '200000';
const PRODUCT_ID = __ENV.PRODUCT_ID || '1';

// One sample per response, tagged with the instance that produced it.
// The per-instance split is in the raw output, e.g.:  k6 run --out csv=out.csv load/quote.js
const servedBy = new Counter('served_by');

export const options = {
  scenarios: {
    quote: {
      // Open model: requests start at a fixed rate regardless of how fast the system answers.
      executor: 'constant-arrival-rate',
      rate: RATE,
      timeUnit: '1s',
      duration: DURATION,
      preAllocatedVUs: Math.max(10, RATE * 2),
      maxVUs: Math.max(50, RATE * 10),
    },
  },
  summaryTrendStats: ['avg', 'med', 'p(95)', 'p(99)', 'max'],
};

export default function () {
  const res = http.get(
    `${BASE_URL}/api/catalog/products/${PRODUCT_ID}/quote?iterations=${ITERATIONS}`,
    { tags: { name: 'quote' } },
  );
  check(res, { 'status is 200': (r) => r.status === 200 });
  servedBy.add(1, { instance: res.headers['X-Served-By'] || 'unknown' });
}
