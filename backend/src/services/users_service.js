const UsersModel = require("../models/users");
const { HashPassword } = require("../utils/password_util");

const UsersService = {
  /**
   * Service untuk membuat user baru dengan validasi input
   * Memeriksa apakah username, email, dan password telah diisi
   * Memastikan password memiliki panjang minimal 8 karakter
   * Menggunakan UsersModel untuk menyimpan data user ke database
   * @param {} userData
   * @returns {Promise<Object>} Objek yang berisi id, username, email, dan password dari user yang baru dibuat
   */
  async createUser(userData) {
    // parameter destructuring untuk mengambil nilai username, email, dan password dari userData
    const { username, email, password } = userData;

    // Validasi input: Memastikan username, email, dan password tidak kosong
    if (!username || !email || !password) {
      throw new Error("Username, email, and password are required");
    }

    // Validasi panjang password: Memastikan password memiliki panjang minimal 8 karakter
    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters long");
    }

    // Hash password sebelum disimpan ke database
    const Hashed = await HashPassword(password);

    // Menggunakan UsersModel untuk membuat user baru di database
    const newUser = await UsersModel.create({
      username,
      email,
      password: Hashed,
    });
    return newUser;
  },
};

module.exports = UsersService;
