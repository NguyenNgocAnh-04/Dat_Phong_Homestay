// Chuẩn JSON trả về của cả nhóm: { success, message, data }
exports.sendSuccess = (res, status, message, data = null) =>
  res.status(status).json({ success: true, message, data });

exports.sendError = (res, status, message, data = null) =>
  res.status(status).json({ success: false, message, data });
