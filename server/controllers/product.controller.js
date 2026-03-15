const Product = require('../models/Product');
const { validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

class ProductController {
  async getAll(req, res) {
    try {
      const {
        search,
        sortBy,
        sortOrder,
        supplier_id,
        category_id,
        inStock,
        page = 1,
        limit = 20,
      } = req.query;

      let query = {};

      // Поиск по тексту
      if (search) {
        query.$text = { $search: search };
      }

      // Фильтр по поставщику
      if (supplier_id && supplier_id !== 'all') {
        query.supplier_id = supplier_id;
      }

      // Фильтр по категории
      if (category_id && category_id !== 'all') {
        query.category_id = category_id;
      }

      // Фильтр по наличию
      if (inStock === 'true') {
        query.stock_quantity = { $gt: 0 };
      } else if (inStock === 'false') {
        query.stock_quantity = 0;
      }

      // Сортировка
      let sort = {};
      if (sortBy) {
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
      } else {
        sort = { createdAt: -1 };
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const products = await Product.find(query)
        .populate('supplier')
        .populate('manufacturer')
        .populate('category')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Product.countDocuments(query);

      res.json({
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
        },
      });
    } catch (error) {
      console.error('Ошибка получения товаров:', error);
      res.status(500).json({
        message: 'Ошибка при получении списка товаров.',
      });
    }
  }

  async getById(req, res) {
    try {
      const product = await Product.findById(req.params.id)
        .populate('supplier')
        .populate('manufacturer')
        .populate('category');

      if (!product) {
        return res.status(404).json({
          message: 'Товар не найден.',
        });
      }

      res.json(product);
    } catch (error) {
      console.error('Ошибка получения товара:', error);
      res.status(500).json({
        message: 'Ошибка при получении товара.',
      });
    }
  }

  async create(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const productData = req.body;

      // Проверка уникальности артикула
      const existingProduct = await Product.findOne({
        article: productData.article,
      });
      if (existingProduct) {
        return res.status(400).json({
          message: 'Товар с таким артикулом уже существует.',
        });
      }

      // Преобразование типов данных
      const newProduct = new Product({
        article: productData.article,
        name: productData.name,
        unit: productData.unit || 'шт.',
        price: parseFloat(productData.price),
        supplier_id: productData.supplier_id,
        manufacturer_id: productData.manufacturer_id,
        category_id: productData.category_id,
        discount: parseInt(productData.discount) || 0,
        stock_quantity: parseInt(productData.stock_quantity) || 0,
        description: productData.description || '',
        image_url: productData.image_url || 'picture.png',
        created_at: new Date(),
        updated_at: new Date(),
      });

      await newProduct.save();

      // Загружаем созданный товар с популяцией
      const createdProduct = await Product.findById(newProduct._id)
        .populate('supplier')
        .populate('manufacturer')
        .populate('category');

      res.status(201).json({
        message: 'Товар успешно создан.',
        product: createdProduct,
      });
    } catch (error) {
      console.error('Ошибка создания товара:', error);
      res.status(500).json({
        message: 'Ошибка при создании товара.',
      });
    }
  }

  async update(req, res) {
    try {
      console.log('Получены данные для обновления:', req.body);

      const product = await Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ message: 'Товар не найден.' });
      }

      console.log('Текущий товар в БД:', product);

      // Подготавливаем данные с правильными типами
      const updateData = {
        name: req.body.name,
        unit: req.body.unit || 'шт.',
        price: parseFloat(req.body.price),
        supplier_id: req.body.supplier_id,
        manufacturer_id: req.body.manufacturer_id,
        category_id: req.body.category_id,
        discount: parseInt(req.body.discount) || 0,
        stock_quantity: parseInt(req.body.stock_quantity) || 0,
        description: req.body.description || '',
        image_url: req.body.image_url || 'picture.png',
        updated_at: new Date(),
      };

      // Не обновляем артикул при редактировании
      if (req.body.article && req.body.article !== product.article) {
        // Проверяем уникальность только если артикул действительно меняется
        const existingProduct = await Product.findOne({
          article: req.body.article,
          _id: { $ne: product._id },
        });

        if (existingProduct) {
          return res.status(400).json({
            message: 'Товар с таким артикулом уже существует.',
          });
        }
        updateData.article = req.body.article;
      }

      console.log('Подготовленные данные для обновления:', updateData);

      // Используем findByIdAndUpdate для обхода валидации
      const updatedProduct = await Product.findByIdAndUpdate(
        req.params.id,
        { $set: updateData },
        {
          new: true, // Возвращает обновленный документ
          runValidators: false, // Временно отключаем валидацию
          populate: ['supplier', 'manufacturer', 'category'],
        },
      );

      console.log('Товар успешно обновлен:', updatedProduct);

      res.json({
        message: 'Товар успешно обновлен.',
        product: updatedProduct,
      });
    } catch (error) {
      console.error('Ошибка обновления товара:', error);
      console.error('Детали ошибки:', error.errInfo);
      res.status(500).json({
        message: 'Ошибка при обновлении товара.',
        error: error.message,
        details: error.errInfo,
      });
    }
  }

  async delete(req, res) {
    try {
      const product = await Product.findById(req.params.id);

      if (!product) {
        return res.status(404).json({
          message: 'Товар не найден.',
        });
      }

      // Проверка наличия товара в заказах
      const OrderItem = require('../models/OrderItem');
      const orderItem = await OrderItem.findOne({ product_id: product._id });

      if (orderItem) {
        return res.status(400).json({
          message: 'Невозможно удалить товар, который присутствует в заказах.',
        });
      }

      // Удаление изображения
      if (product.image_url && product.image_url !== 'picture.png') {
        const imagePath = path.join(
          __dirname,
          '../uploads/products',
          product.image_url,
        );
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }

      await product.deleteOne();

      res.json({
        message: 'Товар успешно удален.',
      });
    } catch (error) {
      console.error('Ошибка удаления товара:', error);
      res.status(500).json({
        message: 'Ошибка при удалении товара.',
      });
    }
  }

  async uploadImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'Не выбрано изображение для загрузки.',
        });
      }

      const product = await Product.findById(req.params.id);

      if (!product) {
        return res.status(404).json({
          message: 'Товар не найден.',
        });
      }

      // Удаление старого изображения
      if (product.image_url && product.image_url !== 'picture.png') {
        const oldImagePath = path.join(
          __dirname,
          '../uploads/products',
          product.image_url,
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      const filename = `${product.article}_${Date.now()}.jpg`;
      const outputPath = path.join(__dirname, '../uploads/products', filename);

      // Изменение размера до 300x200
      await sharp(req.file.path)
        .resize(300, 200, {
          fit: 'cover',
          position: 'center',
        })
        .jpeg({ quality: 90 })
        .toFile(outputPath);

      // Удаление временного файла
      fs.unlinkSync(req.file.path);

      product.image_url = filename;
      product.updated_at = new Date();
      await product.save();

      res.json({
        message: 'Изображение успешно загружено.',
        image_url: filename,
      });
    } catch (error) {
      console.error('Ошибка загрузки изображения:', error);
      res.status(500).json({
        message: 'Ошибка при загрузке изображения.',
      });
    }
  }
}

module.exports = new ProductController();
