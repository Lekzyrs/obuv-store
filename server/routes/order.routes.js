const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const orderController = require('../controllers/order.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const {
  isAdmin,
  isManager,
  isAdminOrManager,
} = require('../middleware/role.middleware');

const validateId = [
  param('id').isMongoId().withMessage('Некорректный ID заказа'),
];

const orderValidation = [
  body('order_date')
    .optional()
    .isISO8601()
    .withMessage('Некорректная дата заказа'),
  body('delivery_date')
    .optional()
    .isISO8601()
    .withMessage('Некорректная дата доставки'),
  body('pickup_point_id')
    .isMongoId()
    .withMessage('Некорректный ID пункта выдачи'),
  body('user_id')
    .optional()
    .isMongoId()
    .withMessage('Некорректный ID пользователя'),
  body('status')
    .optional()
    .isIn(['Новый', 'В обработке', 'Завершен', 'Отменен'])
    .withMessage('Некорректный статус'),
];

router.use(verifyToken);

router.get('/', isManager, orderController.getAll);
router.get('/:id', isManager, validateId, orderController.getById);
router.get('/:id/items', isManager, validateId, orderController.getItems);

router.post('/', verifyToken, orderValidation, orderController.create);
router.put(
  '/:id',
  verifyToken,
  validateId,
  orderValidation,
  orderController.update,
);
router.delete('/:id', verifyToken, validateId, orderController.delete);

module.exports = router;
