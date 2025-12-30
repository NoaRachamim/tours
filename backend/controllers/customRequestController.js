const CustomRequest = require('../models/CustomRequest');
const User = require('../models/User');

exports.createCustomRequest = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.lastRequestDate) {
      const daysSinceLastRequest = (new Date() - new Date(user.lastRequestDate)) / (1000 * 60 * 60 * 24);
      if (daysSinceLastRequest < 30) {
        return res.status(429).json({ 
          message: 'You can only submit one request per month',
          nextAllowedDate: new Date(user.lastRequestDate.getTime() + 30 * 24 * 60 * 60 * 1000)
        });
      }
    }

    const request = await CustomRequest.create({
      ...req.body,
      user: req.user._id
    });

    user.lastRequestDate = new Date();
    await user.save();

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const requests = await CustomRequest.find().populate('user').sort('-createdAt');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserRequests = async (req, res) => {
  try {
    const requests = await CustomRequest.find({ user: req.user._id }).sort('-createdAt');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const request = await CustomRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};