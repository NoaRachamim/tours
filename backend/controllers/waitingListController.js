const WaitingList = require('../models/WaitingList');

exports.joinWaitingList = async (req, res) => {
  try {
    const { tripId, spotsRequested } = req.body;

    const exists = await WaitingList.findOne({ trip: tripId, user: req.user._id });
    if (exists) {
      return res.status(400).json({ message: 'Already on waiting list' });
    }

    const entry = await WaitingList.create({
      trip: tripId,
      user: req.user._id,
      spotsRequested
    });

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getWaitingListPosition = async (req, res) => {
  try {
    const { tripId } = req.params;
    
    const waitingList = await WaitingList.find({ trip: tripId }).sort('createdAt');
    const userEntry = waitingList.findIndex(entry => entry.user.toString() === req.user._id.toString());
    
    res.json({
      position: userEntry >= 0 ? userEntry + 1 : null,
      total: waitingList.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};