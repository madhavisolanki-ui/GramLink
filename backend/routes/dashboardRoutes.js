const express = require("express");

const Resource = require("../models/Resource");
const Booking = require("../models/Booking");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/summary", protect, async (req, res) => {
  try {
    const userId = req.user.userId;

    const availableResources =
      await Resource.countDocuments({
        isAvailable: true
      });

    const myBookings =
      await Booking.countDocuments({
        requester: userId
      });

    const receivedBookings =
      await Booking.countDocuments({
        provider: userId
      });

    return res.status(200).json({
      success: true,
      stats: {
        availableResources,
        myBookings,
        receivedBookings
      }
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard summary",
      error: error.message
    });
  }
});

module.exports = router;