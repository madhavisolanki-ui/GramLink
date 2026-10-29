const express = require("express");

const Booking = require("../models/Booking");
const Resource = require("../models/Resource");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/summary", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate("resource", "title type village")
      .populate("requester", "name village")
      .populate("provider", "name village");

    const resources = await Resource.find({});

    const totalBookings = bookings.length;

    const statusCounts = {
      pending: 0,
      accepted: 0,
      rejected: 0,
      completed: 0,
      cancelled: 0
    };

    bookings.forEach((booking) => {
      if (statusCounts[booking.status] !== undefined) {
        statusCounts[booking.status]++;
      }
    });

    const villageMap = {};

    bookings.forEach((booking) => {
      const village =
        booking.requester?.village || "Unknown";

      if (!villageMap[village]) {
        villageMap[village] = {
          village,
          totalBookings: 0,
          completed: 0,
          pending: 0
        };
      }

      villageMap[village].totalBookings++;

      if (booking.status === "completed") {
        villageMap[village].completed++;
      }

      if (booking.status === "pending") {
        villageMap[village].pending++;
      }
    });

    const villageStats = Object.values(villageMap).sort(
      (a, b) => b.totalBookings - a.totalBookings
    );

    const resourceMap = {};

    bookings.forEach((booking) => {
      const type =
        booking.resource?.type || "Unknown";

      if (!resourceMap[type]) {
        resourceMap[type] = {
          type,
          totalBookings: 0
        };
      }

      resourceMap[type].totalBookings++;
    });

    const resourceDemand = Object.values(
      resourceMap
    ).sort((a, b) => b.totalBookings - a.totalBookings);

    const resourceSupply = {};

    resources.forEach((resource) => {
      const type = resource.type || "Unknown";

      if (!resourceSupply[type]) {
        resourceSupply[type] = 0;
      }

      if (resource.isAvailable) {
        resourceSupply[type]++;
      }
    });

    const shortages = resourceDemand
      .map((demand) => {
        const supply =
          resourceSupply[demand.type] || 0;

        return {
          type: demand.type,
          demand: demand.totalBookings,
          supply,
          gap: demand.totalBookings - supply
        };
      })
      .filter((item) => item.gap > 0)
      .sort((a, b) => b.gap - a.gap);

    return res.json({
      success: true,
      analytics: {
        totalBookings,
        statusCounts,
        totalResources: resources.length,
        availableResources: resources.filter(
          (resource) => resource.isAvailable
        ).length,
        villageStats,
        resourceDemand,
        shortages
      }
    });
  } catch (error) {
    console.error("Analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load analytics",
      error: error.message
    });
  }
});

module.exports = router;