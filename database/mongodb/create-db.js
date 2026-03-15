// use obuv_store;

// 1. Роли пользователей
db.createCollection("roles", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name"],
      properties: {
        name: {
          bsonType: "string",
          enum: [
            "Администратор",
            "Менеджер",
            "Авторизированный клиент",
            "Гость",
          ],
        },
        permissions: { bsonType: "array" },
      },
    },
  },
});
db.roles.createIndex({ name: 1 }, { unique: true });

// 2. Пользователи
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["full_name", "email", "password", "role_id"],
      properties: {
        full_name: { bsonType: "string" },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
        },
        password: { bsonType: "string" },
        role_id: { bsonType: "objectId" },
        phone: { bsonType: "string" },
        registration_date: { bsonType: "date" },
        is_active: { bsonType: "bool" },
      },
    },
  },
});
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role_id: 1 });

// 3. Категории товаров
db.createCollection("categories", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name"],
      properties: {
        name: { bsonType: "string" },
        description: { bsonType: "string" },
      },
    },
  },
});
db.categories.createIndex({ name: 1 }, { unique: true });

// 4. Поставщики
db.createCollection("suppliers", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name"],
      properties: {
        name: { bsonType: "string" },
        contact_info: { bsonType: "string" },
        phone: { bsonType: "string" },
        email: { bsonType: "string" },
      },
    },
  },
});
db.suppliers.createIndex({ name: 1 }, { unique: true });

// 5. Производители
db.createCollection("manufacturers", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name"],
      properties: {
        name: { bsonType: "string" },
        country: { bsonType: "string" },
      },
    },
  },
});
db.manufacturers.createIndex({ name: 1 }, { unique: true });

// 6. Пункты выдачи
db.createCollection("pickup_points", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["address"],
      properties: {
        address: { bsonType: "string" },
        city: { bsonType: "string" },
        postal_code: { bsonType: "string" },
        is_active: { bsonType: "bool" },
      },
    },
  },
});
db.pickup_points.createIndex({ address: 1 }, { unique: true });
db.pickup_points.createIndex({ city: 1 });

// 7. Товары
db.createCollection("products", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "article",
        "name",
        "unit",
        "price",
        "supplier_id",
        "manufacturer_id",
        "category_id",
        "stock_quantity",
      ],
      properties: {
        article: { bsonType: "string" },
        name: { bsonType: "string" },
        unit: { bsonType: "string" },
        price: { bsonType: "double", minimum: 0 },
        supplier_id: { bsonType: "objectId" },
        manufacturer_id: { bsonType: "objectId" },
        category_id: { bsonType: "objectId" },
        discount: { bsonType: "int", minimum: 0, maximum: 100 },
        stock_quantity: { bsonType: "int", minimum: 0 },
        description: { bsonType: "string" },
        image_url: { bsonType: "string" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: "date" },
      },
    },
  },
});
db.products.createIndex({ article: 1 }, { unique: true });
db.products.createIndex({ category_id: 1 });
db.products.createIndex({ supplier_id: 1 });
db.products.createIndex({ manufacturer_id: 1 });
db.products.createIndex({ name: "text", description: "text" });

// 8. Заказы
db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "order_number",
        "order_article",
        "order_date",
        "pickup_point_id",
        "user_id",
        "status",
      ],
      properties: {
        order_number: { bsonType: "int" },
        order_article: { bsonType: "string" },
        order_date: { bsonType: "date" },
        delivery_date: { bsonType: "date" },
        pickup_point_id: { bsonType: "objectId" },
        user_id: { bsonType: "objectId" },
        pickup_code: { bsonType: "string" },
        status: {
          bsonType: "string",
          enum: ["Новый", "В обработке", "Завершен", "Отменен"],
        },
        total_amount: { bsonType: "double" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: "date" },
      },
    },
  },
});
db.orders.createIndex({ order_number: 1 }, { unique: true });
db.orders.createIndex({ user_id: 1 });
db.orders.createIndex({ status: 1 });

// 9. Детали заказов (для нормализации)
db.createCollection("order_items", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["order_id", "product_id", "quantity", "price_at_order"],
      properties: {
        order_id: { bsonType: "objectId" },
        product_id: { bsonType: "objectId" },
        quantity: { bsonType: "int", minimum: 1 },
        price_at_order: { bsonType: "double", minimum: 0 },
        discount_at_order: { bsonType: "int", minimum: 0, maximum: 100 },
      },
    },
  },
});
db.order_items.createIndex({ order_id: 1, product_id: 1 }, { unique: true });

// Роли
db.roles.insertMany([
  {
    name: "Администратор",
    permissions: [
      "view_products",
      "filter_products",
      "add_products",
      "edit_products",
      "delete_products",
      "view_orders",
      "add_orders",
      "edit_orders",
      "delete_orders",
    ],
  },
  {
    name: "Менеджер",
    permissions: ["view_products", "filter_products", "view_orders"],
  },
  {
    name: "Авторизированный клиент",
    permissions: ["view_products"],
  },
  {
    name: "Гость",
    permissions: ["view_products_limited"],
  },
]);

// Категории
db.categories.insertMany([
  { name: "Женская обувь", description: "Обувь для женщин" },
  { name: "Мужская обувь", description: "Обувь для мужчин" },
]);

// Поставщики
db.suppliers.insertMany([
  { name: "Kari", contact_info: "Основной поставщик" },
  { name: "Обувь для вас", contact_info: "Поставщик обуви" },
]);

// Производители
db.manufacturers.insertMany([
  { name: "Kari", country: "Россия" },
  { name: "Marco Tozzi", country: "Германия" },
  { name: "Рос", country: "Россия" },
  { name: "Rieker", country: "Швейцария" },
  { name: "Alessio Nesca", country: "Италия" },
  { name: "CROSBY", country: "Великобритания" },
]);

print("- Ролей:", db.roles.count());
print("- Категорий:", db.categories.count());
print("- Поставщиков:", db.suppliers.count());
print("- Производителей:", db.manufacturers.count());
