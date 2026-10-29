const mongoose = require("mongoose");


const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },


    type: {
      type: String,
      enum: [
        "tractor",
        "tanker",
        "vehicle",
        "labour",
        "equipment",
        "other"
      ],
      required: true
    },


    description: {
      type: String,
      required: true,
      trim: true
    },


    price: {
      type: Number,
      required: true,
      min: 0
    },


    priceUnit: {
      type: String,
      enum: ["hour", "day", "job"],
      default: "day"
    },


    village: {
      type: String,
      required: true,
      trim: true
    },


    district: {
      type: String,
      trim: true
    },


    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },


    contactNumber: {
      type: String,
      required: true,
      trim: true
    },


    isAvailable: {
      type: Boolean,
      default: true
    },


    availableDays: {
      type: [String],
      default: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ]
    }
  },
  {
    timestamps: true
  }
);


module.exports = mongoose.model("Resource", resourceSchema);