const pool = require("../config/config_db");

const TokenModel = {
  /**
   * Menyimpam refresh token ke database
   * Menggunakan query INSERT INTO untuk menambahkan data refresh token ke tabel refresh_tokens
   * @param {*} data - Objek yang berisi data refresh token (user_id, token, expires_at, jti, ip, user_agent)
   * @returns {Promise<Object>} - Objek yang berisi hasil dari query INSERT INTO
   */
  async create(data, connection = pool) {
    const { user_id, token, expires_at, jti, ip, user_agent } = data;

    const query = `INSERT INTO refresh_token (user_id, token, jti, expires_at, created_at, ip, user_agent) VALUES (?, ?, ?, ?, NOW(), ?, ?)`;
    const values = [user_id, token, jti, expires_at, ip, user_agent];
    const [result] = await connection.execute(query, values);

    return result;
  },

  /**
   * Mencari refresh token berdasarkan token yang diberikan
   * Menggunakan query SELECT untuk mengambil data refresh token dari tabel refresh_tokens
   * @param {*} token - Token yang akan dicari di database
   * @returns {Promise<Object>} - Objek yang berisi data refresh token yang ditemukan atau undefined jika tidak ditemukan
   */
  async findByToken(token) {
    const query = `SELECT token, expires_at, revoked_at FROM refresh_token WHERE token = ? `;
    const values = [token];

    const [rows] = await pool.query(query, values);

    return rows[0];
  },

  /**
   * Mencabut refresh token berdasarkan token yang diberikan
   * Menggunakan query UPDATE untuk mengubah kolom revoked_at dan replaced_by pada tabel refresh_tokens
   * @param {*} token - Token yang akan dicabut di database
   * @param {*} replaced_by - Token pengganti yang akan digunakan untuk menggantikan token yang dicabut (opsional)
   * @returns {Promise<number>} - Jumlah baris yang terpengaruh oleh query UPDATE
   */
  async revokeByToken(token, replaced_by = null) {
    const query = `UPDATE refresh_token SET revoked_at = NOW(), replaced_by = ? WHERE token = ? AND revoked_at IS NULL`;
    const values = [replaced_by, token];

    const [result] = await pool.query(query, values);

    return result.affectedRows;
  },

  /**
   * Merotasi refresh token ke yang baru serta mencabut token lama dan menyimpan token baru
   * Jika tidak ada tepat satu token yang berhasil diperbarui, transaksi dibatalkan dan fungsi mengembalikan false
   * @param {*} token - Refresh token lama yang akan dicabut
   * @param {*} replacement - Objek berisi data refresh token baru, Mengikuti fungsi create, objek ini memuat user_id, token, expires_at, jti, ip, dan user_agent
   * @returns {Promise<Boolean>} - Mengembalikan nilai true jika data berhasil diperbarui atau berniali false jika data gagal diperbarui
   */
  async rotate(token, replacement) {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [result] = await connection.query(
        `UPDATE refresh_token
         SET revoked_at = NOW(), replaced_by = ?
         WHERE token = ? AND revoked_at IS NULL`,
        [replacement.token, token],
      );

      if (result.affectedRows !== 1) {
        await connection.rollback();
        return false;
      }

      await this.create(replacement, connection);
      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  /**
   * Mencabut refresh token berdasarkan id user
   * @param {*} user_id - id user yang mencabut refresh token
   * @returns {Promise<number>} - Jumlah baris yang terpengaruh oleh query
   */
  async revokeByUser(user_id) {
    const query = `UPDATE refresh_token SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL`;
    const values = [user_id];

    const [result] = await pool.query(query, values);

    return result.affectedRows;
  },
};

module.exports = TokenModel;
