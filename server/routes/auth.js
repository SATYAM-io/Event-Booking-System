const express = require("express");
const router = express.Router();
const {
  registerUser,
  verifyOtp,
  loginUser,
  logoutUser,
} = require("../controller/authController");

// routes

router.post("/register", registerUser);
// router.post("/verify-otp", verifyOtp);
// router.post("/login", loginUser);
// router.post("/logout", logoutUser);

module.exports = router;
