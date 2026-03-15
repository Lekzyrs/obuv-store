const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const productController = require('../controllers/product.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const {
  isAdmin,
  isManager,
  isAdminOrManager,
} = require('../middleware/role.middleware');
const upload = require('../middleware/upload.middleware');

const validateId = [
  param('id').isMongoId().withMessage('Некорректный ID товара'),
];

const productValidation = [
  body('article').notEmpty().withMessage('Артикул обязателен'),
  body('name').notEmpty().withMessage('Наименование обязательно'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Цена должна быть положительным числом'),
  body('supplier_id').isMongoId().withMessage('Некорректный ID поставщика'),
  body('manufacturer_id')
    .isMongoId()
    .withMessage('Некорректный ID производителя'),
  body('category_id').isMongoId().withMessage('Некорректный ID категории'),
  body('stock_quantity')
    .isInt({ min: 0 })
    .withMessage('Количество должно быть целым неотрицательным числом'),
  body('discount')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Скидка должна быть от 0 до 100%'),
];

router.get('/', productController.getAll);
router.get('/:id', validateId, productController.getById);

// Маршруты с проверкой токена
router.use(verifyToken);

router.post('/', isAdminOrManager, productValidation, productController.create);
router.put(
  '/:id',
  isAdminOrManager,
  validateId,
  productValidation,
  productController.update,
);
router.delete('/:id', isAdminOrManager, validateId, productController.delete);
router.post(
  '/:id/image',
  isAdmin,
  validateId,
  upload.single('image'),
  productController.uploadImage,
);

module.exports = router;
