-- База данных для лабораторной работы № 3.
-- Запуск: psql -U postgres -f sql/schema.sql

CREATE DATABASE shield_factorial
    WITH ENCODING 'UTF8';

\connect shield_factorial

CREATE TABLE IF NOT EXISTS factorial_requests (
    id          bigserial PRIMARY KEY,
    n           integer     NOT NULL CHECK (n >= 0 AND n <= 1000),
    result      text        NOT NULL,
    digits      integer     NOT NULL CHECK (digits > 0),
    duration_ms integer     NOT NULL CHECK (duration_ms >= 0),
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_factorial_requests_created_at
    ON factorial_requests (created_at DESC);
