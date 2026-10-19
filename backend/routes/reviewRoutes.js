const express = require("express");
const mongoose = require("mongoose");

const Review = require("../models/Review");
const Booking = require("../models/Booking");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Create review for completed booking
router.post("/", protect, async (req, res) => {
  try {
    const { bookingId, rating, review } = req.body || {};

    if (!bookingId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Booking ID and rating are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    const parsedRating = Number(rating);

    if (
      !Number.isInteger(parsedRating) ||
      parsedRating < 1 ||
      parsedRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5"
      });
    }

    const booking = await Booking.findById(bookingId);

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
        message: "You can review only your own booking"
      });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message:
          "You can review only completed bookings"
      });
    }

    const existingReview = await Review.findOne({
      booking: booking._id
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message:
          "You have already reviewed this booking"
      });
    }

    const newReview = await Review.create({
      booking: booking._id,
      reviewer: req.user.userId,
      provider: booking.provider,
      rating: parsedRating,
      review: review || ""
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review: newReview
    });
  } catch (error) {
    console.error("Create review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit review",
      error: error.message
    });
  }
});

// Get reviews for a provider
router.get("/provider/:providerId", async (req, res) => {
  try {
    if (
      !mongoose.Types.ObjectId.isValid(
        req.params.providerId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider ID"
      });
    }

    const reviews = await Review.find({
      provider: req.params.providerId
    })
      .populate("reviewer", "name")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews === 0
        ? 0
        : reviews.reduce(
            (sum, item) => sum + item.rating,
            0
          ) / totalReviews;

    return res.json({
      success: true,
      count: totalReviews,
      averageRating: Number(
        averageRating.toFixed(1)
      ),
      reviews
    });
  } catch (error) {
    console.error("Fetch reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
      error: error.message
    });
  }
});

module.exports = router;