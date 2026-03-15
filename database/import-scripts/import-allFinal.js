const { MongoClient, ObjectId } = require("mongodb");
const XLSX = require("xlsx");
const path = require("path");
const fs = require("fs");

const MONGO_URI = "mongodb://localhost:27017";
const DB_NAME = "obuv_store";
const IMPORT_PATH = path.join(__dirname, "../../resources/import/");

function readExcelFile(filePath) {
  console.log(`   Чтение файла: ${path.basename(filePath)}`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Файл не найден: ${filePath}`);
  }

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
    header: 1,
  });

  const headers = data[0];
  const rows = data.slice(1);

  return rows
    .map((row) => {
      const obj = {};
      headers.forEach((header, index) => {
        if (header && row[index] !== undefined) {
          obj[header] = row[index];
        }
      });
      return obj;
    })
    .filter((obj) => Object.keys(obj).length > 0);
}

async function importData() {
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    console.log("Подключено к MongoDB");

    const db = client.db(DB_NAME);

    // Временно удаляем валидацию для импорта
    console.log("\nВременное отключение валидации...");
    await db.command({
      collMod: "products",
      validator: {},
    });

    console.log("Очистка коллекций...");
    await db.collection("users").deleteMany({});
    await db.collection("products").deleteMany({});
    await db.collection("orders").deleteMany({});
    await db.collection("order_items").deleteMany({});
    await db.collection("pickup_points").deleteMany({});

    const roles = await db.collection("roles").find().toArray();
    const adminRole = roles.find((r) => r.name === "Администратор");
    const managerRole = roles.find((r) => r.name === "Менеджер");
    const clientRole = roles.find((r) => r.name === "Авторизированный клиент");

    console.log("\nНАЧАЛО ИМПОРТА");
    console.log("================");

    console.log("\n1. Импорт пользователей:");
    const usersData = readExcelFile(path.join(IMPORT_PATH, "user_import.xlsx"));
    console.log(`   Найдено записей: ${usersData.length}`);

    const userMap = new Map();
    let userCount = 0;

    for (const row of usersData) {
      let roleId;
      switch (row["Роль сотрудника"]) {
        case "Администратор":
          roleId = adminRole._id;
          break;
        case "Менеджер":
          roleId = managerRole._id;
          break;
        case "Авторизированный клиент":
          roleId = clientRole._id;
          break;
        default:
          continue;
      }

      const result = await db.collection("users").insertOne({
        full_name: row["ФИО"],
        email: row["Логин"],
        password: row["Пароль"],
        role_id: roleId,
        registration_date: new Date(),
        is_active: true,
      });
      userMap.set(row["ФИО"], result.insertedId);
      userCount++;
    }
    console.log(`   Добавлено: ${userCount} пользователей`);

    console.log("\n2. Импорт пунктов выдачи:");
    const pointsData = readExcelFile(
      path.join(IMPORT_PATH, "Пункты выдачи_import.xlsx"),
    );
    console.log(`   Найдено записей: ${pointsData.length}`);

    const pointIds = [];
    for (const row of pointsData) {
      const address = row["A"] || row["Адрес"] || Object.values(row)[0];
      if (address) {
        const postalCode = address.split(",")[0].trim();
        const result = await db.collection("pickup_points").insertOne({
          address: address,
          city: "Лесной",
          postal_code: postalCode,
          is_active: true,
        });
        pointIds.push(result.insertedId);
      }
    }
    console.log(`   Добавлено: ${pointIds.length} пунктов выдачи`);

    console.log("\n3. Импорт товаров:");
    const productsData = readExcelFile(path.join(IMPORT_PATH, "Tovar.xlsx"));
    console.log(`   Найдено записей: ${productsData.length}`);

    const suppliers = await db.collection("suppliers").find().toArray();
    const manufacturers = await db.collection("manufacturers").find().toArray();
    const categories = await db.collection("categories").find().toArray();

    const productMap = new Map();
    let productCount = 0;

    for (const row of productsData) {
      const supplier = suppliers.find((s) => s.name === row["Поставщик"]);
      const manufacturer = manufacturers.find(
        (m) => m.name === row["Производитель"],
      );
      const category = categories.find(
        (c) => c.name === row["Категория товара"],
      );

      if (!supplier)
        console.log(`      Поставщик не найден: ${row["Поставщик"]}`);
      if (!manufacturer)
        console.log(`      Производитель не найден: ${row["Производитель"]}`);
      if (!category)
        console.log(`      Категория не найдена: ${row["Категория товара"]}`);

      const result = await db.collection("products").insertOne({
        article: String(row["Артикул"] || ""),
        name: String(row["Наименование товара"] || ""),
        unit: String(row["Единица измерения"] || "шт."),
        price: Number(row["Цена"]) || 0,
        supplier_id: supplier?._id,
        manufacturer_id: manufacturer?._id,
        category_id: category?._id,
        discount: Number(row["Действующая скидка"]) || 0,
        stock_quantity: Number(row["Кол-во на складе"]) || 0,
        description: String(row["Описание товара"] || ""),
        image_url: String(row["Фото"] || "picture.png"),
        created_at: new Date(),
        updated_at: new Date(),
      });
      productMap.set(String(row["Артикул"]), result.insertedId);
      productCount++;
    }
    console.log(`   Добавлено: ${productCount} товаров`);

    console.log("\n4. Импорт заказов:");
    const ordersData = readExcelFile(
      path.join(IMPORT_PATH, "Заказ_import.xlsx"),
    );
    console.log(`   Найдено записей: ${ordersData.length}`);

    let orderCount = 0;
    let itemCount = 0;

    for (const row of ordersData) {
      try {
        let orderDate = new Date(row["Дата заказа"]);
        if (row["Дата заказа"] === "30.02.2025" || isNaN(orderDate)) {
          orderDate = new Date("2025-03-02");
        }

        const deliveryDate = new Date(row["Дата доставки"]);

        const userId = userMap.get(row["ФИО авторизированного клиента"]);
        if (!userId) {
          console.log(
            `      Пользователь не найден: ${row["ФИО авторизированного клиента"]}`,
          );
          continue;
        }

        const pointId = pointIds[Math.floor(Math.random() * pointIds.length)];

        const orderResult = await db.collection("orders").insertOne({
          order_number: Number(row["Номер заказа"]) || 0,
          order_article: String(row["Артикул заказа"] || ""),
          order_date: orderDate,
          delivery_date: deliveryDate,
          pickup_point_id: pointId,
          user_id: userId,
          pickup_code: String(row["Код для получения"] || ""),
          status: String(row["Статус заказа"] || "Новый"),
          created_at: new Date(),
          updated_at: new Date(),
        });
        orderCount++;

        const orderArticle = String(row["Артикул заказа"] || "");
        if (orderArticle) {
          const items = orderArticle.split(", ");
          for (let i = 0; i < items.length; i += 2) {
            const article = String(items[i] || "").trim();
            const quantity = Number(items[i + 1]) || 1;

            const productId = productMap.get(article);
            if (productId) {
              const product = await db
                .collection("products")
                .findOne({ _id: productId });

              await db.collection("order_items").insertOne({
                order_id: orderResult.insertedId,
                product_id: productId,
                quantity: quantity,
                price_at_order: Number(product?.price) || 0,
                discount_at_order: Number(product?.discount) || 0,
              });
              itemCount++;
            } else {
              console.log(`      Товар не найден: ${article}`);
            }
          }
        }
      } catch (error) {
        console.log(`      Ошибка при импорте заказа: ${error.message}`);
      }
    }
    console.log(`   Добавлено: ${orderCount} заказов`);
    console.log(`   Добавлено: ${itemCount} позиций в заказах`);

    console.log("\nИТОГОВАЯ СТАТИСТИКА");
    console.log("=====================");
    console.log(
      `Пользователей: ${await db.collection("users").countDocuments()}`,
    );
    console.log(
      `Пунктов выдачи: ${await db.collection("pickup_points").countDocuments()}`,
    );
    console.log(`Товаров: ${await db.collection("products").countDocuments()}`);
    console.log(`Заказов: ${await db.collection("orders").countDocuments()}`);
    console.log(
      `Позиций в заказах: ${await db.collection("order_items").countDocuments()}`,
    );

    console.log("\nПРОВЕРКА ИЗОБРАЖЕНИЙ");
    console.log("======================");
    const productsWithImages = await db
      .collection("products")
      .find({ image_url: { $ne: "picture.png" } })
      .toArray();
    console.log(
      `Товаров с собственными изображениями: ${productsWithImages.length}`,
    );

    if (productsWithImages.length > 0) {
      console.log("Примеры изображений:");
      productsWithImages.slice(0, 3).forEach((p) => {
        console.log(`   - ${p.article}: ${p.image_url}`);
      });
    }

    // Восстанавливаем валидацию
    console.log("\nВосстановление валидации...");
    await db.command({
      collMod: "products",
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
      validationLevel: "strict",
      validationAction: "error",
    });
  } catch (error) {
    console.error("Ошибка при импорте:", error);
  } finally {
    await client.close();
  }
}

if (!fs.existsSync(IMPORT_PATH)) {
  fs.mkdirSync(IMPORT_PATH, { recursive: true });
  console.log(`Создана папка: ${IMPORT_PATH}`);
} else {
  importData();
}
