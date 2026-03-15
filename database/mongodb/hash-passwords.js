const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");

const MONGO_URI = "mongodb://localhost:27017";
const DB_NAME = "obuv_store";

async function hashPasswords() {
  const client = new MongoClient(MONGO_URI);

  try {
    await client.connect();
    console.log("Подключено к MongoDB");

    const db = client.db(DB_NAME);

    const users = await db.collection("users").find().toArray();

    console.log(`Найдено пользователей: ${users.length}`);

    for (const user of users) {
      if (user.password && user.password.length < 50) {
        console.log(`Хэширование пароля для: ${user.email}`);

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(user.password, salt);

        await db
          .collection("users")
          .updateOne({ _id: user._id }, { $set: { password: hashedPassword } });

        console.log(`Пароль обновлен`);
      } else {
        console.log(` Пароль уже хэширован для: ${user.email}`);
      }
    }

    console.log("\nХэширование паролей завершено");
  } catch (error) {
    console.error("Ошибка:", error);
  } finally {
    await client.close();
  }
}

hashPasswords();
