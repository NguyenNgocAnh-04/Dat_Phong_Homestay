import mongoose from "mongoose";
import Booking, { BOOKING_STATUS } from "../models/Booking.js";
import Room from "../models/Room.js";
import { DAY_MS, parseDate, parseVNDate } from "../utils/date.js";
import { sendError, sendSuccess } from "../utils/response.js";

const ROOM_FIELDS = "name images price maxGuests location address status";
const USER_FIELDS = "fullName email phone";
const roomLocks = new Map();

const withRoomLock = async (roomId, fn) => {
  const key = String(roomId);
  const previous = roomLocks.get(key) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => {
    release = resolve;
  });
  const tail = previous.catch(() => {}).then(() => current);
  roomLocks.set(key, tail);
  await previous.catch(() => {});
  try {
    return await fn();
  } finally {
    release();
    if (roomLocks.get(key) === tail) {
      roomLocks.delete(key);
    }
  }
};

const getPagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 50);
  return { page, limit, skip: (page - 1) * limit };
};

const buildPagination = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.max(Math.ceil(total / limit), 1),
});

const findOverlap = (roomId, checkIn, checkOut, excludeId = null) => {
  const filter = {
    room: roomId,
    status: { $ne: "cancelled" },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  };
  if (excludeId) filter._id = { $ne: excludeId };
  return Booking.findOne(filter).select("checkIn checkOut status");
};

const isAdmin = (user) => Boolean(user) && user.role === "admin";
const isOwner = (booking, user) =>
  String(booking.user?._id || booking.user) === String(user.id);

export const createBooking = async (req, res, next) => {
  try {
    const { room: roomId, checkIn, checkOut, guests, note } = req.body || {};

    const missing = [];
    if (!roomId) missing.push("room");
    if (!checkIn) missing.push("checkIn");
    if (!checkOut) missing.push("checkOut");
    if (guests === undefined || guests === null || guests === "") {
      missing.push("guests");
    }
    if (missing.length > 0) {
      return sendError(res, 400, `Thiếu trường bắt buộc: ${missing.join(", ")}`);
    }

    if (!mongoose.isValidObjectId(roomId)) {
      return sendError(res, 400, "ID phòng không hợp lệ");
    }

    const inDate = parseDate(checkIn);
    const outDate = parseDate(checkOut);
    if (!inDate || !outDate) {
      return sendError(res, 400, "checkIn/checkOut không đúng định dạng thời gian");
    }
    if (outDate <= inDate) {
      return sendError(
        res,
        400,
        "Thời gian trả phòng (checkOut) phải sau thời gian nhận phòng (checkIn)"
      );
    }
    if (inDate < new Date()) {
      return sendError(
        res,
        400,
        "Không thể đặt phòng với thời gian nhận phòng trong quá khứ"
      );
    }

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1) {
      return sendError(res, 400, "Số khách (guests) phải là số nguyên từ 1 trở lên");
    }

    return await withRoomLock(roomId, async () => {
      const room = await Room.findById(roomId);
      if (!room) {
        return sendError(res, 404, "Không tìm thấy phòng");
      }
      if (room.status !== "available") {
        return sendError(
          res,
          400,
          "Phòng hiện không khả dụng, tạm thời không nhận đặt"
        );
      }
      if (guestCount > room.maxGuests) {
        return sendError(
          res,
          400,
          `Số khách vượt quá sức chứa của phòng (tối đa ${room.maxGuests} khách)`
        );
      }
      if (typeof room.price !== "number") {
        return sendError(res, 500, "Phòng chưa có giá, không thể đặt");
      }

      const conflict = await findOverlap(room._id, inDate, outDate);
      if (conflict) {
        return sendError(
          res,
          400,
          "Phòng đã có người đặt trong khung giờ này, vui lòng chọn thời gian khác",
          {
            conflict: { checkIn: conflict.checkIn, checkOut: conflict.checkOut },
          }
        );
      }

      const nights = Math.max(1, Math.ceil((outDate - inDate) / DAY_MS));
      const booking = await Booking.create({
        user: req.user.id,
        room: room._id,
        checkIn: inDate,
        checkOut: outDate,
        guests: guestCount,
        nights,
        pricePerNight: room.price,
        totalPrice: nights * room.price,
        note: typeof note === "string" ? note.trim() : "",
        status: "pending",
      });

      const raceConflict = await Booking.findOne({
        _id: { $lt: booking._id },
        room: room._id,
        status: { $ne: "cancelled" },
        checkIn: { $lt: outDate },
        checkOut: { $gt: inDate },
      }).select("checkIn checkOut");

      if (raceConflict) {
        await Booking.deleteOne({ _id: booking._id });
        return sendError(
          res,
          400,
          "Phòng đã có người đặt trong khung giờ này, vui lòng chọn thời gian khác",
          {
            conflict: {
              checkIn: raceConflict.checkIn,
              checkOut: raceConflict.checkOut,
            },
          }
        );
      }

      return sendSuccess(
        res,
        201,
        "Đặt phòng thành công, đơn đang chờ duyệt",
        booking
      );
    });
  } catch (err) {
    return next(err);
  }
};

export const getBookings = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const admin = isAdmin(req.user);
    const filter = {};

    if (!admin) filter.user = req.user.id;
    if (req.query.status) {
      if (!BOOKING_STATUS.includes(req.query.status)) {
        return sendError(
          res,
          400,
          `status không hợp lệ (${BOOKING_STATUS.join(" | ")})`
        );
      }
      filter.status = req.query.status;
    }

    let query = Booking.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("room", ROOM_FIELDS);

    if (admin) {
      query = query.populate("user", USER_FIELDS);
    }

    const [items, total] = await Promise.all([
      query,
      Booking.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, "Lấy danh sách đơn đặt phòng thành công", {
      items,
      pagination: buildPagination(page, limit, total),
    });
  } catch (err) {
    return next(err);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return sendError(res, 400, "ID không hợp lệ");
    }

    const booking = await Booking.findById(req.params.id)
      .populate("room", ROOM_FIELDS)
      .populate("user", USER_FIELDS);

    if (!booking) {
      return sendError(res, 404, "Không tìm thấy đơn đặt phòng");
    }

    if (!isOwner(booking, req.user) && !isAdmin(req.user)) {
      return sendError(res, 403, "Bạn không có quyền xem đơn này");
    }

    return sendSuccess(res, 200, "Lấy chi tiết đơn đặt phòng thành công", booking);
  } catch (err) {
    return next(err);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return sendError(res, 400, "ID không hợp lệ");
    }

    const { status } = req.body || {};
    if (!["confirmed", "cancelled"].includes(status)) {
      return sendError(res, 400, 'status chỉ nhận "confirmed" hoặc "cancelled"');
    }

    const initialBooking = await Booking.findById(req.params.id).select("room");
    if (!initialBooking) {
      return sendError(res, 404, "Không tìm thấy đơn đặt phòng");
    }

    return await withRoomLock(initialBooking.room, async () => {
      const booking = await Booking.findById(req.params.id);
      if (!booking) {
        return sendError(res, 404, "Không tìm thấy đơn đặt phòng");
      }

      const admin = isAdmin(req.user);

      if (!admin) {
        if (!isOwner(booking, req.user)) {
          return sendError(res, 403, "Bạn không có quyền thao tác trên đơn này");
        }
        if (status !== "cancelled") {
          return sendError(
            res,
            403,
            "Bạn chỉ được hủy đơn của mình, không có quyền duyệt đơn"
          );
        }
      }

      if (booking.status === "cancelled") {
        return sendError(res, 400, "Đơn đã bị hủy, không thể thay đổi");
      }
      if (booking.status === status) {
        return sendError(res, 400, `Đơn đã ở trạng thái "${status}"`);
      }
      if (!admin && booking.checkIn <= new Date()) {
        return sendError(res, 400, "Đơn đã hoặc đang diễn ra, không thể hủy");
      }

      if (status === "confirmed") {
        const conflict = await findOverlap(
          booking.room,
          booking.checkIn,
          booking.checkOut,
          booking._id
        );
        if (conflict) {
          return sendError(
            res,
            400,
            "Lịch phòng đã bị trùng, không thể duyệt đơn này"
          );
        }
      }

      if (status === "cancelled") {
        booking.cancelledAt = new Date();
      }

      booking.status = status;
      await booking.save();

      return sendSuccess(
        res,
        200,
        "Cập nhật trạng thái đơn đặt phòng thành công",
        booking
      );
    });
  } catch (err) {
    return next(err);
  }
};

export const getBookingStats = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const groupBy = req.query.groupBy || "month";

    if (!["day", "month"].includes(groupBy)) {
      return sendError(res, 400, 'groupBy chỉ nhận "day" hoặc "month"');
    }

    const range = {};
    if (from) {
      const d = parseVNDate(from, "00:00:00.000");
      if (!d) return sendError(res, 400, "from không đúng định dạng ngày");
      range.$gte = d;
    }
    if (to) {
      const d = parseVNDate(to, "23:59:59.999");
      if (!d) return sendError(res, 400, "to không đúng định dạng ngày");
      range.$lte = d;
    }
    if (range.$gte && range.$lte && range.$gte > range.$lte) {
      return sendError(res, 400, "from phải nhỏ hơn hoặc bằng to");
    }

    const match = { status: "confirmed" };
    if (Object.keys(range).length > 0) {
      match.checkIn = range;
    }

    const format = groupBy === "day" ? "%Y-%m-%d" : "%Y-%m";

    const series = await Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            $dateToString: {
              format,
              date: "$checkIn",
              timezone: "Asia/Ho_Chi_Minh",
            },
          },
          revenue: { $sum: "$totalPrice" },
          bookings: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, period: "$_id", revenue: 1, bookings: 1 } },
    ]);

    const totalRevenue = series.reduce((sum, s) => sum + s.revenue, 0);
    const totalBookings = series.reduce((sum, s) => sum + s.bookings, 0);

    return sendSuccess(res, 200, "Lấy thống kê doanh thu thành công", {
      from: from || null,
      to: to || null,
      groupBy,
      totalRevenue,
      totalBookings,
      series,
    });
  } catch (err) {
    return next(err);
  }
};
