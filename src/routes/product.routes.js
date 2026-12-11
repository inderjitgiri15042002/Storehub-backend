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

const multer = require("multer");
const upload = multer({ dest: "../uploads/" });

router.get("/", getProducts);
router.get("/:id", getProduct);

router.post("/", protect, authorize("admin"), createProduct);
router.post(
  "/:id/images",
  upload.array("photos", 12),
  protect,
  authorize("admin"),
  uploadProductImage,
);
router.put("/:id", protect, authorize("admin"), updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);

module.exports = router;
