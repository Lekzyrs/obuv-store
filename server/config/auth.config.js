require("dotenv").config();

if (!process.env.JWT_SECRET) {
  console.error("ОШИБКА: JWT_SECRET не установлен в переменных окружения");
  console.error("Создайте файл .env и добавьте JWT_SECRET=ваш_секретный_ключ");
  process.exit(1);
}

module.exports = {
  secret: process.env.JWT_SECRET,
  expiresIn: process.env.JWT_EXPIRES_IN || "24h",
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
};
