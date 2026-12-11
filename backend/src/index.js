const express = require("express");
const pool = require("./config/config_db");
require("dotenv").config();
const cookieParser = require("cookie-parser");

const AuthRoute = require("./routes/users_route");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cookieParser());
app.use(express.json());

/**
 * Route untuk autentikasi dan manajemen user
 * Menggunakan AuthRoute yang berisi endpoint untuk membuat user baru
 * Semua request ke path "/auth" akan diteruskan ke AuthRoute
 *
 * @returns {void} - Menambahkan route ke aplikasi Express
 */
app.use("/auth", AuthRoute);

/**
 * Route untuk menguji koneksi ke database MySQL
 * Menggunakan query sederhana "SELECT 1+1" untuk memastikan koneksi berhasil
 *
 * @returns {Promise<void>} Mengirimkan hasil query atau error ke client
 */
app.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1+1");
    res.send(`The solution is: ${rows[0]["1+1"]}`);
  } catch (error) {
    console.error("Error executing query:", error);
    res.send(error);
  }
});

/**
 * Memulai server Express pada port yang ditentukan
 * Menampilkan pesan di console ketika server berhasil dijalankan
 *
 * @param {number} PORT - Port yang digunakan untuk menjalankan server
 * @returns {void}
 */
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
