const AuthService = require("../services/auth_service");
const {
  Token,
  rotateRefreshToken,
  saveRefreshToken,
} = require("../utils/token");
const RefreshModel = require("../models/refresh_tokens");
require("dotenv").config();

const UsersController = {
  /**
   * Controller untuk membuat user baru
   * Mengambil data user dari request body (username, email, password)
   * @param {*} req - Objek request dari Express, berisi data user di req.body
   * @param {*} res - Objek response dari Express, digunakan untuk mengirimkan hasil ke client
   * @returns {Promise<void>} Mengirimkan response ke client
   */
  async UserCreate(req, res) {
    try {
      const { username, email, password } = req.body;
      const result = await AuthService.createUser({
        username,
        email,
        password,
      });

      const access = await Token.signAccessToken(result);
      const jti = await Token.CreateJti();
      const refresh = await Token.signRefreshToken(result, jti);

      await saveRefreshToken({
        payload: result,
        refresh_token: refresh,
        jti,
        ip: req.ip,
        user_agent: req.headers["user-agent"] || "",
      });

      Token.setRefreshCookie(res, refresh);

      return res.status(201).json({
        success: true,
        message: "User Berhasil dibuat",
        data: access,
      });
    } catch (error) {
      console.error("Error creating user:", String(error));

      return res.status(500).json({
        success: false,
        message: "Terjadi kesalahan saat membuat user",
        error: String(error.message),
      });
    }
  },

  /**
   * Controller untuk Login user serta menerbitkan accer token
   * @param {*} req - Request
   * @param {*} res - Response
   * @returns {Promise<void>} - Mengirimkan respon ke client berupa masuk halaman berikutny
   */
  async UserLogin(req, res) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.LoginUser({ email, password });

      const access = await Token.signAccessToken(result);
      const jti = await Token.CreateJti();
      const refresh = await Token.signRefreshToken(result, jti);

      await saveRefreshToken({
        payload: result,
        refresh_token: refresh,
        jti,
        ip: req.ip,
        user_agent: req.headers["user-agent"] || "",
      });

      Token.setRefreshCookie(res, refresh);

      return res.status(200).json({
        success: true,
        message: "User berhasil login",
        data: access,
      });
    } catch (error) {
      console.error("Error login user: ", String(error));

      return res.status(500).json({
        success: false,
        message: "Terjadi kesalahan saat login",
        error: String(error.message),
      });
    }
  },

  /**
   * Controller untuk membuat refresh token baru
   * Mengambil token dari cookie
   * @param {*} req - Objek request dari Express, berisi token dari req.cookie
   * @param {*} res - Objek response dari Express, digunakan untuk mengirimkan hasil ke client
   * @returns {Promise<void>} - Mengirimkan response ke client
   */
  async NewRefreshToken(req, res) {
    const token = req.cookies?.refresh_token;

    try {
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Refresh token tidak di temukan",
        });
      }

      let decoded;
      try {
        decoded = Token.verifyRefreshToken(token);
      } catch (error) {
        return res.status(401).json({
          success: false,
          message: "Refresh token tidak valid atau telah kadaluwarsa",
        });
      }

      const hashToken = Token.HashToken(token);
      const oldDoc = await RefreshModel.findByToken(hashToken);

      if (!oldDoc) {
        return res.status(401).json({
          success: false,
          message: "Refresh token tidak dikenali",
        });
      }
      if (oldDoc.revoked_at) {
        return res.status(401).json({
          success: false,
          message: "Refresh token telah dicabut",
        });
      }
      if (oldDoc.expires_at < new Date()) {
        return res.status(401).json({
          success: false,
          message: "Refresh token telah kadaluwarsa",
        });
      }

      const result = await rotateRefreshToken(decoded, oldDoc, req, res);
      return res.status(200).json({
        success: true,
        message: "Berhasil membuat access token baru",
        access_token: result.accessToken,
      });
    } catch (error) {
      console.error("Error refreshing token:", error);
      return res.status(error.statusCode || 500).json({
        success: false,
        message:
          error.statusCode === 401
            ? error.message
            : "Server error while refreshing token",
      });
    }
  },
};

module.exports = UsersController;
