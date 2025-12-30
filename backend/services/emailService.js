const nodemailer = require('nodemailer');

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
};