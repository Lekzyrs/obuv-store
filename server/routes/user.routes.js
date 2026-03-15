const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const { verifyToken } = require("../middleware/auth.middleware");
const { isAdmin } = require("../middleware/role.middleware");

router.get("/", verifyToken, isAdmin, userController.getAll);
router.get("/:id", verifyToken, isAdmin, userController.getById);
router.put("/:id", verifyToken, isAdmin, userController.update);
router.delete("/:id", verifyToken, isAdmin, userController.delete);

module.exports = router;
