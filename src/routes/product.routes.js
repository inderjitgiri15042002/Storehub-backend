const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  uploadProductImage,
  getProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");

const uploadImages = require("../middleware/upload.middleware");

router.get("/", getProducts);
router.get("/:id", getProduct);

router.post("/", protect, authorize("admin"), createProduct);
router.post(
  "/:id/images",
  protect,
  authorize("admin"),
  uploadImages,
  uploadProductImage,
);
router.put("/:id", protect, authorize("admin"), updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);

module.exports = router;
