# Obuv Store

Интернет-магазин обуви (React + Express + MongoDB).

---

## Требования

- Node.js 18+ (LTS)
- MongoDB (локально или в облаке)
- npm

---

## Быстрый старт

### 1. MongoDB

Убедитесь, что MongoDB запущена на `mongodb://localhost:27017`.

На macOS (Homebrew):

```bash
brew services start mongodb-community
```

---

### 2. Настройка .env

Создайте файл `server/.env`:

```env
JWT_SECRET=your_jwt_secret
MONGODB_URI=mongodb://localhost:27017/obuv_store
PORT=5001
```

Опционально — `client/.env` (если нужен нестандартный URL API):

```env
VITE_API_URL=http://localhost:5001/api
```

---

### 3. Установка зависимостей и запуск

Из корня проекта:

```bash
npm run setup
```

Установит зависимости сервера и клиента, затем запустит оба одновременно.

Если зависимости уже установлены:

```bash
npm run dev
```

| Сервис   | Адрес                 |
|----------|-----------------------|
| Backend  | http://localhost:5001 |
| Frontend | http://localhost:3000 |

---

## Остальные команды

```bash
npm run install:all   # только установить зависимости (server + client)
```

Команды внутри `server/` и `client/` доступны как прежде (`npm run dev`, `npm run build` и т.д.).

---

## Импорт тестовых данных

```bash
node database/import-scripts/import-all.js
```

> MongoDB должна быть запущена. В базе должны существовать коллекции `roles`, `suppliers`, `manufacturers`, `categories`.

---

## Структура проекта

```
obuv-store/
├── client/       — frontend (React + Vite)
├── server/       — backend (Express + Mongoose)
├── database/     — скрипты для наполнения БД
└── package.json  — корневой, управляет запуском обеих частей
```

---

## Отладка

- Сервер не стартует — проверьте `JWT_SECRET` в `server/.env`.
- Фронтенд не видит API — убедитесь, что backend запущен на порту `5001`.

---
