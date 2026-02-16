# Promo Analytics App

Fullstack приложение для управления промокодами с аналитикой на основе двухуровневой архитектуры данных.

## Архитектура

### Двухуровневая архитектура данных

Приложение использует разделение ответственности между базами данных:

- **MongoDB** — источник истины для CRUD операций:
  - Пользователи
  - Промокоды
  - Заказы
  - История использований промокодов (для валидации лимитов)

- **ClickHouse** — аналитическая база данных:
  - События использования промокодов (`promo_usage_events`)
  - Агрегированная статистика по пользователям
  - Агрегированная статистика по промокодам
  - История использований с фильтрацией по датам

- **Redis** — кэширование и защита от race conditions:
  - Распределённые блокировки при применении промокодов
  - Предотвращение одновременного использования одного промокода

### Синхронизация данных

При применении промокода к заказу:
1. Создаётся запись в MongoDB (Order + PromoUsage)
2. Одновременно записывается событие в ClickHouse через `AnalyticsService.recordPromoUsage()`
3. Это обеспечивает консистентность данных между базами

## Технологический стек

### Backend
- **NestJS** — фреймворк для Node.js
- **TypeScript** — типизированный JavaScript
- **Mongoose** — ODM для MongoDB
- **@clickhouse/client** — клиент для ClickHouse
- **ioredis** — клиент для Redis
- **JWT** — аутентификация
- **Swagger** — API документация

### Frontend
- **React** — UI библиотека
- **Vite** — сборщик
- **TypeScript** — типизация
- **Material-UI (MUI)** — компоненты UI
- **material-react-table** — таблицы с server-side пагинацией
- **Axios** — HTTP клиент

### Базы данных
- **MongoDB 7** — основная БД
- **ClickHouse 24.3** — аналитическая БД
- **Redis 7** — кэш и блокировки

### Инфраструктура
- **Docker Compose** — оркестрация сервисов

## Установка и запуск

### Предварительные требования

- Node.js 18+ 
- Docker и Docker Compose
- npm или yarn

### Шаг 1: Запуск баз данных

```bash
cd infra
docker-compose up -d
```

Это запустит:
- MongoDB на порту 27017
- ClickHouse на портах 8123 (HTTP) и 9000 (Native)
- Redis на порту 6379

### Шаг 2: Настройка Backend

```bash
cd backend
npm install
```

Создайте файл `.env` в папке `backend`:

```env
MONGO_URI=mongodb://root:example@localhost:27017/promo?authSource=admin
JWT_SECRET=supersecret_jwt_key
JWT_EXPIRES_IN=3600

CLICKHOUSE_HOST=http://localhost:8123
CLICKHOUSE_DATABASE=promo_analytics
CLICKHOUSE_USER=default
CLICKHOUSE_PASSWORD=

REDIS_HOST=localhost
REDIS_PORT=6379
```

Запуск backend:

```bash
npm run start:dev
```

Backend будет доступен на `http://localhost:3000`
Swagger документация: `http://localhost:3000/api`

### Шаг 3: Настройка Frontend

```bash
cd frontend
npm install
```

Создайте файл `.env` в папке `frontend`:

```env
VITE_API_URL=http://localhost:3000
```

Запуск frontend:

```bash
npm run dev
```

Frontend будет доступен на `http://localhost:5173`

## Использование

### Регистрация и вход

1. Откройте `http://localhost:5173`
2. Зарегистрируйте нового пользователя или войдите
3. После входа вы получите JWT токен, который будет использоваться для всех запросов

### Управление промокодами

- Создание промокодов с указанием:
  - Кода (уникальный)
  - Процента скидки
  - Лимитов использования (общий и на пользователя)
  - Дат начала и окончания действия
  - Статуса активности

### Применение промокодов

- Создание заказа с применением промокода
- Автоматическая валидация:
  - Существование и активность промокода
  - Срок действия
  - Лимиты использования
- Защита от race conditions через Redis блокировки

### Аналитика

Три аналитические таблицы с server-side пагинацией, сортировкой и фильтрацией по датам:

1. **Аналитика: Пользователи**
   - Количество заказов
   - Общая сумма заказов
   - Количество использованных промокодов

2. **Аналитика: Промокоды**
   - Количество использований
   - Уникальные пользователи
   - Выручка

3. **История использований промокодов**
   - Детальная история каждого использования
   - Сумма скидки и заказа
   - Дата использования

Все таблицы поддерживают:
- Фильтрацию по диапазону дат (пресеты: Сегодня, 7 дней, 30 дней, Произвольный)
- Server-side пагинацию
- Server-side сортировку
- Данные загружаются из ClickHouse

## API Endpoints

### Аутентификация
- `POST /auth/register` — регистрация
- `POST /auth/login` — вход

### Пользователи
- `GET /users/me` — текущий пользователь
- `GET /users` — список пользователей
- `GET /users/:id` — пользователь по ID
- `PATCH /users/:id` — обновление пользователя
- `DELETE /users/:id/deactivate` — деактивация

### Промокоды
- `GET /promocodes` — список промокодов
- `GET /promocodes/:id` — промокод по ID
- `POST /promocodes` — создание промокода
- `PATCH /promocodes/:id` — обновление промокода
- `DELETE /promocodes/:id` — деактивация

### Заказы
- `GET /orders` — все заказы (для текущего пользователя)
- `POST /orders/apply-promocode` — применение промокода

### Аналитика (ClickHouse)
- `GET /analytics/users` — статистика по пользователям
- `GET /analytics/promocodes` — статистика по промокодам
- `GET /analytics/promo-usage` — история использований

Все эндпоинты (кроме `/auth/*`) требуют JWT токен в заголовке `Authorization: Bearer <token>`

## Структура проекта

```
promo-analytics-app/
├── backend/
│   ├── src/
│   │   ├── auth/          # Аутентификация и JWT
│   │   ├── users/         # Управление пользователями
│   │   ├── promocodes/    # Управление промокодами
│   │   ├── orders/        # Заказы и применение промокодов
│   │   ├── promo-usage/   # История использований (MongoDB)
│   │   ├── analytics/     # Аналитика (ClickHouse)
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── providers/
│   │   │   └── dto/
│   │   └── redis/         # Redis сервис для блокировок
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/           # API клиенты
│   │   ├── components/    # React компоненты
│   │   ├── pages/         # Страницы приложения
│   │   └── hooks/         # React hooks
│   └── .env
└── infra/
    └── docker-compose.yml  # Docker Compose конфигурация
```

## Особенности реализации

### Защита от race conditions

При применении промокода используется распределённая блокировка Redis:
- Ключ блокировки: `promocode:{code}:{userId}`
- TTL блокировки: 10 секунд
- Если блокировка не получена, возвращается ошибка

### Автоматическая инициализация ClickHouse

При старте приложения автоматически создаётся таблица `promo_usage_events` в ClickHouse с оптимальной структурой:
- Engine: MergeTree
- Сортировка по `(createdAt, promocodeId)`
- Партиционирование по месяцам

### Server-side пагинация и сортировка

Все аналитические запросы выполняются на стороне ClickHouse:
- Фильтрация по датам на уровне SQL
- Агрегация данных в ClickHouse
- Пагинация через LIMIT/OFFSET
- Сортировка через ORDER BY

## Разработка

### Запуск в режиме разработки

Backend:
```bash
cd backend
npm run start:dev
```

Frontend:
```bash
cd frontend
npm run dev
```

### Тестирование

```bash
cd backend
npm test
```
