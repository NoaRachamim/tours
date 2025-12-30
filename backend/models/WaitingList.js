const mongoose = require('mongoose');

const waitingListSchema = new mongoose.Schema({
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  spotsRequested: { type: Number, required: true },
  notified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

waitingListSchema.index({ trip: 1, createdAt: 1 });

module.exports = mongoose.model('WaitingList', waitingListSchema);