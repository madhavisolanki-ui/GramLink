const express = require("express");
const mongoose = require("mongoose");

const Booking = require("../models/Booking");
const Resource = require("../models/Resource");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const {
      resourceId,
      bookingDate,
      duration,
      durationUnit,
      message
    } = req.body || {};

    if (!resourceId || !bookingDate || !duration) {
      return res.status(400).json({
        success: false,
        message: "Resource ID, booking date, and duration are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(resourceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource ID"
      });
    }

    const parsedDate = new Date(bookingDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date"
      });
    }

    if (Number(duration) < 1) {
      return res.status(400).json({
        success: false,
        message: "Duration must be at least 1"
      });
    }

    const resource = await Resource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found"
      });
    }

    if (!resource.owner) {
      return res.status(400).json({
        success: false,
        message: "Resource owner is missing"
      });
    }

    if (!resource.isAvailable) {
      return res.status(400).json({
        success: false,
        message: "This resource is currently unavailable"
      });
    }

    if (
      resource.owner.toString() ===
      req.user.userId.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot book your own resource"
      });
    }

    const existingBooking = await Booking.findOne({
      resource: resource._id,
      requester: req.user.userId,
      bookingDate: parsedDate,
      status: {
        $in: ["pending", "accepted"]
      }
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: "You already have an active booking for this resource"
      });
    }

    const booking = await Booking.create({
      resource: resource._id,
      requester: req.user.userId,
      provider: resource.owner,
      bookingDate: parsedDate,
      duration: Number(duration),
      durationUnit: durationUnit || "day",
      message: message || "",
      status: "pending"
    });

    const savedBooking = await Booking.findById(booking._id)
      .populate("resource")
      .populate("requester", "name phone village")
      .populate("provider", "name phone village");

    return res.status(201).json({
      success: true,
      message: "Booking request submitted successfully",
      booking: savedBooking
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create booking",
      error: error.message
    });
  }
});

router.get("/my-bookings", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({
      requester: req.user.userId
    })
      .populate("resource")
      .populate("provider", "name phone village")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error("Fetch my bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your bookings",
      error: error.message
    });
  }
});

router.get("/received", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({
      provider: req.user.userId
    })
      .populate("resource")
      .populate("requester", "name phone village")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error("Fetch received bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch received bookings",
      error: error.message
    });
  }
});

router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      "accepted",
      "rejected",
      "completed"
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      provider: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    booking.status = status;

    await booking.save();

    return res.json({
      success: true,
      message: "Booking status updated successfully",
      booking
    });
  } catch (error) {
    console.error("Update booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update booking status",
      error: error.message
    });
  }
});



router.get("/received", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({
      provider: req.user.userId
    })
      .populate("resource")
      .populate("requester", "name phone village district")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error("Fetch received bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch received bookings",
      error: error.message
    });
  }
});


router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      "accepted",
      "rejected",
      "completed"
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status"
      });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      provider: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    booking.status = status;

    await booking.save();

    return res.json({
      success: true,
      message: "Booking status updated successfully",
      booking
    });
  } catch (error) {
    console.error("Update booking status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update booking status",
      error: error.message
    });
  }
});

module.exports = router;