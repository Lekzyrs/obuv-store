## Диаграммы и Word документ находятся в папке docs


## Установка и запуск

### Требования
- Node.js (v14 или выше)
- MongoDB (v4.4 или выше)
- npm или yarn

### 1. Клонирование репозитория

```bash
git clone https://github.com/your-username/obuv-store.git
cd obuv-store
```

### 2. Настройка базы данных

#### Запуск MongoDB
```bash
# Для macOS (через Homebrew)
brew services start mongodb-community

# Для Linux
sudo systemctl start mongod
```

#### Создание базы данных и импорт данных

```bash
cd database/mongodb
mongosh < 01-create-db.js
node database/import-scripts/import-all.js

```

### 3. Настройка backend

```bash
cd server
npm install
```

Создайте файл `.env` в папке `server`:

```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/obuv_store
JWT_SECRET=your-super-secret-key-here-change-this
JWT_EXPIRES_IN=24h
NODE_ENV=development
```

Запуск сервера:

```bash
# Режим разработки
npm run dev

# Production режим
npm start
```

### 4. Настройка frontend

В новом терминале:

```bash
cd client
npm install
```

Создайте файл `.env` в папке `client`:

```env
REACT_APP_API_URL=http://localhost:5001/api
PORT=3000
```

Запуск клиента:

```bash
npm start
```

## Возможные проблемы и решения

### Ошибки валидации MongoDB
```bash
# Отключите валидацию
mongosh
use obuv_store;
db.runCommand({ collMod: "products", validator: {}, validationLevel: "off" });
db.runCommand({ collMod: "orders", validator: {}, validationLevel: "off" });
db.runCommand({ collMod: "order_items", validator: {}, validationLevel: "off" });
db.runCommand({ collMod: "users", validator: {}, validationLevel: "off" });
db.runCommand({ collMod: "roles", validator: {}, validationLevel: "off" });
db.runCommand({ collMod: "categories", validator: {}, validationLevel: "off" });
db.runCommand({ collMod: "suppliers", validator: {}, validationLevel: "off" });
db.runCommand({ collMod: "manufacturers", validator: {}, validationLevel: "off" });
db.runCommand({ collMod: "pickup_points", validator: {}, validationLevel: "off" });

```
