const bcrypt = require("bcrypt");

/**
 * Meng-hash password menggunakan bcrypt dengan jumlah salt rounds tertentu
 * @param {*} password - Password yang akan di-hash
 * @returns {Promise<string>} - Password yang telah di-hash
 */
const HashPassword = async (password) => {
  const saltRounds = 10;
  const hashPassword = await bcrypt.hash(password, saltRounds);

  return hashPassword;
};

module.exports = {
  HashPassword,
};
