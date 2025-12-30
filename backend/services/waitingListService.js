const WaitingList = require('../models/WaitingList');
const { notifyWaitingList } = require('./emailService');

exports.processWaitingList = async (trip) => {
  const waitingList = await WaitingList.find({ trip: trip._id, notified: false })
    .populate('user')
    .sort({ createdAt: 1 });

  if (waitingList.length > 0) {
    await notifyWaitingList(trip, waitingList);
    
    const top5Ids = waitingList.slice(0, 5).map(w => w._id);
    await WaitingList.updateMany(
      { _id: { $in: top5Ids } },
      { notified: true }
    );
  }
};