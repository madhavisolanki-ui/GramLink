const express = require("express");
const mongoose = require("mongoose");


const Resource = require("../models/Resource");
const protect = require("../middleware/authMiddleware");


const router = express.Router();


const allowedTypes = [
  "tractor",
  "tanker",
  "vehicle",
  "labour",
  "equipment",
  "other"
];


const allowedPriceUnits = [
  "hour",
  "day",
  "job"
];


const allowedDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];


const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};


const validateResourceInput = (data) => {
  const {
    title,
    type,
    description,
    price,
    priceUnit,
    village,
    contactNumber
  } = data;


  if (
    !title ||
    !type ||
    !description ||
    price === undefined ||
    !priceUnit ||
    !village ||
    !contactNumber
  ) {
    return "Please provide all required fields";
  }


  if (!allowedTypes.includes(type)) {
    return "Invalid resource type";
  }


  if (!allowedPriceUnits.includes(priceUnit)) {
    return "Invalid price unit";
  }


  if (Number(price) < 0) {
    return "Price cannot be negative";
  }


  if (!/^[0-9]{10}$/.test(contactNumber)) {
    return "Contact number must contain 10 digits";
  }


  return null;
};


const getValidDays = (days) => {
  if (!Array.isArray(days)) {
    return [];
  }


  return days.filter((day) =>
    allowedDays.includes(day)
  );
};


/*
  Create a resource
  POST /api/resources
*/
router.post("/", protect, async (req, res) => {
  try {
    const validationError = validateResourceInput(
      req.body
    );


    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }


    const {
      title,
      type,
      description,
      price,
      priceUnit,
      village,
      district,
      contactNumber,
      availableDays
    } = req.body;


    const validDays = getValidDays(availableDays);


    const resource = await Resource.create({
      title: title.trim(),
      type,
      description: description.trim(),
      price: Number(price),
      priceUnit,
      village: village.trim(),
      district: district ? district.trim() : "",
      contactNumber: contactNumber.trim(),
      owner: req.user.userId,
      isAvailable: true,
      availableDays:
        validDays.length > 0
          ? validDays
          : allowedDays
    });


    return res.status(201).json({
      success: true,
      message: "Resource created successfully",
      resource
    });
  } catch (error) {
    console.error("Create resource error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to create resource",
      error: error.message
    });
  }
});


/*
  Get all available resources
  GET /api/resources
*/
router.get("/", async (req, res) => {
  try {
    const {
      type,
      village,
      available,
      search,
      maxPrice
    } = req.query;


    const filter = {};


    if (type) {
      filter.type = type;
    }


    if (village) {
      filter.village = {
        $regex: village,
        $options: "i"
      };
    }


    if (maxPrice !== undefined && maxPrice !== "") {
      const parsedMaxPrice = Number(maxPrice);
      if (!isNaN(parsedMaxPrice)) {
        filter.price = { $lte: parsedMaxPrice };
      }
    }


    if (available === "true") {
      filter.isAvailable = true;
    }


    if (search) {
      filter.$or = [
        {
          title: {
            $regex: search,
            $options: "i"
          }
        },
        {
          description: {
            $regex: search,
            $options: "i"
          }
        },
        {
          village: {
            $regex: search,
            $options: "i"
          }
        }
      ];
    }


    const resources = await Resource.find(filter)
      .populate("owner", "name phone village district")
      .sort({ createdAt: -1 });


    return res.json({
      success: true,
      count: resources.length,
      resources
    });
  } catch (error) {
    console.error("Get resources error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to fetch resources",
      error: error.message
    });
  }
});


/*
  Get resources created by current user
  GET /api/resources/my-resources
*/
router.get("/my-resources", protect, async (req, res) => {
  try {
    const resources = await Resource.find({
      owner: req.user.userId
    }).sort({ createdAt: -1 });


    return res.json({
      success: true,
      count: resources.length,
      resources
    });
  } catch (error) {
    console.error("Get my resources error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to fetch your resources",
      error: error.message
    });
  }
});


/*
  Get one resource
  GET /api/resources/:id
*/
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;


    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource ID"
      });
    }


    const resource = await Resource.findById(id)
      .populate("owner", "name phone village district");


    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found"
      });
    }


    return res.json({
      success: true,
      resource
    });
  } catch (error) {
    console.error("Get resource error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to fetch resource",
      error: error.message
    });
  }
});


/*
  Update own resource
  PUT /api/resources/:id
*/
router.put("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;


    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource ID"
      });
    }


    const validationError = validateResourceInput(
      req.body
    );


    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }


    const resource = await Resource.findOne({
      _id: id,
      owner: req.user.userId
    });


    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found or access denied"
      });
    }


    const {
      title,
      type,
      description,
      price,
      priceUnit,
      village,
      district,
      contactNumber,
      availableDays
    } = req.body;


    const validDays = getValidDays(availableDays);


    resource.title = title.trim();
    resource.type = type;
    resource.description = description.trim();
    resource.price = Number(price);
    resource.priceUnit = priceUnit;
    resource.village = village.trim();
    resource.district = district
      ? district.trim()
      : "";
    resource.contactNumber = contactNumber.trim();


    if (validDays.length > 0) {
      resource.availableDays = validDays;
    }


    await resource.save();


    return res.json({
      success: true,
      message: "Resource updated successfully",
      resource
    });
  } catch (error) {
    console.error("Update resource error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to update resource",
      error: error.message
    });
  }
});


/*
  Toggle resource availability
  PATCH /api/resources/:id/toggle-availability
*/
router.patch(
  "/:id/toggle-availability",
  protect,
  async (req, res) => {
    try {
      const { id } = req.params;


      if (!isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid resource ID"
        });
      }


      const resource = await Resource.findOne({
        _id: id,
        owner: req.user.userId
      });


      if (!resource) {
        return res.status(404).json({
          success: false,
          message: "Resource not found or access denied"
        });
      }


      resource.isAvailable = !resource.isAvailable;


      await resource.save();


      return res.json({
        success: true,
        message: "Resource availability updated",
        resource
      });
    } catch (error) {
      console.error(
        "Toggle availability error:",
        error
      );


      return res.status(500).json({
        success: false,
        message: "Failed to update availability",
        error: error.message
      });
    }
  }
);


/*
  Delete own resource
  DELETE /api/resources/:id
*/
router.delete("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;


    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource ID"
      });
    }


    const resource = await Resource.findOneAndDelete({
      _id: id,
      owner: req.user.userId
    });


    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found or access denied"
      });
    }


    return res.json({
      success: true,
      message: "Resource deleted successfully"
    });
  } catch (error) {
    console.error("Delete resource error:", error);


    return res.status(500).json({
      success: false,
      message: "Failed to delete resource",
      error: error.message
    });
  }
});

module.exports = router;