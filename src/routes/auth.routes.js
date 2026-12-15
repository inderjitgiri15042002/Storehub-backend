const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth.middleware");
const { authorize } = require("../middleware/role.middleware");

const {
  handleRegister,
  handleLogin,
  logout,
} = require("../controllers/auth.controller");

router.post("/register", handleRegister);
router.post("/login", handleLogin);
router.post("/logout", logout);

router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

router.get("/admin-test", protect, authorize("admin"), (req, res) => {
  res.json({ success: true, message: "Welcome, admin" });
});

module.exports = router;
