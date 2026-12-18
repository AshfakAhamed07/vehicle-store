import Vehicle from "../models/vehicle.js";

// Getting all the vehicles
const getVehicles = async (req, res) => {
  // Filter by features
  const filter = {};

  if (req.query.make) {
    filter.make = req.query.make;
  }

  if (req.query.fuelType) {
    filter.fuelType = req.query.fuelType;
  }

  if (req.query.transmission) {
    filter.transmission = req.query.transmission;
  }

  if (req.query.bodyType) {
    filter.bodyType = req.query.bodyType;
  }

  // Filter minimum and maximum price
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};

    if (req.query.minPrice) {
      filter.price.$gte = Number(req.query.minPrice);
    }

    if (req.query.maxPrice) {
      filter.price.$lte = Number(req.query.maxPrice);
    }
  }

  // Filter year range
  if (req.query.minYear || req.query.maxYear) {
    filter.year = {};

    if (req.query.minYear) {
      filter.year.$gte = Number(req.query.minYear);
    }

    if (req.query.maxYear) {
      filter.year.$lte = Number(req.query.maxYear);
    }
  }

  // filterVehicle sorting
  const sortOptions = {};

  if (req.query.sort) {
    const sortOrder = req.query.order === "desc" ? -1 : 1;

    sortOptions[req.query.sort] = sortOrder;
  }

  try {
    const vehicles = await Vehicle.find(filter).sort(sortOptions);

    res.status(200).json(vehicles);
  } catch (error) {
    console.error("Error fetching Vehicles:", error.message);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Getting a vehicle using the Id
const getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (vehicle) {
      res.status(200).json(vehicle);
    } else {
      res.status(404).json({ success: false, message: "Vehicle not found" });
    }
  } catch (error) {
    console.error("Error fetching the vehicle:", error.message);

    if (error.name === "CastError") {
      return res
        .status(400)
        .json({ success: false, message: "Invalid vehicle ID format" });
    }

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Create a new vehicle listing
const createVehicle = async (req, res) => {
  try {
    const vehicleData = req.body;

    // Auto-generate a unique slug from the title if not provided
    if (!vehicleData.slug && vehicleData.title) {
      const baseSlug = vehicleData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      vehicleData.slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const newVehicle = new Vehicle(vehicleData);
    const savedVehicle = await newVehicle.save();

    res.status(201).json({
      success: true,
      data: savedVehicle,
    });
  } catch (error) {
    // Handle duplicate slug or stockNumber
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A vehicle with this slug or stock number already exists.",
      });
    }

    // Handle Mongoose validation errors (missing required fields, invalid enum)
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Error creating vehicle:", error.message);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Updating a vehicle using the ID
const updateVehicle = async (req, res) => {
  try {
    const updatedVehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true, // Return the updated document instead of the old one
        runValidators: true, // Enforce your Mongoose schema validation rules on update
      },
    );

    if (!updatedVehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(200).json({
      success: true,
      data: updatedVehicle,
    });
  } catch (error) {
    console.error("Error updating the vehicle:", error.message);

    // Handle invalid MongoDB ObjectId format
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID format",
      });
    }

    // Handle Mongoose schema validation errors (e.g., missing required fields or wrong types)
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Deleting a vehicle using the ID
const deleteVehicle = async (req, res) => {
  try {
    const deletedVehicle = await Vehicle.findByIdAndDelete(req.params.id);

    if (!deletedVehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Vehicle deleted successfully",
      data: deletedVehicle,
    });
  } catch (error) {
    console.error("Error deleting the vehicle:", error.message);

    // Handle invalid MongoDB ObjectId format
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID format",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
