const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/auth");
const {
  createBooking,
  confirmBooking,
  getMyBookings,
  cancelBooking,
  sendBookingOTP,
} = require("../controller/bookingController");

router.post("/", protect, createBooking);
router.post("/send-otp", protect, admin, sendBookingOTP);
router.get("/my", protect, getMyBookings);
router.put("/:id/confirm", protect, admin, confirmBooking);
router.delete("/:id", protect, cancelBooking);

module.exports = router;