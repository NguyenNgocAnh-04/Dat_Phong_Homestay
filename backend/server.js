import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import userRoutes from "./routes/userRoutes.js";
import { connectDB } from "./config/db.js";
import { sendSuccess } from "./utils/response.js";
import { notFound, errorMiddleware } from "./middlewares/errorMiddleware.js";

dotenv.config();
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true, }));

app.use(express.json());          // BẮT BUỘC để đọc req.body

app.get("/api/health", (_req, res) => {
  return sendSuccess(res, 200, "Homestay API đang hoạt động", {
    status: "ok",
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api/users", userRoutes);

app.use(notFound);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  connectDB().catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });
}

export default app;