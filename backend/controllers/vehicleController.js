import Vehicle from "../models/vehicle.js";

const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({});

    res.status(200).json(vehicles);
  } catch (error) {
    console.error("Error fetching Vehicles:", error.message);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export { getVehicles };