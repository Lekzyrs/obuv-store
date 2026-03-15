const Category = require("../models/Category");
const Supplier = require("../models/Supplier");
const Manufacturer = require("../models/Manufacturer");
const PickupPoint = require("../models/PickupPoint");
const Role = require("../models/Role");

class ReferenceController {
  async getCategories(req, res) {
    try {
      const categories = await Category.find().sort({ name: 1 });
      res.json(categories);
    } catch (error) {
      console.error("Ошибка получения категорий:", error);
      res.status(500).json({
        message: "Ошибка при получении списка категорий.",
      });
    }
  }

  async getSuppliers(req, res) {
    try {
      const suppliers = await Supplier.find().sort({ name: 1 });
      res.json(suppliers);
    } catch (error) {
      console.error("Ошибка получения поставщиков:", error);
      res.status(500).json({
        message: "Ошибка при получении списка поставщиков.",
      });
    }
  }

  async getManufacturers(req, res) {
    try {
      const manufacturers = await Manufacturer.find().sort({ name: 1 });
      res.json(manufacturers);
    } catch (error) {
      console.error("Ошибка получения производителей:", error);
      res.status(500).json({
        message: "Ошибка при получении списка производителей.",
      });
    }
  }

  async getPickupPoints(req, res) {
    try {
      const points = await PickupPoint.find({ is_active: true }).sort({
        address: 1,
      });
      res.json(points);
    } catch (error) {
      console.error("Ошибка получения пунктов выдачи:", error);
      res.status(500).json({
        message: "Ошибка при получении списка пунктов выдачи.",
      });
    }
  }

  async getRoles(req, res) {
    try {
      const roles = await Role.find().sort({ name: 1 });
      res.json(roles);
    } catch (error) {
      console.error("Ошибка получения ролей:", error);
      res.status(500).json({
        message: "Ошибка при получении списка ролей.",
      });
    }
  }
}

module.exports = new ReferenceController();
