const bcrypt = require("bcryptjs");

const hashPassword = async (password) => {
  const gensalt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, gensalt);
};

module.exports = { hashPassword };
