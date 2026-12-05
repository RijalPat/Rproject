const UsersService = require("../services/users_service");

const UsersController = {
  /**
   * Controller untuk membuat user baru
   * Mengambil data user dari request body (username, email, password)
   * Memanggil UsersService untuk membuat user baru di database
   * Mengirimkan response ke client dengan status 201 jika berhasil
   * Menangani error dan mengirimkan response dengan status 500 jika terjadi kesalahan
   * @param {*} req - Objek request dari Express, berisi data user di req.body
   * @param {*} res - Objek response dari Express, digunakan untuk mengirimkan hasil ke client
   * @returns {Promise<void>} Mengirimkan response ke client
   */
  async UserCreate(req, res) {
    // Menggunakan try-catch untuk menangani error saat membuat user baru
    try {
      //Destructuring req.body untuk mengambil nilai username, email, dan password dari request body
      const { username, email, password } = req.body;
      // Memanggil UsersService.createUser untuk membuat user baru di database
      const result = await UsersService.createUser({
        username,
        email,
        password,
      });

      // Mengirimkan response ke client dengan status 201 (Created) dan data user yang baru dibuat
      return res.status(201).json({
        success: true,
        message: "User Berhasil dibuat",
        data: result,
      });
    } catch (error) {
      console.error("Error creating user:", String(error));

      // Mengirimkan response ke client dengan status 500 (Internal Server Error) dan pesan error
      return res.status(500).json({
        success: false,
        message: "Terjadi kesalahan saat membuat user",
        error: String(error.message),
      });
    }
  },
};

module.exports = UsersController;
