const express = require("express");
const router = express.Router();
const {
  createProduct,
  getProducts,
  getProduct,
} = require("../controllers/product.controller");
const { authorize } = require("../middleware/role.middleware");

router.get("/", getProducts);
router.get("/:id", getProduct);

router.post("/", authorize("admin"), createProduct);

module.exports = router;
