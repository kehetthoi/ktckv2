import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import "dotenv/config";
import teacherRoutes from "./routes/teacherRoutes.js";
import teacherPositionRoutes from "./routes/teacherPositionRoutes.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", teacherRoutes);
app.use("/api", teacherPositionRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected successfully");

  await new Promise((resolve, reject) => {
    const server = app.listen(PORT);
    server.once("listening", resolve);
    server.once("error", reject);
  });

  console.log(`Server is running on port ${PORT}`);
};

startServer().catch(async (error) => {
  console.error("Server startup failed:", error);

  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    console.error("MongoDB cleanup failed:", disconnectError);
  }

  process.exitCode = 1;
});
