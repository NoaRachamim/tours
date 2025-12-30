const jwt = require('jsonwebtoken');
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
};