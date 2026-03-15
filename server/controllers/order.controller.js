const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");
const Product = require("../models/Product");
const { validationResult } = require("express-validator");

class OrderController {
  async getAll(req, res) {
    try {
      const {
        status,
        userId,
        startDate,
        endDate,
        page = 1,
        limit = 20,
      } = req.query;

      let query = {};

      if (status && status !== "all") {
        query.status = status;
      }

      if (userId && userId !== "all") {
        query.user_id = userId;
      }

      if (startDate || endDate) {
        query.order_date = {};
        if (startDate) query.order_date.$gte = new Date(startDate);
        if (endDate) query.order_date.$lte = new Date(endDate);
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      // ВАЖНО: добавляем populate для пользователя и пункта выдачи
      const orders = await Order.find(query)
        .populate("user", "full_name email phone") // Загружаем данные пользователя
        .populate("pickup_point") // Загружаем данные пункта выдачи
        .sort({ order_date: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Order.countDocuments(query);

      res.json({
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
        },
      });
    } catch (error) {
      console.error("Ошибка получения заказов:", error);
      res.status(500).json({
        message: "Ошибка при получении списка заказов.",
      });
    }
  }

  async getById(req, res) {
    try {
      // ВАЖНО: добавляем populate для пользователя и пункта выдачи
      const order = await Order.findById(req.params.id)
        .populate("user", "full_name email phone")
        .populate("pickup_point")
        .populate({
          path: "items",
          populate: {
            path: "product",
            populate: ["supplier", "manufacturer", "category"],
          },
        });

      if (!order) {
        return res.status(404).json({
          message: "Заказ не найден.",
        });
      }

      res.json(order);
    } catch (error) {
      console.error("Ошибка получения заказа:", error);
      res.status(500).json({
        message: "Ошибка при получении заказа.",
      });
    }
  }

  async create(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { items, ...orderData } = req.body;

      // Генерация номера заказа
      const lastOrder = await Order.findOne().sort({ order_number: -1 });
      const orderNumber = lastOrder ? lastOrder.order_number + 1 : 1;

      const order = new Order({
        ...orderData,
        order_number: orderNumber,
        created_at: new Date(),
        updated_at: new Date(),
      });

      await order.save();

      // Создание позиций заказа и расчет общей суммы
      let totalAmount = 0;

      if (items && items.length > 0) {
        for (const item of items) {
          let product;

          // Если передан product_id, ищем товар
          if (item.product_id) {
            product = await Product.findById(item.product_id);
          }

          const orderItem = new OrderItem({
            order_id: order._id,
            product_id: item.product_id,
            quantity: item.quantity,
            price_at_order: item.price || product?.price || 0,
            discount_at_order: item.discount || product?.discount || 0,
          });

          await orderItem.save();

          const priceWithDiscount =
            (item.price || product?.price || 0) *
            (1 - (item.discount || product?.discount || 0) / 100);
          totalAmount += priceWithDiscount * item.quantity;
        }
      }

      order.total_amount = totalAmount;
      await order.save();

      // Возвращаем заказ с populate
      const createdOrder = await Order.findById(order._id)
        .populate("user", "full_name email phone")
        .populate("pickup_point");

      res.status(201).json({
        message: "Заказ успешно создан.",
        order: createdOrder,
      });
    } catch (error) {
      console.error("Ошибка создания заказа:", error);
      res.status(500).json({
        message: "Ошибка при создании заказа.",
      });
    }
  }

  async update(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const order = await Order.findById(req.params.id);

      if (!order) {
        return res.status(404).json({
          message: "Заказ не найден.",
        });
      }

      const { items, ...orderData } = req.body;

      // Подготовка данных для обновления
      const updateData = {
        order_number: orderData.order_number || order.order_number,
        order_article: orderData.order_article || order.order_article,
        order_date: orderData.order_date
          ? new Date(orderData.order_date)
          : order.order_date,
        delivery_date: orderData.delivery_date
          ? new Date(orderData.delivery_date)
          : order.delivery_date,
        pickup_point_id: orderData.pickup_point_id || order.pickup_point_id,
        user_id: orderData.user_id || order.user_id,
        pickup_code: orderData.pickup_code || order.pickup_code,
        status: orderData.status || order.status,
        total_amount: orderData.total_amount || order.total_amount,
        updated_at: new Date(),
      };

      // Обновляем заказ
      await Order.updateOne({ _id: req.params.id }, { $set: updateData });

      // Обновляем позиции заказа если они есть
      if (items && items.length > 0) {
        // Удаляем старые позиции
        await OrderItem.deleteMany({ order_id: req.params.id });

        // Создаем новые
        let totalAmount = 0;
        for (const item of items) {
          const orderItem = new OrderItem({
            order_id: req.params.id,
            product_id: item.product_id,
            quantity: item.quantity,
            price_at_order: item.price || 0,
            discount_at_order: item.discount || 0,
          });
          await orderItem.save();

          const priceWithDiscount =
            item.price * (1 - (item.discount || 0) / 100);
          totalAmount += priceWithDiscount * item.quantity;
        }

        // Обновляем общую сумму
        await Order.updateOne(
          { _id: req.params.id },
          { $set: { total_amount: totalAmount } },
        );
      }

      // Возвращаем обновленный заказ с populate
      const updatedOrder = await Order.findById(req.params.id)
        .populate("user", "full_name email phone")
        .populate("pickup_point");

      res.json({
        message: "Заказ успешно обновлен.",
        order: updatedOrder,
      });
    } catch (error) {
      console.error("Ошибка обновления заказа:", error);
      res.status(500).json({
        message: "Ошибка при обновлении заказа.",
      });
    }
  }

  async delete(req, res) {
    try {
      const order = await Order.findById(req.params.id);

      if (!order) {
        return res.status(404).json({
          message: "Заказ не найден.",
        });
      }

      // Удаление связанных позиций
      await OrderItem.deleteMany({ order_id: order._id });

      await order.deleteOne();

      res.json({
        message: "Заказ успешно удален.",
      });
    } catch (error) {
      console.error("Ошибка удаления заказа:", error);
      res.status(500).json({
        message: "Ошибка при удалении заказа.",
      });
    }
  }

  async getItems(req, res) {
    try {
      const items = await OrderItem.find({ order_id: req.params.id }).populate(
        "product",
      );

      res.json(items);
    } catch (error) {
      console.error("Ошибка получения позиций заказа:", error);
      res.status(500).json({
        message: "Ошибка при получении позиций заказа.",
      });
    }
  }
}

module.exports = new OrderController();
