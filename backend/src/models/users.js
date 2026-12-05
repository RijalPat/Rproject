const pool = require("../config/config_db");

const UsersModel = {
  /**
   * Membuat user baru di database
   * Menggunakan query INSERT INTO untuk menambahkan data user ke tabel users
   * @param {*} userData - Objek yang berisi data user (username, email, password)
   * @returns {Promise<Object>} Objek yang berisi id, username, email, dan password dari user yang baru dibuat
   */
  async create(userData) {
    // Destructuring parameter untuk mengambil nilai username, email, dan password dari userData
    const { username, email, password } = userData;

    // Query SQL untuk menyisipkan data user baru ke tabel users
    const query = `INSERT INTO users (username, email, password, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())`;
    const values = [username, email, password];

    // Menjalankan query menggunakan pool.query dan mendapatkan hasilnya
    const [result] = await pool.query(query, values);
    return { id: result.insertId, username, email, password };
  },
};

module.exports = UsersModel;
