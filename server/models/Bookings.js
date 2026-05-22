const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new mongoose.Schema({
    eventId: {
        type: Schema.Types.ObjectId,
        ref: "Event",
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled"],
        default: "pending"
    },
    paymentStatus: {
        type: String,
        enum: ["paid", "unpaid"],
        default: "unpaid",
    },
    amount: {
        type: Number,
        required: true,
    }

}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);