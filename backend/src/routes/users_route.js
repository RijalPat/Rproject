const express = require("express");
const route = express.Router();
const UsersController = require("../controllers/users_controller");

// Route untuk membuat user baru
route.post("/create", UsersController.UserCreate);

module.exports = route;
