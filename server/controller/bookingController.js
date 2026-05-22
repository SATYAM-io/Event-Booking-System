const Booking = require("../models/Bookings");
const OTP = require("../models/OTP");
const Event = require("../models/Event");
const { sendBookingEmail, sendOTPEmail } = require("../utils/email");
const { generateOTP } = require("../utils/generateOTP");

// send booking otp
exports.sendBookingOTP = async (req, res) => {
  try {
    const otp = generateOTP();
    // const booking = await Booking.create({
    //     eventId: req.body.eventId,
    //     userId: req.user.id,
    //     status: "pending",
    //     paymentStatus: "unpaid",
    //     amount: req.body.amount,
    // });
    await OTP.create({
      email: req.user.email,
      otp,
      type: "event_booking",
    });
    await sendOTPEmail(req.user.email, otp, "event_booking");
    res.status(200).json({ message: "OTP sent successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error sending OTP" });
  }
};

// book event
exports.bookEvent = async (req, res) => {
  try {
    const { eventId, otp } = req.body;
    if (!eventId || !otp) {
      return res
        .status(400)
        .json({ message: "Please provide all the required fields" });
    }
    const otpRecord = await OTP.findOne({
      email: req.user.email,
      otp,
      type: "event_booking",
    });
    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (!event.availableSeats > 0) {
      return res.status(400).json({ message: "No seats available" });
    }

    const bookingExist = await Booking.findOne({
      eventId: eventId,
      userId: req.user.id,
    });
    if (bookingExist) { 
      return res
        .status(400)
        .json({ message: "You have already booked this event" });
    }

    const booking = await Booking.create({
      eventId: eventId,
      userId: req.user.id,
      status: "pending",
      paymentStatus: "unpaid",
      amount: event.price,
    });
    await OTP.deleteOne({ email: req.user.email, otp, type: "event_booking" });
    res.status(201).json({ message: "Event booked successfully", booking });
  } catch (error) {
    res.status(500).json({ message: "Error booking event" });
  }
};


// confirm booking

exports.confirmBooking = async (req, res) => {
    try {
        const { bookingId } = req.body;
        if (!bookingId) {
            return res
                .status(400)
                .json({ message: "Please provide all the required fields" });
        }
        const booking = await Booking.findById(bookingId);
        const event = await Event.findById(booking.eventId);
        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }
        if(!event){
            return res.status(404).json({ message: "Event not found" });
        }
        if(booking.paymentStatus === "paid"){
            booking.status = "confirmed";
            
        } else {
            return res.status(400).json({ message: "Booking is not paid" });
        }
        await booking.save();
         event.availableSeats -= 1;
        await event.save();
        await sendBookingEmail(req.user.email, req.user.name, event.title);
        res.status(200).json({ message: "Booking confirmed successfully", booking });
    } catch (error) {
        res.status(500).json({ message: "Error confirming booking" });
    }
};

// getmy booking

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id }).populate("eventId");
    if(!bookings){
      return res.status(404).json({ message: "Bookings not found" });
    }
    res.status(200).json({ bookings });
  } catch (error) {
    res.status(500).json({ message: "Error fetching bookings" });
  }
};

// cancel booking

exports.cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res
        .status(400)
        .json({ message: "Please provide all the required fields" });
    }
    const booking = await Booking.findById(bookingId);
    const event = await Event.findById(booking.eventId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if(!event){
        return res.status(404).json({ message: "Event not found" });
    }
    if(booking.status === "cancelled"){
        return res.status(400).json({ message: "Booking is already cancelled" });
    }
    booking.status = "cancelled";
    await booking.save();
    event.availableSeats += 1;
    await event.save();
    await sendBookingEmail(req.user.email, req.user.name, event.title);
    res.status(200).json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    res.status(500).json({ message: "Error cancelling booking" });
  }
};