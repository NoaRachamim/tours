const Wishlist = require('../models/Wishlist');

exports.voteDestination = async (req, res) => {
  try {
    const { destination } = req.body;
    
    let wishlist = await Wishlist.findOne({ destination: { $regex: new RegExp('^' + destination + '$', 'i') } });
    
    if (wishlist) {
      if (wishlist.voters.includes(req.user._id)) {
        return res.status(400).json({ message: 'Already voted for this destination' });
      }
      
      wishlist.votes += 1;
      wishlist.voters.push(req.user._id);
      await wishlist.save();
    } else {
      wishlist = await Wishlist.create({
        destination,
        votes: 1,
        voters: [req.user._id]
      });
    }

    res.status(201).json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.find().sort('-votes');
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserVotes = async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ voters: req.user._id });
    res.json(wishlist.map(w => w.destination));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};