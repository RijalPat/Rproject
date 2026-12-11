const { Token } = require("../utils/token");
require("dotenv").config();

/**
 * Memeriksa apakah user memiliki access token yang valid sebelum di teruskan ke handler berikutnya
 * @param {*} req - request
 * @param {*} res - response
 * @param {*} next - Meneruskan ke handler/function
 * @returns {Promise<void>} - Melanjutkan proses ke function berikutnya
 */
const Auth = async (req, res, next) => {
  const authorization = req.get("authorization");
  const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const token = bearerToken || req.cookies?.accessToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Tidak ada token",
    });
  }

  try {
    const decoded = Token.verifyAccessToken(token);
    req.user = { id: decoded.id, email: decoded.email };
    return next();
  } catch (error) {
    const msg =
      error.name === "TokenExpiredError"
        ? "Access token kadaluwarsa"
        : "Token tidak valid";
    return res.status(401).json({
      success: false,
      message: msg,
    });
  }
};

module.exports = { Auth };
