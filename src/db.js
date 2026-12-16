'use strict';

require('dotenv').config();
const { Pool } = require('pg');

/**
 * Пул соединений с PostgreSQL.
 * Строка подключения берётся из переменной окружения DATABASE_URL.
 */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
});

module.exports = { pool };
