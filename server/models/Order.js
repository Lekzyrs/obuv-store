const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    order_number: {
      type: Number,
      required: true,
      unique: true,
    },
    order_article: {
      type: String,
      required: true,
      trim: true,
    },
    order_date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    delivery_date: {
      type: Date,
    },
    pickup_point_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PickupPoint",
      required: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    pickup_code: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["Новый", "В обработке", "Завершен", "Отменен"],
      default: "Новый",
    },
    total_amount: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Виртуальные поля для связей
OrderSchema.virtual("pickup_point", {
  ref: "PickupPoint",
  localField: "pickup_point_id",
  foreignField: "_id",
  justOne: true,
});

OrderSchema.virtual("user", {
  ref: "User",
  localField: "user_id",
  foreignField: "_id",
  justOne: true,
});

OrderSchema.virtual("items", {
  ref: "OrderItem",
  localField: "_id",
  foreignField: "order_id",
});

OrderSchema.set("toObject", { virtuals: true });
OrderSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Order", OrderSchema);
