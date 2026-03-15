const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema(
  {
    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Количество должно быть целым числом",
      },
    },
    price_at_order: {
      type: Number,
      required: true,
      min: 0,
    },
    discount_at_order: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  },
);

// Составной уникальный индекс
OrderItemSchema.index({ order_id: 1, product_id: 1 }, { unique: true });

// Виртуальные поля
OrderItemSchema.virtual("product", {
  ref: "Product",
  localField: "product_id",
  foreignField: "_id",
  justOne: true,
});

OrderItemSchema.set("toObject", { virtuals: true });
OrderItemSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("OrderItem", OrderItemSchema);
