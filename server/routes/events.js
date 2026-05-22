const express = require("express");
const {
  getAllEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
} = require("../controller/eventController");
const { protect, admin } = require("../middleware/auth");
const router = express.Router();

// get all events
router.get("/", getAllEvents);
// get event by id
router.get("/:id", getEvent);
// create event
router.post("/", protect, admin, createEvent);
// update event
router.put("/:id", protect, admin, updateEvent);
// delete event
router.delete("/:id", protect, admin, deleteEvent);

module.exports = router;