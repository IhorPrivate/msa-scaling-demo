# ScaleShop — msa-scaling-demo

Навчальний проєкт до лекції «Масштабування» дисципліни «Мікросервісна архітектура та розподілені системи».
Це **стартовий стан**: невеликий інтернет-магазин кави та чаю, який запускається однією командою.
Усе, що стосується теми лекції, ми додаємо на занятті разом.

## Що всередині

```
browser ──► edge (nginx) ──► frontend (nginx, SPA)
                 ├──► catalog-service ──┐
                 └──► cart-service ─────┼──► PostgreSQL (БД scaleshop: схеми catalog, cart)
                         └─► catalog ───┘
```

| Сервіс | Технології | Призначення |
|---|---|---|
| `edge` | nginx | єдина точка входу, reverse proxy |
| `frontend` | React 19, TypeScript, Vite, LESS, axios | каталог, кошик, панель «Розподіл запитів» |
| `catalog-service` | Java 25, Spring Boot 4.2, Spring MVC, JdbcClient, Flyway | товари, CPU-важкий розрахунок ціни (`quote`) |
| `cart-service` | Java 25, Spring Boot 4.2, Spring MVC, RestClient | кошик; ціну товару бере з `catalog-service` |
| `postgres` | PostgreSQL 18 | одна БД, окрема схема й роль на кожен сервіс |

Кожна відповідь обох Java-сервісів має заголовок `X-Served-By: <service>@<hostname>` — за ним видно,
який саме екземпляр обробив запит.

## Що потрібно встановити

- Docker 25+ (Docker Desktop або Docker Engine з плагіном Compose)
- JDK 25 і Maven 3.9+ — для запуску сервісів з IDE (для Docker не обов'язково: збірка йде в контейнері)
- Node.js 22 — лише якщо хочете запускати фронтенд у режимі розробки
- для другої частини заняття: [kind](https://kind.sigs.k8s.io/) **v0.33.0 або новіший** (кластер — Kubernetes 1.37.0) і `kubectl`

## Швидкий старт

```bash
docker compose up -d --build
```

Перша збірка триває кілька хвилин (завантажуються залежності Maven і npm). Після запуску:

- застосунок: <http://localhost:8080>
- перевірка, що все працює:

```bash
scripts/smoke.sh
```

| Адреса | Що це |
|---|---|
| <http://localhost:8080> | edge (фронтенд і API) |
| <http://localhost:8081> | catalog-service напряму |
| <http://localhost:8082> | cart-service напряму |
| `localhost:5432` | PostgreSQL (`postgres` / `postgres`) |

Зупинити й видалити дані: `scripts/reset.sh`.

## REST API

Шляхи однакові через edge і напряму в сервісі.

catalog-service:

| Метод і шлях | Відповідь |
|---|---|
| `GET /api/catalog/products` | список товарів `{ id, sku, name, price, stock }` |
| `GET /api/catalog/products/{id}` | товар або 404 |
| `POST /api/catalog/products` | створює товар, 201 |
| `GET /api/catalog/products/{id}/quote?iterations=200000` | `{ productId, basePrice, quotedPrice, iterations, computeMs }`; `iterations` — від 1 000 до 5 000 000 |
| `GET /api/catalog/instance` | `{ service, instanceId, pid, startedAt, availableProcessors, maxHeapMb, javaVersion }` |

cart-service:

| Метод і шлях | Відповідь |
|---|---|
| `GET /api/cart/carts/{cartId}` | `{ cartId, items: [{ productId, sku, name, unitPrice, quantity }], total }` |
| `POST /api/cart/carts/{cartId}/items` | тіло `{ productId, quantity }`, повертає кошик |
| `DELETE /api/cart/carts/{cartId}/items/{productId}` | повертає кошик |
| `DELETE /api/cart/carts/{cartId}` | 204 |
| `GET /api/cart/instance` | як у catalog-service |

`cartId` — UUID, який фронтенд генерує сам і зберігає в `localStorage`. Помилки повертаються у форматі
Problem Details (RFC 9457).

## Запуск з IDE

1. Підніміть лише базу даних: `docker compose up -d postgres`.
2. Запустіть `CatalogServiceApplication` з аргументом `--server.port=8081`.
3. Запустіть `CartServiceApplication` з аргументами `--server.port=8082 --catalog.base-url=http://localhost:8081`.

Те саме з командного рядка:

```bash
mvn -pl catalog-service spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"
mvn -pl cart-service spring-boot:run -Dspring-boot.run.arguments="--server.port=8082 --catalog.base-url=http://localhost:8081"
```

Фронтенд у режимі розробки (запити `/api` проксуються на edge, тож стек Compose має працювати):

```bash
cd frontend
npm install
npm run dev
```

## Навантаження

```bash
scripts/load-compose.sh                      # 20 запитів/с протягом 60 с на /quote
RATE=50 DURATION=30s scripts/load-compose.sh
```

Скрипт запускає [k6](https://k6.io/) у Docker; сценарій — `load/quote.js`
(змінні `BASE_URL`, `RATE`, `DURATION`, `ITERATIONS`).

## Kubernetes (kind) — друга частина заняття

```bash
scripts/kind-up.sh
```

Скрипт створює кластер `scaleshop` (1 control-plane + 2 workers), збирає образи `scaleshop/<name>:dev`,
завантажує їх у вузли й застосовує маніфести з `k8s/base`. Застосунок: <http://localhost:8088>.

```bash
BASE_URL=http://localhost:8088 scripts/smoke.sh   # перевірка
kubectl -n scaleshop get pods -o wide
kubectl apply -f k8s/tools/k6-job.yaml            # навантаження зсередини кластера
scripts/kind-down.sh                              # видалити кластер
```

Перед повторним запуском k6 видаліть попередній Job: `kubectl -n scaleshop delete job k6-quote`.

## Структура

```
catalog-service/   Java: controller → service → repository, model (records), web, config
cart-service/      Java: те саме + client (звернення до catalog-service)
frontend/          React: services (axios) → hooks (логіка) → components (лише рендер), context, styles
edge/              nginx: шаблон конфігурації reverse proxy
infra/postgres/    init.sql: база, ролі, схеми
compose.yaml       локальний запуск усього стеку
kind/              конфігурація кластера kind
k8s/base/          маніфести застосунку
k8s/tools/         Job із k6
load/              сценарії навантаження k6
scripts/           build-images, kind-up, kind-down, load-compose, smoke, reset
```
