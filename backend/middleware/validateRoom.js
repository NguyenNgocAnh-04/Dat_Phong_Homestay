import mongoose from "mongoose";
import { ROOM_STATUS } from "../models/Room.js";
import { sendError } from "../utils/response.js";

export const validateId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return sendError(res, 400, "ID không hợp lệ");
  }
  return next();
};

export const validateRoom = (isUpdate = false) => (req, res, next) => {
  const { name, price, maxGuests, location, status, images, amenities } = req.body || {};
  const missing = (v) => v === undefined || v === null || v === "";

  if (!isUpdate || !missing(name)) {
    if (missing(name) || String(name).trim().length < 2) {
      return sendError(res, 400, "Tên phòng là bắt buộc, tối thiểu 2 ký tự");
    }
  }

  if (!isUpdate || !missing(price)) {
    if (missing(price) || Number.isNaN(Number(price)) || Number(price) <= 0) {
      return sendError(res, 400, "Giá phòng phải là số lớn hơn 0");
    }
  }

  if (!isUpdate || !missing(maxGuests)) {
    if (
      missing(maxGuests) ||
      !Number.isInteger(Number(maxGuests)) ||
      Number(maxGuests) < 1
    ) {
      return sendError(res, 400, "Số khách tối đa (maxGuests) phải là số nguyên từ 1 trở lên");
    }
  }

  if (!isUpdate || location !== undefined) {
    if (missing(location) || String(location).trim().length < 2) {
      return sendError(res, 400, "Khu vực là bắt buộc (ví dụ: Đà Lạt)");
    }
  }

  if (!missing(status) && !ROOM_STATUS.includes(status)) {
    return sendError(
      res,
      400,
      `Trạng thái phòng chỉ nhận: ${ROOM_STATUS.join(" | ")}`
    );
  }

  if (images !== undefined && !Array.isArray(images)) {
    return sendError(res, 400, "images phải là một mảng đường dẫn");
  }

  if (amenities !== undefined && !Array.isArray(amenities)) {
    return sendError(res, 400, "amenities phải là một mảng tiện nghi");
  }

  return next();
};
