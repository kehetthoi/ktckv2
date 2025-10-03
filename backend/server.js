import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import "dotenv/config";
import teacherRoutes from "./routes/teacherRoutes.js";
import teacherPositionRoutes from "./routes/teacherPositionRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.use("/api", teacherRoutes);
app.use("/api", teacherPositionRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
