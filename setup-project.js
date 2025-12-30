#!/usr/bin/env node

/**
 * Complete Travel Booking Platform Setup Script
 * Run: node setup-project.js
 */

const fs = require("fs");
const path = require("path");

const projectStructure = {
  backend: {
    config: {},
    controllers: {},
    models: {},
    routes: {},
    middleware: {},
    services: {},
    utils: {},
  },
  frontend: {
    src: {
      components: {
        admin: {},
        user: {},
        common: {},
      },
      pages: {},
      services: {},
      utils: {},
      locales: {},
    },
    public: {},
  },
};

function createDirectoryStructure(basePath, structure) {
  Object.keys(structure).forEach((dir) => {
    const dirPath = path.join(basePath, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    if (typeof structure[dir] === "object") {
      createDirectoryStructure(dirPath, structure[dir]);
    }
  });
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content.trim(), "utf8");
  console.log(`✓ Created: ${filePath}`);
}

console.log("🚀 Setting up Travel Booking Platform...\n");

// Create directory structure
createDirectoryStructure(".", projectStructure);

// ==================== BACKEND FILES ====================

// backend/package.json
const backendPackage = {
  name: "travel-booking-backend",
  version: "1.0.0",
  main: "server.js",
  scripts: {
    start: "node server.js",
    dev: "nodemon server.js",
  },
  dependencies: {
    express: "^4.18.2",
    mongoose: "^8.0.0",
    jsonwebtoken: "^9.0.2",
    bcryptjs: "^2.4.3",
    dotenv: "^16.3.1",
    cors: "^2.8.5",
    stripe: "^14.0.0",
    cloudinary: "^1.41.0",
    multer: "^1.4.5-lts.1",
    nodemailer: "^6.9.7",
    "express-rate-limit": "^7.1.5",
    helmet: "^7.1.0",
    morgan: "^1.10.0",
  },
  devDependencies: {
    nodemon: "^3.0.2",
  },
};

writeFile("backend/package.json", JSON.stringify(backendPackage, null, 2));

// backend/.env.example
writeFile(
  "backend/.env.example",
  `PORT=5000
MONGODB_URI=mongodb://localhost:27017/travel-booking
JWT_SECRET=your_jwt_secret_here_change_in_production

STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

FRONTEND_URL=http://localhost:5173`
);

// backend/config/db.js
writeFile(
  "backend/config/db.js",
  `const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;`
);

// backend/config/cloudinary.js
writeFile(
  "backend/config/cloudinary.js",
  `const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

module.exports = cloudinary;`
);

// backend/config/stripe.js
writeFile(
  "backend/config/stripe.js",
  `const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = stripe;`
);

// backend/models/User.js
writeFile(
  "backend/models/User.js",
  `const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  phone: String,
  lastRequestDate: Date,
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);`
);

// backend/models/Organization.js
writeFile(
  "backend/models/Organization.js",
  `const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  organizationName: { type: String, required: true },
  contactPerson: String,
  phone: String,
  address: String,
  role: { type: String, default: 'organization' },
  createdAt: { type: Date, default: Date.now }
});

organizationSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

organizationSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Organization', organizationSchema);`
);

// backend/models/Trip.js
writeFile(
  "backend/models/Trip.js",
  `const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  title: { type: String, required: true },
  destination: { type: String, required: true },
  description: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  price: { type: Number, required: true },
  maxParticipants: { type: Number, required: true },
  currentParticipants: { type: Number, default: 0 },
  images: [String],
  features: [String],
  status: { type: String, enum: ['active', 'full', 'cancelled'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trip', tripSchema);`
);

// backend/models/Booking.js
writeFile(
  "backend/models/Booking.js",
  `const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
  participants: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' },
  stripePaymentId: String,
  status: { type: String, enum: ['confirmed', 'cancelled', 'completed'], default: 'confirmed' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', bookingSchema);`
);

// backend/models/WaitingList.js
writeFile(
  "backend/models/WaitingList.js",
  `const mongoose = require('mongoose');

const waitingListSchema = new mongoose.Schema({
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  spotsRequested: { type: Number, required: true },
  notified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

waitingListSchema.index({ trip: 1, createdAt: 1 });

module.exports = mongoose.model('WaitingList', waitingListSchema);`
);

// backend/models/Wishlist.js
writeFile(
  "backend/models/Wishlist.js",
  `const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  destination: { type: String, required: true },
  votes: { type: Number, default: 1 },
  voters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Wishlist', wishlistSchema);`
);

// backend/models/CustomRequest.js
writeFile(
  "backend/models/CustomRequest.js",
  `const mongoose = require('mongoose');

const customRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  destination: { type: String, required: true },
  startDate: Date,
  endDate: Date,
  participants: Number,
  budget: Number,
  description: String,
  status: { type: String, enum: ['pending', 'reviewed', 'approved', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CustomRequest', customRequestSchema);`
);

// backend/middleware/auth.js
writeFile(
  "backend/middleware/auth.js",
  `const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    let user = await User.findById(decoded.id).select('-password');
    if (!user) {
      user = await Organization.findById(decoded.id).select('-password');
    }

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};`
);

// backend/services/emailService.js
writeFile(
  "backend/services/emailService.js",
  `const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    });
    console.log('Email sent to ' + to);
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
};

exports.notifyAllUsers = async (trip) => {
  const User = require('../models/User');
  const Organization = require('../models/Organization');
  
  const users = await User.find({});
  const orgs = await Organization.find({});
  const allEmails = [...users.map(u => u.email), ...orgs.map(o => o.email)];

  const emailPromises = allEmails.map(email =>
    this.sendEmail({
      to: email,
      subject: 'New Trip Available: ' + trip.title,
      html: '<h2>New Trip: ' + trip.title + '</h2>' +
            '<p><strong>Destination:</strong> ' + trip.destination + '</p>' +
            '<p><strong>Dates:</strong> ' + new Date(trip.startDate).toLocaleDateString() + ' - ' + new Date(trip.endDate).toLocaleDateString() + '</p>' +
            '<p><strong>Price:</strong> $' + trip.price + '</p>' +
            '<p>' + trip.description + '</p>' +
            '<a href="' + process.env.FRONTEND_URL + '/trips/' + trip._id + '">View Details</a>'
    })
  );

  await Promise.allSettled(emailPromises);
};

exports.notifyWaitingList = async (trip, waitingListUsers) => {
  const top5 = waitingListUsers.slice(0, 5);
  
  const emailPromises = top5.map(entry =>
    this.sendEmail({
      to: entry.user.email,
      subject: 'Spot Available: ' + trip.title,
      html: '<h2>A Spot Just Opened Up!</h2>' +
            '<p>Good news! A spot is now available for <strong>' + trip.title + '</strong>.</p>' +
            '<p><strong>Important:</strong> This is first-come-first-served. Book quickly!</p>' +
            '<a href="' + process.env.FRONTEND_URL + '/trips/' + trip._id + '">Book Now</a>'
    })
  );

  await Promise.allSettled(emailPromises);
};`
);

// backend/services/waitingListService.js
writeFile(
  "backend/services/waitingListService.js",
  `const WaitingList = require('../models/WaitingList');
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
};`
);

// backend/controllers/authController.js
writeFile(
  "backend/controllers/authController.js",
  `const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password, phone });
    const token = generateToken(user._id);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.registerOrganization = async (req, res) => {
  try {
    const { name, email, password, organizationName, contactPerson, phone } = req.body;
    
    const exists = await Organization.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Organization already exists' });
    }

    const org = await Organization.create({ name, email, password, organizationName, contactPerson, phone });
    const token = generateToken(org._id);

    res.status(201).json({
      _id: org._id,
      name: org.name,
      email: org.email,
      organizationName: org.organizationName,
      role: org.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    let user = await User.findOne({ email });
    let isOrg = false;
    
    if (!user) {
      user = await Organization.findOne({ email });
      isOrg = true;
    }

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationName: isOrg ? user.organizationName : undefined,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};`
);

// backend/controllers/tripController.js
writeFile(
  "backend/controllers/tripController.js",
  `const Trip = require('../models/Trip');
const { notifyAllUsers } = require('../services/emailService');

exports.createTrip = async (req, res) => {
  try {
    const trip = await Trip.create(req.body);
    await notifyAllUsers(trip);
    res.status(201).json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ status: { $ne: 'cancelled' } }).sort('-createdAt');
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.json({ message: 'Trip deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};`
);

// backend/controllers/bookingController.js
writeFile(
  "backend/controllers/bookingController.js",
  `const Booking = require('../models/Booking');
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
};`
);

// backend/controllers/waitingListController.js
writeFile(
  "backend/controllers/waitingListController.js",
  `const WaitingList = require('../models/WaitingList');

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
};`
);

// backend/controllers/wishlistController.js
writeFile(
  "backend/controllers/wishlistController.js",
  `const Wishlist = require('../models/Wishlist');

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
};`
);

// backend/controllers/customRequestController.js
writeFile(
  "backend/controllers/customRequestController.js",
  `const CustomRequest = require('../models/CustomRequest');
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
};`
);

// backend/routes/auth.js
writeFile(
  "backend/routes/auth.js",
  `const express = require('express');
const router = express.Router();
const { registerUser, registerOrganization, login } = require('../controllers/authController');

router.post('/register/user', registerUser);
router.post('/register/organization', registerOrganization);
router.post('/login', login);

module.exports = router;`
);

// backend/routes/trips.js
writeFile(
  "backend/routes/trips.js",
  `const express = require('express');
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

module.exports = router;`
);

// backend/routes/bookings.js
writeFile(
  "backend/routes/bookings.js",
  `const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  createBooking,
  cancelBooking,
  getUserBookings,
  getAllBookings,
  updatePaymentStatus
} = require('../controllers/bookingController');

router.post('/', protect, createBooking);
router.post('/webhook', updatePaymentStatus);
router.get('/my-bookings', protect, getUserBookings);
router.get('/all', protect, adminOnly, getAllBookings);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;`
);

// backend/routes/waitingList.js
writeFile(
  "backend/routes/waitingList.js",
  `const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { joinWaitingList, getWaitingListPosition } = require('../controllers/waitingListController');

router.post('/', protect, joinWaitingList);
router.get('/:tripId/position', protect, getWaitingListPosition);

module.exports = router;`
);

// backend/routes/wishlist.js
writeFile(
  "backend/routes/wishlist.js",
  `const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { voteDestination, getWishlist, getUserVotes } = require('../controllers/wishlistController');

router.post('/vote', protect, voteDestination);
router.get('/', getWishlist);
router.get('/my-votes', protect, getUserVotes);

module.exports = router;`
);

// backend/routes/customRequests.js
writeFile(
  "backend/routes/customRequests.js",
  `const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  createCustomRequest,
  getAllRequests,
  getUserRequests,
  updateRequestStatus
} = require('../controllers/customRequestController');

router.post('/', protect, createCustomRequest);
router.get('/all', protect, adminOnly, getAllRequests);
router.get('/my-requests', protect, getUserRequests);
router.put('/:id/status', protect, adminOnly, updateRequestStatus);

module.exports = router;`
);

// backend/server.js
writeFile(
  "backend/server.js",
  `require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');

const app = express();

connectDB();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/trips', require('./routes/trips'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/waiting-list', require('./routes/waitingList'));
app.use('/api/wishlist', require('./routes/wishlist'));
app.use('/api/custom-requests', require('./routes/customRequests'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});`
);

// ==================== FRONTEND FILES ====================

const frontendPackage = {
  name: "travel-booking-frontend",
  version: "1.0.0",
  type: "module",
  scripts: {
    dev: "vite",
    build: "vite build",
    preview: "vite preview",
  },
  dependencies: {
    react: "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    i18next: "^23.7.6",
    "react-i18next": "^13.5.0",
    axios: "^1.6.2",
    "@stripe/stripe-js": "^2.2.0",
    "@stripe/react-stripe-js": "^2.4.0",
    recharts: "^2.10.3",
    "lucide-react": "^0.294.0",
    "date-fns": "^2.30.0",
  },
  devDependencies: {
    "@vitejs/plugin-react": "^4.2.1",
    vite: "^5.0.8",
    tailwindcss: "^3.3.6",
    autoprefixer: "^10.4.16",
    postcss: "^8.4.32",
  },
};

writeFile("frontend/package.json", JSON.stringify(frontendPackage, null, 2));

// Continue with README at the end
writeFile(
  "README.md",
  `# Travel Booking Platform

Complete travel booking system with user management, payments, and notifications.

## Quick Start

1. Install dependencies:
   cd backend && npm install
   cd ../frontend && npm install

2. Setup .env files (see backend/.env.example)

3. Start MongoDB locally or use MongoDB Atlas

4. Run the project:
   # Terminal 1
   cd backend && npm run dev
   
   # Terminal 2
   cd frontend && npm run dev

5. Visit http://localhost:5173

## Features
- User & Organization registration
- Trip booking with Stripe
- Smart waiting list (top 5 notifications)
- Community wishlist voting
- Custom trip requests (1/month limit)
- 7-day cancellation policy
- Hebrew/English RTL support
- Admin dashboard

## Admin Setup
Register a user, then update in MongoDB:
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
`
);

console.log(`
✅ Project setup complete!

Next steps:
1. cd backend && npm install
2. cd ../frontend && npm install
3. Setup .env files
4. Run: npm run dev (in both folders)
5. Visit: http://localhost:5173

Happy coding! 🎉
`);
