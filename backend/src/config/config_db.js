require("dotenv").config();
const mysql = require("mysql2/promise");

/**
 * Membuat koneksi ke database MySQL menggunakan mysql2/promise
 * Konfigurasi koneksi diambil dari variabel lingkungan (.env)
 *
 * @param {string} process.env.HOSTNAME - Hostname database
 * @param {string} process.env.DATABASE_USERNAME - Username database
 * @param {string} process.env.PASSWORD_DATABASE - Password database
 * @param {string} process.env.DATABASE_NAME - Nama database
 * @returns {Promise<mysql.Pool>} Pool koneksi MySQL
 */
const pool = mysql.createPool({
  host: process.env.HOSTNAME,
  user: process.env.DATABASE_USERNAME,
  password: process.env.PASSWORD_DATABASE,
  database: process.env.DATABASE_NAME,
  allowPublicKeyRetrieval: true,
});

module.exports = pool;
