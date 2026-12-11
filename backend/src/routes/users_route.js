const express = require("express");
const route = express.Router();
const AuthController = require("../controllers/auth_controller");
const { Auth } = require("../middleware/auth");

// Route untuk membuat user baru
route.post("/create", AuthController.UserCreate);
route.post("/refresh", AuthController.NewRefreshToken);
route.post("/login", AuthController.UserLogin);
route.get("/me", Auth, (req, res) => {
  return res.send("Ini Halaman Dashboard");
});

module.exports = route;
