const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  createBooking,
  cancelBooking,
  getUserBookings,
  getAllBookings,
  updatePaymentStatus
} = require('../controllers/bookingController');

router.post('/', protect, createBooking);
router.post('/webhook', updatePaymentStatus);
router.get('/my-bookings', protect, getUserBookings);
router.get('/all', protect, adminOnly, getAllBookings);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;