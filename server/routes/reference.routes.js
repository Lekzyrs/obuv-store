const express = require("express");
const router = express.Router();
const referenceController = require("../controllers/reference.controller");

router.get("/categories", referenceController.getCategories);
router.get("/suppliers", referenceController.getSuppliers);
router.get("/manufacturers", referenceController.getManufacturers);
router.get("/pickup-points", referenceController.getPickupPoints);
router.get("/roles", referenceController.getRoles);

module.exports = router;
