import express from "express";
import {
    register,
    login,
    getMe,
    updateMe,
    getUsers,
    getUserById,
    deleteUser,
} from "../controllers/userController.js";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();
//public
router.post ("/register", register);
router.post("/login", login);

//Can dang nhap
router.get("/me", protect, getMe);
router.put("/me", protect, updateMe);

//Chi admin
router.get("/", protect, adminOnly, getUsers);
router.get("/:id", protect, adminOnly, getUserById);
router.delete("/:id", protext, adminOnly, deleteUser);

export default router;
