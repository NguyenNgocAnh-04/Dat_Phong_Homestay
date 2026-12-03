import { sendError } from "../utils/response.js";

export const notFound = (req, res) => {
  return sendError(res, 404, `Không tìm thấy đường dẫn: ${req.originalUrl}`);
};

export const errorMiddleware = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Lỗi hệ thống máy chủ";

  if (err.name === "CastError") {
    statusCode = 400;
    message = "ID không hợp lệ";
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Dữ liệu đã tồn tại trên hệ thống";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token không hợp lệ hoặc đã hết hạn";
  }

  if (statusCode >= 500) {
    console.error("[errorMiddleware]", err);
  }

  return sendError(res, statusCode, message);
};
