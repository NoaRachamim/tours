const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  createCustomRequest,
  getAllRequests,
  getUserRequests,
  updateRequestStatus
} = require('../controllers/customRequestController');

router.post('/', protect, createCustomRequest);
router.get('/all', protect, adminOnly, getAllRequests);
router.get('/my-requests', protect, getUserRequests);
router.put('/:id/status', protect, adminOnly, updateRequestStatus);

module.exports = router;