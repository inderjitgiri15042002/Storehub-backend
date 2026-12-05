const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth.middleware");

const {
  handleRegister,
  handleLogin,
} = require("../controllers/auth.controller");

router.post("/register", handleRegister);
router.post("/login", handleLogin);

router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

module.exports = router;
