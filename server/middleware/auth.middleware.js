const jwt = require("jsonwebtoken");
const config = require("../config/auth.config");
const User = require("../models/User");

const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Доступ запрещен. Токен не предоставлен.",
      });
    }

    const decoded = jwt.verify(token, config.secret);

    const user = await User.findById(decoded.id).populate("role");

    if (!user) {
      return res.status(401).json({
        message: "Пользователь не найден.",
      });
    }

    if (!user.is_active) {
      return res.status(401).json({
        message: "Учетная запись деактивирована.",
      });
    }

    req.user = {
      id: user._id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Срок действия токена истек.",
      });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        message: "Недействительный токен.",
      });
    }
    return res.status(500).json({
      message: "Ошибка при проверке токена.",
    });
  }
};

module.exports = { verifyToken };
