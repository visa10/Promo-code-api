# Promo Code API

REST API для системы промокодов. NestJS + TypeScript + PostgreSQL + Prisma.

## Стек

- **Runtime:** Node.js
- **Framework:** NestJS
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Validation:** class-validator

## Запуск

### Требования

- Node.js 18+
- Docker и Docker Compose

### Шаги

```bash
# 1. Установить зависимости
npm install

# 2. Поднять PostgreSQL
docker compose up -d

# 3. Применить миграции
npx prisma migrate dev

# 4. Запустить сервер
npm run build && npm start
```

Сервер стартует на `http://localhost:3000`.

Порт можно поменять через переменную `PORT` в `.env`.

## Swagger UI

Интерактивная документация API доступна по адресу:

```
http://localhost:3000/api/docs
```

Swagger показывает все эндпоинты, схемы запросов и ответов с примерами значений, а также коды ошибок.

## API

### Создать промокод

```
POST /promo-codes
Content-Type: application/json

{
  "code": "SUMMER2026",
  "discountPct": 25,
  "maxActivations": 100,
  "expiresAt": "2026-12-31T23:59:59.000Z"
}
```

| Поле             | Тип    | Описание                  |
|------------------|--------|---------------------------|
| `code`           | string | Уникальный код промокода  |
| `discountPct`    | number | Скидка в процентах (1–100)|
| `maxActivations` | number | Лимит активаций (≥ 1)     |
| `expiresAt`      | string | Дата истечения (ISO 8601) |

### Список промокодов

```
GET /promo-codes?page=1&limit=20
```

### Получить промокод по ID

```
GET /promo-codes/:id
```

Возвращает промокод со списком активаций.

### Активировать промокод

```
POST /promo-codes/:id/activate
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Ошибки активации

| Код | Причина                                    |
|-----|--------------------------------------------|
| 400 | Промокод просрочен                         |
| 400 | Превышен лимит активаций                   |
| 404 | Промокод не найден                         |
| 409 | Этот email уже активировал данный промокод |

