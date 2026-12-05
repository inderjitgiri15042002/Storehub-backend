const bcrypt = require("bcryptjs");

const hashPassword = async (password) => {
  const gensalt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, gensalt);
};

const comparePassword = async (password, hashPassword) => {
  return bcrypt.compare(password, hashPassword);
};

module.exports = { hashPassword, comparePassword };
