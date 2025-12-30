const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  createTrip,
  getAllTrips,
  getTrip,
  updateTrip,
  deleteTrip
} = require('../controllers/tripController');

router.get('/', getAllTrips);
router.get('/:id', getTrip);
router.post('/', protect, adminOnly, createTrip);
router.put('/:id', protect, adminOnly, updateTrip);
router.delete('/:id', protect, adminOnly, deleteTrip);

module.exports = router;