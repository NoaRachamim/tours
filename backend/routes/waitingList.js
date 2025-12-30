const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { joinWaitingList, getWaitingListPosition } = require('../controllers/waitingListController');

router.post('/', protect, joinWaitingList);
router.get('/:tripId/position', protect, getWaitingListPosition);

module.exports = router;