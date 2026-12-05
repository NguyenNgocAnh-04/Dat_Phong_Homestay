import express from "express";
import {
  getAreas,
  getAdminRooms,
  getRooms,
  getRoomById,
  getRoomBookedDates,
  createRoom,
  updateRoom,
  deleteRoom,
} from "../controllers/roomController.js";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";
import { validateId, validateRoom } from "../middlewares/validateRoom.js";

const router = express.Router();

router.get("/areas", getAreas);
router.get("/admin", protect, adminOnly, getAdminRooms);
router.get("/", getRooms);
router.get("/:id/booked-dates", validateId, getRoomBookedDates);
router.get("/:id", validateId, getRoomById);

router.post("/", protect, adminOnly, validateRoom(false), createRoom);
router.put("/:id", protect, adminOnly, validateId, validateRoom(true), updateRoom);
router.delete("/:id", protect, adminOnly, validateId, deleteRoom);

export default router;
