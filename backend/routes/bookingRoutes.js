const express = require("express");
const mongoose = require("mongoose");


const Booking = require("../models/Booking");
const Resource = require("../models/Resource");
const Notification = require("../models/Notification");
const protect = require("../middleware/authMiddleware");


const router = express.Router();


const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];


// Auto-expire: past pending/accepted bookings ko completed mark karo
const expireOldBookings = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);


    await Booking.updateMany(
      {
        bookingDate: { $lt: today },
        status: { $in: ["pending", "accepted"] }
      },
      {
        $set: { status: "completed" }
      }
    );
  } catch (error) {
    console.error(
      "Expire old bookings error:",
      error
    );
  }
};


// Create booking request
router.post("/", protect, async (req, res) => {
  try {
    await expireOldBookings();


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
        message:
          "Resource ID, booking date, and duration are required"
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
        message:
          "This resource is currently unavailable"
      });
    }


    const bookingDay =
      dayNames[parsedDate.getDay()];


    const availableDays =
      resource.availableDays &&
      resource.availableDays.length > 0
        ? resource.availableDays
        : dayNames;


    if (!availableDays.includes(bookingDay)) {
      return res.status(400).json({
        success: false,
        message: `This resource is not available on ${bookingDay}. Available days: ${availableDays.join(", ")}.`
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
        message:
          "You already have an active booking for this resource"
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


    await Notification.create({
      user: booking.provider,
      title: "New Booking Request",
      message: `${req.user.name} requested your resource "${resource.title}" for ${booking.bookingDate.toDateString()}.`,
      type: "booking",
      bookingId: booking._id
    });


    const savedBooking = await Booking.findById(
      booking._id
    )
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


// Get bookings made by logged-in user
router.get("/my-bookings", protect, async (req, res) => {
  try {
    await expireOldBookings();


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


// Get bookings received by provider
router.get("/received", protect, async (req, res) => {
  try {
    await expireOldBookings();


    const bookings = await Booking.find({
      provider: req.user.userId
    })
      .populate("resource")
      .populate(
        "requester",
        "name phone village district"
      )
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


// Edit own pending booking
router.put("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }


    const booking = await Booking.findById(req.params.id);


    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }


    if (
      booking.requester.toString() !==
      req.user.userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can edit only your own booking"
      });
    }


    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be edited"
      });
    }


    const {
      bookingDate,
      duration,
      durationUnit,
      message
    } = req.body || {};


    if (bookingDate) {
      const parsedDate = new Date(bookingDate);


      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking date"
        });
      }


      const resource = await Resource.findById(
        booking.resource
      );


      const bookingDay =
        dayNames[parsedDate.getDay()];


      const availableDays =
        resource?.availableDays &&
        resource.availableDays.length > 0
          ? resource.availableDays
          : dayNames;


      if (!availableDays.includes(bookingDay)) {
        return res.status(400).json({
          success: false,
          message: `This resource is not available on ${bookingDay}. Available days: ${availableDays.join(", ")}.`
        });
      }


      booking.bookingDate = parsedDate;
    }


    if (duration !== undefined) {
      if (Number(duration) < 1) {
        return res.status(400).json({
          success: false,
          message: "Duration must be at least 1"
        });
      }


      booking.duration = Number(duration);
    }


    if (durationUnit) {
      booking.durationUnit = durationUnit;
    }


    if (message !== undefined) {
      booking.message = message;
    }


    await booking.save();


    const updatedBooking = await Booking.findById(
      booking._id
    )
      .populate("resource")
      .populate("provider", "name phone village");


    return res.json({
      success: true,
      message: "Booking updated successfully",
      booking: updatedBooking
    });
  } catch (error) {
    console.error("Update booking error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to update booking",
      error: error.message
    });
  }
});


// Cancel own pending booking
router.patch("/:id/cancel", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }


    const booking = await Booking.findById(req.params.id);


    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }


    if (
      booking.requester.toString() !==
      req.user.userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can cancel only your own booking"
      });
    }


    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be cancelled"
      });
    }


    booking.status = "cancelled";


    await booking.save();


    const populatedBooking = await Booking.findById(
      booking._id
    ).populate("resource");


    await Notification.create({
      user: booking.provider,
      title: "Booking Cancelled",
      message: `A booking for "${populatedBooking.resource?.title || "Resource"}" was cancelled by the requester.`,
      type: "cancel",
      bookingId: booking._id
    });


    return res.json({
      success: true,
      message: "Booking cancelled successfully",
      booking
    });
  } catch (error) {
    console.error("Cancel booking error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to cancel booking",
      error: error.message
    });
  }
});


// Delete own pending booking
router.delete("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }


    const booking = await Booking.findById(req.params.id);


    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }


    if (
      booking.requester.toString() !==
      req.user.userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can delete only your own booking"
      });
    }


    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be deleted"
      });
    }


    await Booking.findByIdAndDelete(booking._id);


    return res.json({
      success: true,
      message: "Booking deleted successfully"
    });
  } catch (error) {
    console.error("Delete booking error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to delete booking",
      error: error.message
    });
  }
});


// Provider updates booking status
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


    const populatedBooking = await Booking.findById(
      booking._id
    ).populate("resource");


    const statusMessages = {
      accepted: `Your booking request for "${populatedBooking.resource?.title || "Resource"}" was accepted! 🎉`,
      rejected: `Your booking request for "${populatedBooking.resource?.title || "Resource"}" was rejected.`,
      completed: `Your booking for "${populatedBooking.resource?.title || "Resource"}" was marked completed.`
    };


    await Notification.create({
      user: booking.requester,
      title: "Booking Update",
      message: statusMessages[status],
      type: "status",
      bookingId: booking._id
    });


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