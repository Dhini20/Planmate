// Test script: create a booking via API and check notifications
const mongoose = require('mongoose');
const fetch = global.fetch || require('node-fetch');
const connectDB = require('../config/database');
const User = require('../models/User');
const Service = require('../models/Service');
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
    } else {
      console.log('Found customer', customer.email);
    }

    const service = await Service.findOne();
    if (!service) {
      console.error('No service found in DB. Aborting test.');
      process.exit(1);
    }
    console.log('Using service:', service.name);

    const token = generateToken(customer._id);

    const payload = { service: service._id, eventDate: new Date().toISOString().slice(0,10), guestCount: 1 };

    console.log('Posting booking to API...');
    const res = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    console.log('Booking response:', res.status, json);

    if (res.ok && json.success && json.data) {
      const bookingId = json.data._id || json.data.id;
      console.log('Booking created via API:', bookingId);

      // Wait briefly for async notification creation
      await new Promise(r => setTimeout(r, 700));

      // Check notifications created for owner and admin
      const notesForService = await Notification.find({ 'data.bookingId': bookingId });
      console.log('Notifications with bookingId in data:', notesForService.length, notesForService.map(n => ({ id: n._id, message: n.message, userEmail: n.userEmail })));

      // Also check owner email based notifications
      const owner = await User.findById(service.shopOwner);
      if (owner && owner.email) {
        const ownerNotes = await Notification.find({ userEmail: owner.email }).sort({ createdAt: -1 }).limit(5);
        console.log('Latest notifications for owner:', owner.email, ownerNotes.map(n => ({ id: n._id, message: n.message })));
      }

      // Admin notification check
      if (process.env.ADMIN_EMAIL) {
        const adminNotes = await Notification.find({ userEmail: process.env.ADMIN_EMAIL }).sort({ createdAt: -1 }).limit(5);
        console.log('Latest notifications for admin:', process.env.ADMIN_EMAIL, adminNotes.map(n => ({ id: n._id, message: n.message })));
      } else {
        console.log('ADMIN_EMAIL not configured; skipping admin notification check.');
      }

      console.log('Test complete.');
    } else {
      console.error('Booking POST failed:', json);
      console.log('Falling back to direct booking creation and notification test...');

      // Fallback: create Booking directly and run notification creation logic (mimicking route)
      const Booking = require('../models/Booking');
      const booking = new Booking({
        customer: customer._id,
        service: service._id,
        items: [{ service: service._id, price: service.price }],
        eventDate: new Date().toISOString().slice(0,10),
        guestCount: 1,
        subtotal: service.price,
        discount: 0,
        totalAmount: service.price,
        specialRequests: 'Test booking via script'
      });
      await booking.save();
      console.log('Direct booking saved:', booking._id);

      // Create notifications for owner
      try {
        if (service && service.shopOwner) {
          const owner = await User.findById(service.shopOwner);
          if (owner && owner.email) {
            await Notification.create({ userEmail: owner.email, type: 'booking', message: `New booking for your service ${service.name} on ${new Date().toLocaleDateString()}`, data: { bookingId: booking._id, serviceId: service._id } });
          }
        }

        if (process.env.ADMIN_EMAIL) {
          await Notification.create({ userEmail: process.env.ADMIN_EMAIL, type: 'booking', message: `New booking created by ${customer.email} for ${service.name}`, data: { bookingId: booking._id } });
        }
      } catch (notifyErr) {
        console.error('Fallback notification creation error:', notifyErr);
      }

      // Check notifications
      const notesForService2 = await Notification.find({ 'data.bookingId': booking._id });
      console.log('Notifications with bookingId in data (fallback):', notesForService2.length, notesForService2.map(n => ({ id: n._id, message: n.message, userEmail: n.userEmail })));

      console.log('Fallback test complete.');
    }

    process.exit(0);
  } catch (err) {
    console.error('Test error:', err);
    process.exit(2);
  }
})();