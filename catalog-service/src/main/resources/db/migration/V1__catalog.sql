-- Runs in schema "catalog" (Flyway default schema of this service).
create table products (
    id    bigserial      primary key,
    sku   varchar(32)    not null unique,
    name  varchar(200)   not null,
    price numeric(12, 2) not null check (price > 0),
    stock integer        not null default 0 check (stock >= 0)
);
