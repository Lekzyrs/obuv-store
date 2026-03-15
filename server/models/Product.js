const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    article: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    unit: {
      type: String,
      required: true,
      default: 'шт.',
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    supplier_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true,
    },
    manufacturer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manufacturer',
      required: true,
    },
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    stock_quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    description: {
      type: String,
      trim: true,
    },
    image_url: {
      type: String,
      default: 'picture.png',
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// Виртуальное поле для цены со скидкой
ProductSchema.virtual('discounted_price').get(function () {
  return this.price * (1 - this.discount / 100);
});

// Виртуальное поле для наличия на складе
ProductSchema.virtual('in_stock').get(function () {
  return this.stock_quantity > 0;
});

// Виртуальные поля для связей
ProductSchema.virtual('supplier', {
  ref: 'Supplier',
  localField: 'supplier_id',
  foreignField: '_id',
  justOne: true,
});

ProductSchema.virtual('manufacturer', {
  ref: 'Manufacturer',
  localField: 'manufacturer_id',
  foreignField: '_id',
  justOne: true,
});

ProductSchema.virtual('category', {
  ref: 'Category',
  localField: 'category_id',
  foreignField: '_id',
  justOne: true,
});

// Текстовый индекс для поиска
ProductSchema.index({
  name: 'text',
  description: 'text',
  article: 'text',
});

ProductSchema.set('toObject', { virtuals: true });
ProductSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', ProductSchema);
