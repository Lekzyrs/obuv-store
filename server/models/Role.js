const mongoose = require("mongoose");

const RoleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ["Администратор", "Менеджер", "Авторизированный клиент", "Гость"],
    },
    permissions: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Role", RoleSchema);
