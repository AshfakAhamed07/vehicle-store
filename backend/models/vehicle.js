import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true, // e.g., "2023 Honda Civic RS Turbo"
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true, // e.g., "2023-honda-civic-rs-turbo"
    },
    stockNumber: {
      type: String,
      unique: true,
      sparse: true, // Optional internal ID for your sales team
      trim: true,
    },
    make: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    mileage: {
      type: Number,
      required: true,
      min: 0,
    },
    condition: {
      type: String,
      enum: ["Brand New", "Reconditioned", "Used"],
      default: "Used",
    },
    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "Hybrid", "Electric"],
      required: true,
    },
    transmission: {
      type: String,
      enum: ["Automatic", "Manual"],
      required: true,
    },
    bodyType: {
      type: String,
      enum: ["Sedan", "SUV", "Hatchback", "Van", "Pickup", "Coupe"],
      required: true,
    },
    color: {
      type: String,
      trim: true,
    },
    images: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      validate: {
        validator: (images) => images.length > 0,
        message: "At least one vehicle image is required.",
      },
    },
    features: {
      type: [String], // e.g., ["Apple CarPlay", "Reverse Camera", "Alloy Wheels"]
      default: [],
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Available", "Reserved", "Sold"],
      default: "Available",
    },
    isFeatured: {
      type: Boolean,
      default: false, // Toggle true to show on homepage
    },
  },
  {
    timestamps: true,
  },
);

// Speeds up filtering by make, status, and price on your inventory page
vehicleSchema.index({ status: 1, make: 1, price: 1 });

const Vehicle = mongoose.model("Vehicle", vehicleSchema);

export default Vehicle;
