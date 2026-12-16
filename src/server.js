'use strict';

require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;
const N_MAX = 1000;

// Пул подключений к PostgreSQL.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
});

/**
 * Вычисление факториала по формуле N! = N * (N - 1)!, при этом 0! = 1.
 * Используется BigInt: 19! уже не помещается в безопасное целое Number.
 *
 * @param {number} n целое число от 0 до N_MAX
 * @returns {bigint} факториал числа n
 */
function factorial(n) {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i += 1n) {
    result *= i;
  }
  return result;
}

const app = express();

app.use(express.json({ limit: '10kb' }));

/** Единый формат ответа с ошибкой. */
function fail(res, status, code, message, details = []) {
  return res.status(status).json({ error: { code, message, details } });
}

/**
 * POST /api/v1/factorial
 * Тело: { "n": <целое число от 0 до 1000> }
 * Ответ: { "data": { id, n, factorial, digits, durationMs, createdAt } }
 */
app.post('/api/v1/factorial', async (req, res) => {
  const body = req.body;

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return fail(res, 400, 'VALIDATION_ERROR',
      'Тело запроса должно быть JSON-объектом',
      [{ field: 'body', message: 'ожидается объект вида { "n": 5 }' }]);
  }

  if (!Object.prototype.hasOwnProperty.call(body, 'n')) {
    return fail(res, 400, 'VALIDATION_ERROR', 'Не передано обязательное поле n',
      [{ field: 'n', message: 'поле обязательно' }]);
  }

  const n = body.n;

  if (typeof n !== 'number' || Number.isNaN(n)) {
    return fail(res, 400, 'VALIDATION_ERROR', 'Поле n должно быть числом',
      [{ field: 'n', message: 'передано значение типа ' + typeof n }]);
  }

  if (!Number.isInteger(n)) {
    return fail(res, 400, 'VALIDATION_ERROR', 'Поле n должно быть целым числом',
      [{ field: 'n', message: 'дробные значения не поддерживаются' }]);
  }

  if (n < 0) {
    return fail(res, 400, 'VALIDATION_ERROR', 'Поле n не может быть отрицательным',
      [{ field: 'n', message: 'допустимый диапазон: 0…' + N_MAX }]);
  }

  if (n > N_MAX) {
    return fail(res, 400, 'VALIDATION_ERROR',
      'Слишком большое значение n',
      [{ field: 'n', message: 'допустимый диапазон: 0…' + N_MAX }]);
  }

  const startedAt = process.hrtime.bigint();
  const value = factorial(n);
  const durationMs = Number((process.hrtime.bigint() - startedAt) / 1000000n);
  const result = value.toString();

  try {
    const { rows } = await pool.query(
      `INSERT INTO factorial_requests (n, result, digits, duration_ms)
       VALUES ($1, $2, $3, $4)
       RETURNING id, created_at`,
      [n, result, result.length, durationMs]
    );

    return res.status(200).json({
      data: {
        id: rows[0].id,
        n,
        factorial: result,
        digits: result.length,
        durationMs,
        createdAt: rows[0].created_at,
      },
    });
  } catch (err) {
    console.error('DB error:', err.message);
    return fail(res, 500, 'DB_ERROR', 'Не удалось сохранить результат вычисления');
  }
});

app.use((req, res) => fail(res, 404, 'NOT_FOUND', 'Метод не найден'));

// Ошибки разбора тела запроса: битый JSON и превышение лимита размера.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return fail(res, 400, 'VALIDATION_ERROR', 'Тело запроса не является корректным JSON',
      [{ field: 'body', message: 'проверьте синтаксис JSON' }]);
  }
  if (err.type === 'entity.too.large') {
    return fail(res, 413, 'PAYLOAD_TOO_LARGE', 'Тело запроса слишком большое',
      [{ field: 'body', message: 'максимальный размер — 10 КБ' }]);
  }
  console.error('Unexpected error:', err);
  return fail(res, 500, 'INTERNAL_ERROR', 'Внутренняя ошибка сервера');
});

app.listen(PORT, () => {
  console.log('API запущен: http://localhost:' + PORT + '/api/v1/factorial');
});
