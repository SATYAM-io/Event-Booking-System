const Event = require("../models/Event");

// get all events
exports.getAllEvents = async (req, res) => {
  try {
    const filters = {};
    if (req.query.category) {
      filters.category = req.query.category;
    }

    if (req.query.title) {
      filters.title = req.query.title;
    }

    if (req.query.location) {
      filters.location = req.query.location;
    }

    if (req.query.ticketPrice) {
      filters.ticketPrice = req.query.ticketPrice;
    }

    if (req.query.availableSeats) {
      filters.availableSeats = req.query.availableSeats;
    }

    if (req.query.date) {
      filters.date = req.query.date;
    }

    const events = await Event.find(filters);
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Error fetching events" });
  }
};

// get event by id
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: "Error fetching event" });
  }
};

// create event
exports.createEvent = async (req, res) => {
  const {
    title,
    description,
    date,
    time,
    location,
    category,
    totalSeats,
    availableSeats,
    ticketPrice,
    imageUrl,
  } = req.body;
  const createdBy = req.user.id;
  if (
    !title ||
    !description ||
    !date ||
    !time ||
    !location ||
    !category ||
    !totalSeats ||
    !availableSeats ||
    !ticketPrice ||
    !imageUrl ||
    !createdBy
  ) {
    return res
      .status(400)
      .json({ message: "Please provide all the required fields" });
  }
  try {
    const event = await Event.create({
      title,
      description,
      date,
      time,
      location,
      category,
      totalSeats,
      availableSeats,
      ticketPrice,
      imageUrl,
      createdBy,
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: "Error creating event" });
  }
};

// update event
exports.updateEvent = async (req, res) => {
  const {
    title,
    description,
    date,
    time,
    location,
    category,
    totalSeats,
    availableSeats,
    ticketPrice,
    imageUrl,
    createdBy,
  } = req.body;

  try {
    const event = await Event.findByIdAndUpdate(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    const updates = {
      title,
      description,
      date,
      time,
      location,
      category,
      totalSeats,
      availableSeats,
      ticketPrice,
      imageUrl,
      createdBy,
    };

    for (const [key, value] of updates.entries()) {
      if (value !== undefined) {
        event[key] = value;
      }
    }
    await event.save();
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: "Error updating event" });
  }
};

// delete event
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(200).json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting event" });
  }
};
