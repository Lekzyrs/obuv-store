class UserController {
  async getAll(req, res) {
    try {
      const User = require("../models/User");
      const users = await User.find().select("-password").populate("role");
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения пользователей" });
    }
  }

  async getById(req, res) {
    try {
      const User = require("../models/User");
      const user = await User.findById(req.params.id)
        .select("-password")
        .populate("role");
      if (!user) {
        return res.status(404).json({ message: "Пользователь не найден" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения пользователя" });
    }
  }

  async update(req, res) {
    try {
      const User = require("../models/User");
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { ...req.body, updated_at: new Date() },
        { new: true },
      ).select("-password");
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Ошибка обновления пользователя" });
    }
  }

  async delete(req, res) {
    try {
      const User = require("../models/User");
      await User.findByIdAndDelete(req.params.id);
      res.json({ message: "Пользователь удален" });
    } catch (error) {
      res.status(500).json({ message: "Ошибка удаления пользователя" });
    }
  }
}

module.exports = new UserController();
