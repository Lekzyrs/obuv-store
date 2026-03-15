const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Role = require("../models/Role");
const config = require("../config/auth.config");
const { validationResult } = require("express-validator");

class AuthController {
  async register(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { full_name, email, password, phone } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          message: "Пользователь с таким email уже существует.",
        });
      }

      const clientRole = await Role.findOne({
        name: "Авторизированный клиент",
      });
      if (!clientRole) {
        return res.status(500).json({
          message: "Ошибка конфигурации ролей.",
        });
      }

      const user = new User({
        full_name,
        email,
        password,
        role_id: clientRole._id,
        phone,
        registration_date: new Date(),
      });

      await user.save();

      // Генерация токена с секретом из .env
      const token = jwt.sign(
        { id: user._id, email: user.email },
        config.secret,
        { expiresIn: config.expiresIn },
      );

      res.status(201).json({
        message: "Регистрация успешна.",
        token,
        user: {
          id: user._id,
          full_name: user.full_name,
          email: user.email,
          role: clientRole.name,
        },
      });
    } catch (error) {
      console.error("Ошибка регистрации:", error);
      res.status(500).json({
        message: "Ошибка при регистрации пользователя.",
      });
    }
  }

  async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      const user = await User.findOne({ email }).populate("role");
      if (!user) {
        return res.status(401).json({
          message: "Неверный email или пароль.",
        });
      }

      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        return res.status(401).json({
          message: "Неверный email или пароль.",
        });
      }

      if (!user.is_active) {
        return res.status(401).json({
          message: "Учетная запись деактивирована.",
        });
      }

      // Генерация токена с секретом из .env
      const token = jwt.sign(
        { id: user._id, email: user.email },
        config.secret,
        { expiresIn: config.expiresIn },
      );

      res.json({
        message: "Вход выполнен успешно.",
        token,
        user: {
          id: user._id,
          full_name: user.full_name,
          email: user.email,
          role: user.role?.name || "Гость",
        },
      });
    } catch (error) {
      console.error("Ошибка входа:", error);
      res.status(500).json({
        message: "Ошибка при входе в систему.",
      });
    }
  }

  async getCurrentUser(req, res) {
    try {
      const user = await User.findById(req.user.id)
        .populate("role")
        .select("-password");

      if (!user) {
        return res.status(404).json({
          message: "Пользователь не найден.",
        });
      }

      res.json({
        id: user._id,
        full_name: user.full_name,
        email: user.email,
        role: user.role?.name,
        phone: user.phone,
        registration_date: user.registration_date,
      });
    } catch (error) {
      console.error("Ошибка получения пользователя:", error);
      res.status(500).json({
        message: "Ошибка при получении данных пользователя.",
      });
    }
  }

  async logout(req, res) {
    res.json({
      message: "Выход выполнен успешно.",
    });
  }
}

module.exports = new AuthController();
