import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendError, sendSuccess } from "../utils/response.js";

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Thiếu cấu hình JWT_SECRET trên máy chủ");
  }
  return jwt.sign({ id: user._id, role: user.role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar || "",
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password, phone } = req.body || {};

    if (!fullName?.trim() || !email?.trim() || !password || !phone?.trim()) {
      return sendError(
        res,
        400,
        "Vui lòng nhập đầy đủ họ tên, email, số điện thoại và mật khẩu"
      );
    }

    if (String(password).length < 6) {
      return sendError(res, 400, "Mật khẩu phải có ít nhất 6 ký tự");
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existed = await User.findOne({ email: normalizedEmail });
    if (existed) {
      return sendError(res, 409, "Email đã được sử dụng");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      role: "user",
    });

    return sendSuccess(res, 201, "Đăng ký thành công", {
      user: sanitizeUser(user),
      token: generateToken(user),
    });
  } catch (err) {
    return next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email?.trim() || !password) {
      return sendError(res, 400, "Vui lòng nhập email và mật khẩu");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+password"
    );
    if (!user) {
      return sendError(res, 401, "Email hoặc mật khẩu không đúng");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return sendError(res, 401, "Email hoặc mật khẩu không đúng");
    }

    return sendSuccess(res, 200, "Đăng nhập thành công", {
      user: sanitizeUser(user),
      token: generateToken(user),
    });
  } catch (err) {
    return next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return sendError(res, 404, "Không tìm thấy người dùng");
    }
    return sendSuccess(res, 200, "Lấy thông tin cá nhân thành công", user);
  } catch (err) {
    return next(err);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const { fullName, phone, avatar, password } = req.body || {};
    const updates = {};

    if (fullName !== undefined) {
      if (!String(fullName).trim()) {
        return sendError(res, 400, "Họ tên không được để trống");
      }
      updates.fullName = String(fullName).trim();
    }

    if (phone !== undefined) {
      if (!String(phone).trim()) {
        return sendError(res, 400, "Số điện thoại không được để trống");
      }
      updates.phone = String(phone).trim();
    }

    if (avatar !== undefined) {
      updates.avatar = String(avatar).trim();
    }

    if (password) {
      if (String(password).length < 6) {
        return sendError(res, 400, "Mật khẩu phải có ít nhất 6 ký tự");
      }
      updates.password = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return sendError(res, 404, "Không tìm thấy người dùng");
    }

    return sendSuccess(res, 200, "Cập nhật thông tin thành công", user);
  } catch (err) {
    return next(err);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const filter = {};

    if (req.query.keyword?.trim()) {
      const escaped = req.query.keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(escaped, "i");
      filter.$or = [{ fullName: re }, { email: re }, { phone: re }];
    }
    if (req.query.role && ["user", "admin"].includes(req.query.role)) {
      filter.role = req.query.role;
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, "Lấy danh sách người dùng thành công", {
      users,
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (err) {
    return next(err);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return sendError(res, 400, "ID người dùng không hợp lệ");
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 404, "Không tìm thấy người dùng");
    }
    return sendSuccess(res, 200, "Lấy chi tiết người dùng thành công", user);
  } catch (err) {
    return next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return sendError(res, 400, "ID người dùng không hợp lệ");
    }
    if (String(req.params.id) === String(req.user.id)) {
      return sendError(res, 400, "Không thể tự xóa tài khoản quản trị đang đăng nhập");
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return sendError(res, 404, "Không tìm thấy người dùng");
    }
    return sendSuccess(res, 200, "Đã xóa người dùng thành công", { _id: user._id });
  } catch (err) {
    return next(err);
  }
};
