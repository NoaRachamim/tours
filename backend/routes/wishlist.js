const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { voteDestination, getWishlist, getUserVotes } = require('../controllers/wishlistController');

router.post('/vote', protect, voteDestination);
router.get('/', getWishlist);
router.get('/my-votes', protect, getUserVotes);

module.exports = router;