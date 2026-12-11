const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const RefreshToken = require("../models/refresh_tokens");
require("dotenv").config();

const ACCESS_SECRET = process.env.ACCESS_SECRET_KEY;
const REFRESH_SECRET = process.env.REFRESH_SECRET_KEY;

const Token = {
  /**
   * Membuat/mengenerate access token
   * @param {*} payload - Object yang berisi id user dan email user
   * @returns {Promise<String>} - Token yang berhail dibuat
   */
  signAccessToken(payload) {
    const Payload = { id: payload.id, email: payload.email };
    const ACCESS_TTL = "15m";

    const access_key = jwt.sign(Payload, ACCESS_SECRET, {
      expiresIn: ACCESS_TTL,
    });

    return access_key;
  },

  /**
   * Membuat/mengenerete refresh token
   * @param {*} payload - Object yang berisi id, email user
   * @param {*} jti - Object yang berisi id dari token refresh berupa randong string
   * @returns {Promise<String>} - Token yang berhasil dibuat
   */
  signRefreshToken(payload, jti) {
    const Payload = { id: payload.id, email: payload.email, jti: jti };
    const REFRESH_TTL = 60 * 60 * 24 * 7;

    const refresh_key = jwt.sign(Payload, REFRESH_SECRET, {
      expiresIn: REFRESH_TTL,
    });

    return refresh_key;
  },

  /**
   * Memverifikasi access token
   * @param {*} token - Access token
   * @returns {Promise<String>} - Isi data (payload) di dalam token
   */
  verifyAccessToken(token) {
    const decoded = jwt.verify(token, ACCESS_SECRET);

    return decoded;
  },

  /**
   * Menverifikasi refresh token
   * @param {*} token - Refresh token
   * @returns {Promise<String>} - Isi data (payload) di dalam token
   */
  verifyRefreshToken(token) {
    const decoded = jwt.verify(token, REFRESH_SECRET);

    return decoded;
  },

  /**
   * Membuat id untuk refresh token
   * @returns {Promise<String>} - Id yang berhasil dibuat berupa random string
   */
  CreateJti() {
    const jti = crypto.randomBytes(16).toString("hex");

    return jti;
  },

  /**
   * Meng-hash token yang akan di simpan
   * @param {*} token - Refresh token
   * @returns {Promise<String>} - Refresh token yang telah di hash
   */
  HashToken(token) {
    if (typeof token !== "string" || token.length === 0) {
      throw new TypeError("Refresh token must be a non-empty string");
    }

    const hash = crypto.createHash("sha256").update(token).digest("hex");
    return hash;
  },

  /**
   * Menyimpan refresh token secara aman di dalam cookie browser client
   * @param {*} res - Respon komunikasi dari server ke browser
   * @param {*} refresh_token - Refresh token
   * @returns {Promise<void>} - Mengirimkan respon ke user berupa cookie
   */
  setRefreshCookie(res, refresh_token) {
    const isProd = process.env.NODE_ENV === "production";
    const REFRESH_TTL = 60 * 60 * 24 * 7;

    res.cookie("refresh_token", refresh_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: "strict",
      path: "/auth/refresh",
      maxAge: REFRESH_TTL * 1000,
    });
  },
};

/**
 * Menyimpan refresh token ke database
 * @param {*} payload - Object yang berisi data id, email user
 * @param {*} refresh_token - Refresh token yang sudah dibuat
 * @param {*} jti - Id dari refresh token
 * @param {*} ip - Ip address user
 * @param {*} user_agent - Agent yang digunakan oleh user
 * @returns {Promise<Object>} - Objek yang berisi id, token, jti, expires at, ip dan user agent
 */
const saveRefreshToken = async ({
  payload,
  refresh_token,
  jti,
  ip,
  user_agent,
}) => {
  if (!payload?.id || !jti) {
    throw new TypeError("Refresh token payload and jti are required");
  }

  const hash = Token.HashToken(refresh_token);
  const REFRESH_TTL = 60 * 60 * 24 * 7;
  const expires_at = new Date(Date.now() + REFRESH_TTL * 1000);

  const save = await RefreshToken.create({
    user_id: payload.id,
    token: hash,
    jti,
    expires_at: expires_at,
    ip,
    user_agent,
  });

  return save;
};

/**
 * Merotasi/Mengupdate refresh token lama ke yang baru
 * @param {*} decoded - Isi data (payload) dari refresh token
 * @param {*} oldDoc - Objek yang berisi data refresh token yang ditemukan atau undefined jika tidak ditemukan
 * @param {*} req - Objek request dari Express, berisi token dari req.cookie
 * @param {*} res - Respon komunikasi dari server ke browser
 * @returns {Promise<String>} - Access token yang baru
 */
const rotateRefreshToken = async (decoded, oldDoc, req, res) => {
  if (!oldDoc?.token) {
    throw new TypeError("Stored refresh token is required for rotation");
  }

  const newJti = Token.CreateJti();
  const newAccess = Token.signAccessToken(decoded);
  const newRefresh = Token.signRefreshToken(decoded, newJti);
  const newRefreshHash = Token.HashToken(newRefresh);
  const REFRESH_TTL = 60 * 60 * 24 * 7;
  const expires_at = new Date(Date.now() + REFRESH_TTL * 1000);
  const rotated = await RefreshToken.rotate(oldDoc.token, {
    user_id: decoded.id,
    token: newRefreshHash,
    jti: newJti,
    expires_at,
    ip: req.ip,
    user_agent: req.get("user-agent") || "",
  });

  if (!rotated) {
    const error = new Error("Refresh token has already been used");
    error.statusCode = 401;
    throw error;
  }

  Token.setRefreshCookie(res, newRefresh);

  return { accessToken: newAccess };
};

module.exports = { Token, rotateRefreshToken, saveRefreshToken };
