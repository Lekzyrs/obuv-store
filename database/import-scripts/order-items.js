const { MongoClient, ObjectId } = require("mongodb");
const XLSX = require("xlsx");
const path = require("path");
const fs = require("fs");

const MONGO_URI = "mongodb://localhost:27017";
const DB_NAME = "obuv_store";
const IMPORT_PATH = path.join(__dirname, "../../resources/import/");

async function fixOrderItems() {
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    console.log("Подключено к MongoDB");

    const db = client.db(DB_NAME);

    console.log("\nВременное отключение валидации для order_items...");
    await db.command({
      collMod: "order_items",
      validator: {},
    });

    console.log("Очистка коллекции order_items...");
    await db.collection("order_items").deleteMany({});

    const products = await db.collection("products").find().toArray();
    const productMap = new Map();
    products.forEach((p) => {
      productMap.set(p.article, p._id);
    });
    console.log(`Найдено товаров: ${products.length}`);

    const orders = await db.collection("orders").find().toArray();
    console.log(`Найдено заказов: ${orders.length}`);

    console.log("\nЧтение файла заказов...");
    const workbook = XLSX.readFile(path.join(IMPORT_PATH, "Заказ_import.xlsx"));
    const sheetName = workbook.SheetNames[0];
    const ordersData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    let itemCount = 0;
    let ordersProcessed = 0;

    for (const row of ordersData) {
      const orderNumber = row["Номер заказа"];
      const orderArticle = row["Артикул заказа"];

      const order = orders.find((o) => o.order_number === orderNumber);

      if (!order) {
        console.log(`Заказ №${orderNumber} не найден в БД`);
        continue;
      }

      console.log(`\nОбработка заказа №${orderNumber}: ${orderArticle}`);

      if (orderArticle) {
        const items = orderArticle.split(", ");
        console.log(`   Позиций в заказе: ${items.length / 2}`);

        for (let i = 0; i < items.length; i += 2) {
          const article = String(items[i] || "").trim();
          const quantity = Number(items[i + 1]) || 1;

          const productId = productMap.get(article);

          if (productId) {
            const product = await db
              .collection("products")
              .findOne({ _id: productId });

            await db.collection("order_items").insertOne({
              order_id: order._id,
              product_id: productId,
              quantity: quantity,
              price_at_order: Number(product?.price) || 0,
              discount_at_order: Number(product?.discount) || 0,
            });
            itemCount++;
            console.log(`      + ${article} x${quantity}`);
          } else {
            console.log(`      Товар не найден: ${article}`);
          }
        }
      }
      ordersProcessed++;
    }

    console.log("\nВосстановление валидации для order_items...");
    await db.command({
      collMod: "order_items",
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

    console.log("\nИТОГОВАЯ СТАТИСТИКА");
    console.log("=====================");
    console.log(`Обработано заказов: ${ordersProcessed}`);
    console.log(`Добавлено позиций: ${itemCount}`);
    console.log(
      `Всего позиций в БД: ${await db.collection("order_items").countDocuments()}`,
    );

    console.log("\nПРОВЕРКА СВЯЗЕЙ");
    console.log("================");
    const sampleItems = await db
      .collection("order_items")
      .aggregate([
        { $limit: 3 },
        {
          $lookup: {
            from: "orders",
            localField: "order_id",
            foreignField: "_id",
            as: "order",
          },
        },
        {
          $lookup: {
            from: "products",
            localField: "product_id",
            foreignField: "_id",
            as: "product",
          },
        },
        {
          $project: {
            "order.order_number": 1,
            "product.article": 1,
            "product.name": 1,
            quantity: 1,
          },
        },
      ])
      .toArray();

    console.log("Примеры добавленных позиций:");
    sampleItems.forEach((item, index) => {
      console.log(
        `   ${index + 1}. Заказ №${item.order[0]?.order_number}: ${item.product[0]?.name} (${item.product[0]?.article}) x${item.quantity}`,
      );
    });
  } catch (error) {
    console.error("Ошибка:", error);
  } finally {
    await client.close();
  }
}

fixOrderItems();
