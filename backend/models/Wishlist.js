const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  destination: { type: String, required: true },
  votes: { type: Number, default: 1 },
  voters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Wishlist', wishlistSchema);