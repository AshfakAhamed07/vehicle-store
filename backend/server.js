import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import vehicleRoutes from "./routes/vehicles.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Health-check route
app.get("/", (req, res) => {
  res.send("Server is ready!");
});

app.use("/api/vehicles", vehicleRoutes);


connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
});
