const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const authController = require("../controllers/auth.controller");
const { verifyToken } = require("../middleware/auth.middleware");

const registerValidation = [
  body("full_name").notEmpty().withMessage("ФИО обязательно"),
  body("email").isEmail().withMessage("Введите корректный email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Пароль должен содержать минимум 6 символов"),
  body("phone")
    .optional()
    .isMobilePhone("ru-RU")
    .withMessage("Введите корректный номер телефона"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Введите корректный email"),
  body("password").notEmpty().withMessage("Введите пароль"),
];

router.post("/register", registerValidation, authController.register);
router.post("/login", loginValidation, authController.login);
router.get("/me", verifyToken, authController.getCurrentUser);
router.post("/logout", verifyToken, authController.logout);

module.exports = router;
