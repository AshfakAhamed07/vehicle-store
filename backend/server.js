import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import Vehicle from "./models/vehicle.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Getting all the vehicles
app.get("/", (req, res) => {
  res.send("Server is ready!");
});

app.get("/api/vehicles", async (req, res) => {
  try {
    const vehicles = await Vehicle.find({});
    res.status(200).json(vehicles);
  } catch (error) {
    console.error("Error fetching vehicles:", error.message);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// Getting a vehicle using the Id
app.get("/api/vehicles/:id", async (req, res) => {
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
});

// Create a new vehicle listing
app.post("/api/vehicles", async (req, res) => {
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
});

// Updating a vehicle using the ID
app.put("/api/vehicles/:id", async (req, res) => {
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
});

// Deleting a vehicle using the ID
app.delete("/api/vehicles/:id", async (req, res) => {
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
});


connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
});
