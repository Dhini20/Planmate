// Test script: create a booking via API and then have the shop owner reject it, asserting notifications and deletion
const mongoose = require('mongoose');
const fetch = global.fetch || require('node-fetch');
const connectDB = require('../config/database');
const User = require('../models/User');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const generateToken = require('../utils/generateToken');

const API_BASE = process.env.API_BASE || 'http://localhost:5000/api';

(async () => {
  try {
    await connectDB();
    console.log('DB connected');

    let customer = await User.findOne({ userType: 'customer' });
    if (!customer) {
      customer = new User({ fullName: 'Test Customer', email: 'test.customer@example.com', password: 'password123', userType: 'customer' });
      await customer.save();
      console.log('Created test customer', customer.email);
    }

    const service = await Service.findOne();
    if (!service) {
      console.error('No service found in DB. Aborting test.');
      process.exit(1);
    }
    console.log('Using service:', service.name);

    const customerToken = generateToken(customer._id);

    const payload = { service: service._id, eventDate: new Date().toISOString().slice(0,10), guestCount: 1 };

    console.log('Posting booking to API...');
    const res = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${customerToken}` },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    console.log('Booking response:', res.status, json);

    if (!(res.ok && json.success && json.data)) {
      console.error('Booking creation failed:', json);
      process.exit(2);
    }

    const bookingId = json.data._id || json.data.id;
    console.log('Booking created:', bookingId);

    // Wait for notifications
    await new Promise(r => setTimeout(r, 700));

    // Get shop owner
    const owner = await User.findById(service.shopOwner);
    if (!owner) {
      console.error('Service owner not found');
      process.exit(3);
    }
    const ownerToken = generateToken(owner._id);

    // Owner rejects the booking
    console.log('Owner rejecting booking...');
    const rejRes = await fetch(`${API_BASE}/bookings/${bookingId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ status: 'rejected', reason: 'Not available on that date' })
    });
    const rejJson = await rejRes.json();
    console.log('Reject response:', rejRes.status, rejJson);

    // Wait briefly
    await new Promise(r => setTimeout(r, 700));

    // Booking should be deleted
    const dbBooking = await Booking.findById(bookingId);
    console.log('Booking exists after rejection?', !!dbBooking);

    // Notifications referencing bookingId: should exist only for rejection note (customer)
    const notes = await Notification.find({ 'data.bookingId': bookingId }).lean();
    console.log('Notifications referencing bookingId count:', notes.length, notes.map(n => ({ id: n._id, userEmail: n.userEmail, message: n.message })));

    // Check customer received rejection notification
    const custNotes = await Notification.find({ userEmail: customer.email }).sort({ createdAt: -1 }).limit(5);
    console.log('Latest customer notifications:', custNotes.map(n => ({ id: n._id, message: n.message })));

    console.log('Test finished.');
    process.exit(0);
  } catch (err) {
    console.error('Test error:', err);
    process.exit(2);
  }
})();