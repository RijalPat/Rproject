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

/**
 * Mengecek password mentah dengan password yang sudah di hash
 * @param {*} hassPass - Password yang sudah di hash
 * @param {*} password - Password mentah yang ingin di cek
 * @returns {Promise<Boolean>} - Data berisi nilai true
 */
const CheckPassword = async (password, hashPass) => {
  const isMatch = await bcrypt.compare(password, hashPass);

  return isMatch;
};

module.exports = {
  HashPassword,
  CheckPassword,
};
