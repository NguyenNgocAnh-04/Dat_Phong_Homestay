import Room from "../models/Room.js";
import Booking from "../models/Booking.js";
import { parseVNDate } from "../utils/date.js";
import { httpError, sendError, sendSuccess } from "../utils/response.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ALLOWED_FIELDS = [
  "name",
  "description",
  "location",
  "address",
  "price",
  "maxGuests",
  "amenities",
  "images",
  "status",
];

const pickRoomFields = (body = {}) => {
  const out = {};
  ALLOWED_FIELDS.forEach((key) => {
    if (body[key] !== undefined) out[key] = body[key];
  });
  return out;
};

async function buildFilter(query) {
  const {
    keyword,
    location,
    minPrice,
    maxPrice,
    guests,
    checkIn,
    checkOut,
    status,
    amenities,
  } = query;
  const filter = {};

  if (keyword?.trim()) {
    const re = new RegExp(escapeRegex(keyword.trim()), "i");
    filter.$or = [{ name: re }, { location: re }, { address: re }];
  }

  if (location?.trim()) {
    filter.location = location.trim();
  }

  if (amenities?.trim()) {
    const list = amenities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (list.length > 0) {
      filter.amenities = {
        $all: list.map((item) => new RegExp(escapeRegex(item), "i")),
      };
    }
  }

  if (guests) {
    const guestCount = Number(guests);
    if (!Number.isNaN(guestCount) && guestCount > 0) {
      filter.maxGuests = { $gte: guestCount };
    }
  }

  if (status) {
    filter.status = status;
  }

  if (minPrice !== undefined && minPrice !== "" || maxPrice !== undefined && maxPrice !== "") {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== "") filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== "") filter.price.$lte = Number(maxPrice);
  }

  if (checkIn || checkOut) {
    const inDate = parseVNDate(checkIn, "14:00:00.000");
    const outDate = parseVNDate(checkOut, "12:00:00.000");
    if (!inDate || !outDate) {
      throw httpError(400, "Vui lòng nhập đầy đủ ngày nhận và ngày trả phòng hợp lệ");
    }
    if (outDate <= inDate) {
      throw httpError(400, "Ngày trả phòng phải sau ngày nhận phòng");
    }

    const busyRoomIds = await Booking.find({
      status: { $ne: "cancelled" },
      checkIn: { $lt: outDate },
      checkOut: { $gt: inDate },
    }).distinct("room");

    filter._id = { $nin: busyRoomIds };
  }

  return filter;
}

async function listRooms(req, res, next, extraFilter = {}) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);
    const filter = { ...(await buildFilter(req.query)), ...extraFilter };

    const sortMap = {
      newest: { createdAt: -1 },
      priceAsc: { price: 1 },
      priceDesc: { price: -1 },
      name: { name: 1 },
    };

    const [total, rooms] = await Promise.all([
      Room.countDocuments(filter),
      Room.find(filter)
        .populate("createBy", "fullName email phone")
        .sort(sortMap[req.query.sort] || sortMap.newest)
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    return sendSuccess(res, 200, "Lấy danh sách phòng thành công", {
      rooms,
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (err) {
    return next(err);
  }
}

export const getRooms = (req, res, next) => listRooms(req, res, next);

export const getAdminRooms = (req, res, next) => listRooms(req, res, next);

export const getAreas = async (_req, res, next) => {
  try {
    const areas = await Room.distinct("location", { status: "available" });
    return sendSuccess(
      res,
      200,
      "Lấy danh sách khu vực thành công",
      areas.sort((a, b) => a.localeCompare(b, "vi"))
    );
  } catch (err) {
    return next(err);
  }
};

export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id).populate(
      "createBy",
      "fullName email phone"
    );
    if (!room) {
      return sendError(res, 404, "Không tìm thấy phòng");
    }
    return sendSuccess(res, 200, "Lấy chi tiết phòng thành công", room);
  } catch (err) {
    return next(err);
  }
};

export const getRoomBookedDates = async (req, res, next) => {
  try {
    const booked = await Booking.find({
      room: req.params.id,
      status: { $in: ["pending", "confirmed"] },
      checkOut: { $gt: new Date() },
    })
      .select("checkIn checkOut status")
      .sort({ checkIn: 1 })
      .lean();

    return sendSuccess(res, 200, "Lấy lịch đã đặt của phòng thành công", booked);
  } catch (err) {
    return next(err);
  }
};

export const createRoom = async (req, res, next) => {
  try {
    const room = await Room.create({
      ...pickRoomFields(req.body),
      createBy: req.user.id,
    });
    return sendSuccess(res, 201, "Thêm phòng thành công", room);
  } catch (err) {
    return next(err);
  }
};

export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return sendError(res, 404, "Không tìm thấy phòng");
    }

    room.set(pickRoomFields(req.body));
    await room.save();

    return sendSuccess(res, 200, "Cập nhật phòng thành công", room);
  } catch (err) {
    return next(err);
  }
};

export const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return sendError(res, 404, "Không tìm thấy phòng");
    }

    const activeBookings = await Booking.countDocuments({
      room: room._id,
      status: { $in: ["pending", "confirmed"] },
      checkOut: { $gt: new Date() },
    });

    if (activeBookings > 0) {
      return sendError(
        res,
        400,
        `Phòng còn ${activeBookings} đơn đặt chưa kết thúc. Hãy chuyển trạng thái sang 'unavailable' thay vì xóa`
      );
    }

    await room.deleteOne();
    return sendSuccess(res, 200, "Đã xóa phòng thành công", { _id: room._id });
  } catch (err) {
    return next(err);
  }
};
