-- One database, one schema and one role per service.
-- Runs once, on the first start of an empty PostgreSQL data directory.

select 'create database scaleshop'
where not exists (select from pg_database where datname = 'scaleshop')
\gexec

\connect scaleshop

create role catalog_svc login password 'catalog_svc';
create role cart_svc    login password 'cart_svc';

-- Nobody but the two service roles may connect or use the shared "public" schema.
revoke all on database scaleshop from public;
revoke all on schema public from public;
grant connect on database scaleshop to catalog_svc, cart_svc;

-- A service owns its schema and has no rights in the other one.
create schema catalog authorization catalog_svc;
create schema cart    authorization cart_svc;

alter role catalog_svc in database scaleshop set search_path = catalog;
alter role cart_svc    in database scaleshop set search_path = cart;
