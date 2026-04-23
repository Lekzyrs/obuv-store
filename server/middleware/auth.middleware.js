const jwt = require("jsonwebtoken");
const config = require("../config/auth.config");
const User = require("../models/User");

const JWT_ERROR_MESSAGES = {
  TokenExpiredError: "Срок действия токена истек.",
  JsonWebTokenError: "Недействительный токен.",
};

const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ message: "Доступ запрещен. Токен не предоставлен." });
    }

    const decoded = jwt.verify(token, config.secret);
    const user = await User.findById(decoded.id).populate("role");

    if (!user) {
      return res.status(401).json({ message: "Пользователь не найден." });
    }

    if (!user.is_active) {
      return res
        .status(401)
        .json({ message: "Учетная запись деактивирована." });
    }

    req.user = { id: user._id, email: user.email, role: user.role };
    next();
  } catch (error) {
    const message =
      JWT_ERROR_MESSAGES[error.name] || "Ошибка при проверке токена.";
    const status = JWT_ERROR_MESSAGES[error.name] ? 401 : 500;
    return res.status(status).json({ message });
  }
};

module.exports = { verifyToken };
