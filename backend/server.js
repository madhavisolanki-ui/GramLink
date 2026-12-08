const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");


const authRoutes = require("./routes/authRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const notificationRoutes = require("./routes/notificationRoutes");


const dashboardRoutes = require("./routes/dashboardRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");


const app = express();


app.use(cors());
app.use(express.json());

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
});


// Route check — agar koi route file undefined hai to clear error dega
const routeChecks = [
  { name: "authRoutes", handler: authRoutes },
  { name: "resourceRoutes", handler: resourceRoutes },
  { name: "bookingRoutes", handler: bookingRoutes },
  { name: "reviewRoutes", handler: reviewRoutes },
  { name: "notificationRoutes", handler: notificationRoutes },
  { name: "dashboardRoutes", handler: dashboardRoutes },
  { name: "analyticsRoutes", handler: analyticsRoutes }
];


routeChecks.forEach(({ name, handler }) => {
  if (typeof handler !== "function") {
    console.error(
      `❌ ERROR: "${name}" is not a function. Check routes/${name}.js — module.exports = router; missing hai ya file mein syntax error hai.`
    );
  }
});


app.use("/api/notifications", notificationRoutes);
app.use("/api/analytics", analyticsRoutes);


app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "GramLink API is running"
  });
});


app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "GramLink API is running"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reviews", reviewRoutes);


const PORT = process.env.PORT || 5000;


if (!process.env.VERCEL) {
  connectDB();
  app.listen(PORT, () => {
    console.log(`GramLink server running on port ${PORT}`);
  });
}

module.exports = app;