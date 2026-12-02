const express = require('express');
const router = express.Router();

// Cùng quy ước với roomRoutes của Duy: middleware/auth.js xuất protect và authorize(...roles)
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/bookingController');

const adminOnly = authorize('admin');

// QUAN TRỌNG: "/stats" phải đứng TRƯỚC "/:id", nếu không Express hiểu "stats" là một id
router.get('/stats', protect, adminOnly, ctrl.getBookingStats);

router
  .route('/')
  .post(protect, ctrl.createBooking)
  .get(protect, ctrl.getBookings);

router
  .route('/:id')
  .get(protect, ctrl.getBookingById)
  .patch(protect, ctrl.updateBookingStatus);

module.exports = router;
