# shield-factorial

Лабораторная работа № 3 по дисциплине «Технологии разработки программного обеспечения».
Вариант 20: сервер вычисляет факториал числа по формуле `N! = N * (N - 1)!`, при этом `0! = 1`.

## Стек

- Node.js 20 LTS, Express 4
- PostgreSQL 16
- `pg`, `dotenv`

## Установка

```bash
git clone https://github.com/Bu4er222/shield-factorial.git
cd shield-factorial
npm install
cp .env.example .env      # и указать свой пароль PostgreSQL
```

## База данных

```bash
psql -U postgres -f sql/schema.sql
```

## Запуск

```bash
npm start
# API запущен: http://localhost:3000/api/v1/factorial
```

## Проверка

```bash
curl -X POST http://localhost:3000/api/v1/factorial \
  -H "Content-Type: application/json" \
  -d '{"n": 5}'
```

Ответ:

```json
{"data":{"id":1,"n":5,"factorial":"120","digits":3,"durationMs":0,"createdAt":"2026-11-20T10:00:00.000Z"}}
```

Допустимый диапазон `n` — от 0 до 1000. Отрицательные, дробные и нечисловые значения
возвращают `400 VALIDATION_ERROR`.
