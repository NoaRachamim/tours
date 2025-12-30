const Booking = require('../models/Booking');
const Trip = require('../models/Trip');
const stripe = require('../config/stripe');
const { processWaitingList } = require('../services/waitingListService');

exports.createBooking = async (req, res) => {
  try {
    const { tripId, participants } = req.body;
    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.currentParticipants + participants > trip.maxParticipants) {
      return res.status(400).json({ message: 'Not enough spots available' });
    }

    const daysUntilTrip = (new Date(trip.startDate) - new Date()) / (1000 * 60 * 60 * 24);
    if (daysUntilTrip < 7) {
      return res.status(400).json({ message: 'Cannot book trips starting within 7 days' });
    }

    const totalPrice = trip.price * participants;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalPrice * 100),
      currency: 'usd',
      metadata: { tripId: trip._id.toString(), userId: req.user._id.toString() }
    });

    const booking = await Booking.create({
      trip: tripId,
      user: req.user.role === 'user' ? req.user._id : null,
      organization: req.user.role === 'organization' ? req.user._id : null,
      participants,
      totalPrice,
      stripePaymentId: paymentIntent.id
    });

    trip.currentParticipants += participants;
    if (trip.currentParticipants >= trip.maxParticipants) {
      trip.status = 'full';
    }
    await trip.save();

    res.status(201).json({
      booking,
      clientSecret: paymentIntent.client_secret
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('trip');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const isOwner = booking.user?.toString() === req.user._id.toString() || 
                    booking.organization?.toString() === req.user._id.toString();
    
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const daysUntilTrip = (new Date(booking.trip.startDate) - new Date()) / (1000 * 60 * 60 * 24);
    if (daysUntilTrip < 7) {
      return res.status(400).json({ message: 'Cannot cancel within 7 days of trip start' });
    }

    booking.status = 'cancelled';
    await booking.save();

    const trip = await Trip.findById(booking.trip._id);
    trip.currentParticipants -= booking.participants;
    trip.status = 'active';
    await trip.save();

    await processWaitingList(trip);

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserBookings = async (req, res) => {
  try {
    const query = req.user.role === 'user' 
      ? { user: req.user._id }
      : { organization: req.user._id };
      
    const bookings = await Booking.find(query).populate('trip').sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('trip')
      .populate('user')
      .populate('organization')
      .sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paymentIntentId, status } = req.body;
    
    const booking = await Booking.findOne({ stripePaymentId: paymentIntentId });
    if (booking) {
      booking.paymentStatus = status;
      await booking.save();
    }

    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};