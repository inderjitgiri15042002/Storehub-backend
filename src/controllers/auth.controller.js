const User = require("../models/user.model");
const { hashPassword } = require("../utils/password.utils");

async function handleRegister(req, res) {
  try {
    const { name, email, role, password } = req.body;

    if (!name || !email || !role || !password) {
      return res.status(400).json({
        success: false,
        message: "All field are required",
      });
    }

    const isUserExists = await User.findOne({ email });
    if (isUserExists) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hsPassword = await hashPassword(password);
    const newUser = await User.create({
      name,
      email,
      password: hsPassword,
      role,
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: newUser,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}
