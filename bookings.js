const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Package = require('../models/Package');
const auth = require('../middleware/authMiddleware');
const optionalAuth = require('../middleware/optionalAuth');

// Get all bookings for a user (admins can list everything)
const isAdmin = (user) => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail && user && user.email && user.email === adminEmail) return true;
    if (user && user.userType === 'admin') return true;
  } catch (e) {}
  return false;
};

router.get('/', optionalAuth, async (req, res) => {
  try {
    // If the caller is an admin, return all bookings
    if (req.user && isAdmin(req.user)) {
      const bookingsAll = await Booking.find({})
        .populate('customer', 'fullName email phone')
        .populate('service', 'name price category shopOwner images location')
        .populate('package', 'title price shopOwner')
        .sort({ createdAt: -1 });
      return res.json({ success: true, data: bookingsAll });
    }

    // Support dev-preview: allow returning all bookings without auth when explicitly requested
    // only in non-production environments and when adminPreview=true or x-admin-preview header is set
    const adminPreview = (req.query && String(req.query.adminPreview) === 'true') || (req.headers && (req.headers['x-admin-preview'] === '1' || req.headers['x-admin-preview'] === 'true'));
    if (!req.user && adminPreview && process.env.NODE_ENV !== 'production') {
      const bookingsAll = await Booking.find({})
        .populate('customer', 'fullName email phone')
        .populate('service', 'name price category shopOwner images location')
        .populate('package', 'title price shopOwner')
        .sort({ createdAt: -1 });
      return res.json({ success: true, data: bookingsAll });
    }

    let query = {};

    if (req.user && req.user.userType === 'customer') {
      // Customers only get their own bookings
      query.customer = req.user._id;
    } else if (req.user && req.user.userType === 'shopOwner') {
      // Return bookings for services or packages that belong to this shop owner
      // First, collect service and package ids owned by this shop owner
      try {
        const serviceIds = await Service.find({ shopOwner: req.user._id }).select('_id');
        const packageIds = await Package.find({ shopOwner: req.user._id }).select('_id');
        const sIds = serviceIds.map(s => s._id);
        const pIds = packageIds.map(p => p._id);

        if (sIds.length === 0 && pIds.length === 0) {
          // No owned services or packages -> return empty
          return res.json({ success: true, data: [] });
        }

        query = { $or: [ { service: { $in: sIds } }, { package: { $in: pIds } } ] };
      } catch (e) {
        console.error('Error building shopOwner booking query:', e);
        // Fallback to empty
        return res.json({ success: true, data: [] });
      }
    } else {
      // Unknown user types will get nothing (safety)
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const bookings = await Booking.find(query)
      .populate('customer', 'fullName email phone')
      .populate('service', 'name price category shopOwner images location')
      .populate('package', 'title price shopOwner')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Create a booking (supports single service or package)
router.post('/', auth, async (req, res) => {
  try {
    const { service: serviceId, package: packageId, eventDate, guestCount, items = [], specialRequests = '' } = req.body;
    if (!eventDate || !guestCount) return res.status(400).json({ success: false, message: 'eventDate and guestCount required' });

    // Normalize date to day range
    const dayStart = new Date(eventDate);
    dayStart.setHours(0,0,0,0);
    const dayEnd = new Date(eventDate);
    dayEnd.setHours(23,59,59,999);

    // If package booking, expand items from package
    let subtotal = 0;
    const bookingItems = [];

    if (packageId) {
      const pkg = await Package.findById(packageId).populate('services.service');
      if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });

      // Check capacity
      if (pkg.capacity && guestCount > pkg.capacity) return res.status(400).json({ success: false, message: 'Guest count exceeds package capacity' });

      // Check availability for all services in package
      for (const si of pkg.services) {
        const conflicting = await Booking.findOne({ 'items.service': si.service._id, eventDate: { $gte: dayStart, $lte: dayEnd }, status: { $in: ['pending','confirmed'] } });
        if (conflicting) return res.status(400).json({ success: false, message: `Service ${si.service.name} is not available on that date.` });
        bookingItems.push({ service: si.service._id, price: si.price });
        subtotal += si.price;
      }

      const discount = pkg.discountPercent || 0;
      const totalAmount = subtotal - (subtotal * (discount/100));

      const booking = new Booking({
        customer: req.user._id,
        package: pkg._id,
        items: bookingItems,
        eventDate: new Date(eventDate),
        guestCount,
        subtotal,
        discount,
        totalAmount,
        specialRequests
      });

      await booking.save();

      // Notify package owner (if available)
      try {
        const pkgOwner = pkg.shopOwner;
        const owner = pkgOwner ? await User.findById(pkgOwner) : null;
        if (owner && owner.email) {
          await Notification.create({ userEmail: owner.email, type: 'booking', message: `New package booking for ${pkg.title} on ${new Date(eventDate).toLocaleDateString()}`, data: { bookingId: booking._id, packageId: pkg._id } });
          try {
            const io = req.app.get('io');
            if (io && owner._id) {
              io.to(`user:${owner._id}`).emit('notification', { type: 'booking', message: `New package booking for ${pkg.title}`, data: { bookingId: booking._id, packageId: pkg._id } });
              io.to(`user:${owner._id}`).emit('bookingCreated', { bookingId: booking._id, packageId: pkg._id, customerId: req.user._id });
            }
          } catch (e) { console.warn('Socket emit package owner error:', e.message); }
        }
      } catch (e) { /* ignore */ }

      return res.json({ success: true, data: booking });
    }

    // Single service booking
    if (!serviceId) return res.status(400).json({ success: false, message: 'service or package required' });
    const svc = await Service.findById(serviceId);
    if (!svc) return res.status(404).json({ success: false, message: 'Service not found' });

    // capacity check
    if (svc.capacity && guestCount > svc.capacity) return res.status(400).json({ success: false, message: 'Guest count exceeds service capacity' });

    // availability check
    const conflict = await Booking.findOne({ service: svc._id, eventDate: { $gte: dayStart, $lte: dayEnd }, status: { $in: ['pending','confirmed'] } });
    if (conflict) return res.status(400).json({ success: false, message: 'Service not available on that date' });

    subtotal = svc.price;
    const totalAmount = subtotal;

    const booking = new Booking({
      customer: req.user._id,
      service: svc._id,
      items: [{ service: svc._id, price: svc.price }],
      eventDate: new Date(eventDate),
      guestCount,
      subtotal,
      discount: 0,
      totalAmount,
      specialRequests
    });

    await booking.save();

    // Create notifications for shop owner and admin (if configured)
    try {
      const Notification = require('../models/Notification');
      const User = require('../models/User');

      // If single service booking, notify that service's owner
      if (svc && svc.shopOwner) {
        const owner = await User.findById(svc.shopOwner);
        if (owner && owner.email) {
          await Notification.create({ userEmail: owner.email, type: 'booking', message: `New booking for your service ${svc.name} on ${new Date(eventDate).toLocaleDateString()}`, data: { bookingId: booking._id, serviceId: svc._id } });

          // Emit realtime notification to the owner if connected
          try {
            const io = req.app.get('io');
            if (io && owner._id) {
              io.to(`user:${owner._id}`).emit('notification', { type: 'booking', message: `New booking for your service ${svc.name}`, data: { bookingId: booking._id, serviceId: svc._id } });
              io.to(`user:${owner._id}`).emit('bookingCreated', { bookingId: booking._id, serviceId: svc._id, customerId: req.user._id });
            }
          } catch (e) {
            console.warn('Socket emit owner error:', e.message);
          }
        }
      }

      // Notify admin (if configured via ADMIN_EMAIL env var)
      if (process.env.ADMIN_EMAIL) {
        await Notification.create({ userEmail: process.env.ADMIN_EMAIL, type: 'booking', message: `New booking created by ${req.user.email || req.user.fullName || req.user._id} for ${svc ? svc.name : (pkg ? pkg.title : 'unknown')}`, data: { bookingId: booking._id } });

        // Emit realtime notification to admin email room
        try {
          const io = req.app.get('io');
          if (io && process.env.ADMIN_EMAIL) {
            io.to(`userEmail:${process.env.ADMIN_EMAIL}`).emit('notification', { type: 'booking', message: `New booking by ${req.user.email || req.user.fullName}`, data: { bookingId: booking._id } });
            io.emit('bookingCreated', { bookingId: booking._id, serviceId: svc._id, customerId: req.user._id });
          }
        } catch (e) {
          console.warn('Socket emit admin error:', e.message);
        }

        // send email to admin as well
        try {
          const sendEmail = require('../utils/sendEmail');
          await sendEmail({ email: process.env.ADMIN_EMAIL, subject: 'New Booking Created', message: `<p>Booking ID: ${booking._id}</p><p>User: ${req.user.email || req.user.fullName}</p>` });
        } catch (e) {
          console.warn('Failed to send admin email:', e.message);
        }
      }
    } catch (notifyErr) {
      console.error('Notification creation error:', notifyErr);
    }

    return res.json({ success: true, data: booking });
  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Simple availability check for a service or package on a date
router.get('/availability', async (req, res) => {
  try {
    const { serviceId, packageId, date } = req.query;
    if (!date) return res.status(400).json({ success: false, message: 'date required' });

    const dayStart = new Date(date);
    dayStart.setHours(0,0,0,0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23,59,59,999);

    if (packageId) {
      const pkg = await Package.findById(packageId).populate('services.service');
      if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });
      for (const si of pkg.services) {
        const conflicting = await Booking.findOne({ 'items.service': si.service._id, eventDate: { $gte: dayStart, $lte: dayEnd }, status: { $in: ['pending','confirmed'] } });
        if (conflicting) return res.json({ success: true, available: false, reason: `${si.service.name} is booked` });
      }
      return res.json({ success: true, available: true });
    }

    if (serviceId) {
      const conflict = await Booking.findOne({ service: serviceId, eventDate: { $gte: dayStart, $lte: dayEnd }, status: { $in: ['pending','confirmed'] } });
      return res.json({ success: true, available: !Boolean(conflict) });
    }

    return res.status(400).json({ success: false, message: 'serviceId or packageId required' });
  } catch (err) {
    console.error('Availability check error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Cancel a booking (customers can cancel their own bookings while pending/confirmed)
router.patch('/:id/cancel', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const adminPreview = (req.query && String(req.query.adminPreview) === 'true') || (req.headers && (req.headers['x-admin-preview'] === '1' || req.headers['x-admin-preview'] === 'true'));
    const isDevAdmin = adminPreview && process.env.NODE_ENV !== 'production';

    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // If we have a user, enforce cancel permissions; otherwise allow dev adminPreview to cancel
    if (req.user) {
      const isAdminUser = isAdmin(req.user);

      // Customers may cancel their own bookings
      if (req.user.userType === 'customer') {
        if (String(booking.customer) !== String(req.user._id)) return res.status(403).json({ success: false, message: 'Forbidden' });
      } else if (req.user.userType === 'shopOwner') {
        // Shop owners may cancel bookings for their services/packages
        let isOwner = false;
        try {
          if (booking.service) {
            const s = await Service.findById(booking.service).select('shopOwner');
            if (s && String(s.shopOwner) === String(req.user._id)) isOwner = true;
          }
          if (booking.package) {
            const p = await Package.findById(booking.package).select('shopOwner');
            if (p && String(p.shopOwner) === String(req.user._id)) isOwner = true;
          }
        } catch (e) { /* ignore */ }
        if (!isOwner && !isAdminUser) return res.status(403).json({ success: false, message: 'Forbidden' });
      } else if (!isAdminUser) {
        // Other user types cannot cancel
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }
    } else if (!isDevAdmin) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    // Don't allow canceling completed bookings
    if (booking.status === 'completed') return res.status(400).json({ success: false, message: 'Completed bookings cannot be cancelled' });

    // Delete any notifications referencing this booking (shop owner, admin, etc.)
    try {
      const Notification = require('../models/Notification');
      const related = await Notification.find({ 'data.bookingId': booking._id });
      const relatedIds = related.map(n => n._id);
      if (relatedIds.length > 0) {
        await Notification.deleteMany({ 'data.bookingId': booking._id });

        // Emit socket event to inform clients that notifications were deleted
        try {
          const io = req.app.get('io');
          if (io) io.emit('notificationDeleted', { notificationIds: relatedIds, bookingId: id });
        } catch (emitErr) { console.warn('Emit notificationDeleted failed', emitErr.message); }
      }
    } catch (nerr) { console.error('Error removing related notifications:', nerr); }

    // Delete the booking
    await Booking.findByIdAndDelete(id);

    // Emit socket event if io is available
    try {
      const io = req.app.get('io');
      if (io) io.emit('bookingDeleted', { bookingId: id });
    } catch (e) { /* ignore emit errors */ }

    res.json({ success: true, data: { id }, message: 'Booking cancelled and removed' });
  } catch (err) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update booking status (shop owner or admin)
router.patch('/:id/status', optionalAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ success: false, message: 'status required' });
    const allowed = ['pending','confirmed','rejected','completed','cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });

    const booking = await Booking.findById(req.params.id).populate('service package');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const adminPreview = (req.query && String(req.query.adminPreview) === 'true') || (req.headers && (req.headers['x-admin-preview'] === '1' || req.headers['x-admin-preview'] === 'true'));
    const isDevAdmin = adminPreview && process.env.NODE_ENV !== 'production';

    // Admin may change any booking
    const isAdminUser = isAdmin(req.user) || isDevAdmin;
    // Shop owner may change bookings for services/packages they own
    let isOwner = false;
    try {
      if (booking.service && booking.service.shopOwner && String(booking.service.shopOwner) === String(req.user._id)) isOwner = true;
      if (booking.package && booking.package.shopOwner && String(booking.package.shopOwner) === String(req.user._id)) isOwner = true;
    } catch (e) {}

    if (!isAdminUser && !isOwner) return res.status(403).json({ success: false, message: 'Not authorized to update this booking' });

    booking.status = status;
    await booking.save();

    // Notify customer and update/remove admin/customer dashboards based on status
    try {
      const Notification = require('../models/Notification');
      const User = require('../models/User');
      const custId = booking.customer;
      const reason = req.body.reason ? String(req.body.reason).trim() : '';

      // If rejected: send rejection notification to customer and vendor, remove other notifications referencing this booking
      if (status === 'rejected') {
        // Identify vendor(s)
        const vendorIds = [];
        try {
          if (booking.service && booking.service.shopOwner) vendorIds.push(String(booking.service.shopOwner));
          if (booking.package && booking.package.shopOwner) vendorIds.push(String(booking.package.shopOwner));
        } catch (e) { /* ignore */ }

        // Notify customer
        if (custId) {
          const cust = await User.findById(custId);
          if (cust && cust.email) {
            // Create rejection notification for customer
            const rejNote = await Notification.create({ userEmail: cust.email, type: 'booking', message: `Your booking ${booking._id} was rejected${reason ? ': ' + reason : ''}`, data: { bookingId: booking._id, status: 'rejected' } });

            // Emit rejection notification to customer via socket
            try {
              const io = req.app.get('io');
              if (io) {
                io.to(`user:${custId}`).emit('notification', { type: 'booking', message: `Your booking has been rejected${reason ? ': ' + reason : ''}`, data: { bookingId: booking._id, status: 'rejected' } });
                io.to(`user:${custId}`).emit('bookingUpdated', { bookingId: booking._id, status: 'rejected' });
              }
            } catch (e) { console.warn('Socket emit to customer failed', e.message); }

            // Send rejection email to customer
            try {
              const sendEmail = require('../utils/sendEmail');
              await sendEmail({ email: cust.email, subject: 'Booking Rejected', message: `<p>Your booking ${booking._id} was rejected${reason ? ': ' + reason : ''}</p>` });
            } catch (e) { console.warn('Failed to send rejection email:', e.message); }

            // Remove other notifications referencing this booking (e.g., admin/owner booking notices), but keep the rejection note
            try {
              const related = await Notification.find({ 'data.bookingId': booking._id });
              const relatedIds = related.map(n => n._id).filter(id => String(id) !== String(rejNote._id));
              if (relatedIds.length > 0) {
                await Notification.deleteMany({ _id: { $in: relatedIds } });
                // Emit socket event to inform clients that notifications were deleted
                try {
                  const io = req.app.get('io');
                  if (io) io.emit('notificationDeleted', { notificationIds: relatedIds, bookingId: booking._id });
                } catch (emitErr) { console.warn('Emit notificationDeleted failed', emitErr.message); }
              }
            } catch (nerr) { console.error('Error removing related notifications:', nerr); }
          }
        }

        // Notify vendors (shop owners) that the booking was rejected
        try {
          const User = require('../models/User');
          for (const vid of [...new Set(vendorIds)]) {
            try {
              const v = await User.findById(vid);
              if (v && v.email) {
                await Notification.create({ userEmail: v.email, type: 'booking', message: `Booking ${booking._id} was rejected${reason ? ': ' + reason : ''}`, data: { bookingId: booking._id, status: 'rejected' } });
                const io = req.app.get('io');
                if (io) {
                  io.to(`user:${vid}`).emit('notification', { type: 'booking', message: `Booking ${booking._id} was rejected${reason ? ': ' + reason : ''}`, data: { bookingId: booking._id, status: 'rejected' } });
                  io.to(`user:${vid}`).emit('bookingUpdated', { bookingId: booking._id, status: 'rejected' });
                }
              }
            } catch (ve) { console.warn('Failed to notify vendor about rejection', ve.message); }
          }
        } catch (vendErr) { console.warn('Vendor rejection notify error', vendErr.message); }

        // Delete the booking entirely so it is removed from admin/customer/vendor dashboards
        try {
          await Booking.findByIdAndDelete(booking._id);
          try {
            const io = req.app.get('io');
            if (io) {
              io.emit('bookingDeleted', { bookingId: booking._id });
            }
          } catch (e) { console.warn('Emit bookingDeleted failed', e.message); }
        } catch (delErr) { console.error('Failed to delete booking after rejection:', delErr); }

        return res.json({ success: true, message: 'Booking rejected and removed', data: { id: booking._id } });
      }

      // For confirmed/completed/cancelled: notify customer, vendors, and admin; emit bookingUpdated
      if (['confirmed','completed','cancelled'].includes(status)) {
        // Identify vendors
        const vendorIds = [];
        try {
          if (booking.service && booking.service.shopOwner) vendorIds.push(String(booking.service.shopOwner));
          if (booking.package && booking.package.shopOwner) vendorIds.push(String(booking.package.shopOwner));
        } catch (e) { /* ignore */ }

        // Notify customer
        if (custId) {
          const cust = await User.findById(custId);
          if (cust && cust.email) {
            await Notification.create({ userEmail: cust.email, type: 'booking', message: `Your booking ${booking._id} has been ${status}`, data: { bookingId: booking._id, status } });
            try {
              const io = req.app.get('io');
              if (io) io.to(`user:${custId}`).emit('notification', { type: 'booking', message: `Your booking has been ${status}`, data: { bookingId: booking._id, status } });
            } catch (e) { /* ignore */ }

            // Optionally send email for confirm/completed
            if (['confirmed','completed'].includes(status)) {
              try {
                const sendEmail = require('../utils/sendEmail');
                await sendEmail({ email: cust.email, subject: `Booking ${status}`, message: `<p>Your booking ${booking._id} has been ${status}</p>` });
              } catch (e) { console.warn('Failed to send booking status email to customer:', e.message); }
            }
          }
        }

        // Notify vendors (shop owners)
        try {
          const User = require('../models/User');
          for (const vid of [...new Set(vendorIds)]) {
            try {
              const v = await User.findById(vid);
              if (v && v.email) {
                await Notification.create({ userEmail: v.email, type: 'booking', message: `Booking ${booking._id} has been ${status}`, data: { bookingId: booking._id, status } });
                const io = req.app.get('io');
                if (io) {
                  io.to(`user:${vid}`).emit('notification', { type: 'booking', message: `Booking ${booking._id} has been ${status}`, data: { bookingId: booking._id, status } });
                  // Also emit bookingUpdated to vendor room so vendor dashboard may refresh
                  io.to(`user:${vid}`).emit('bookingUpdated', { bookingId: booking._id, status });
                }
              }
            } catch (ve) { console.warn('Failed to notify vendor about booking status change', ve.message); }
          }
        } catch (vendErr) { console.warn('Vendor notify error', vendErr.message); }

        // Notify admin
        if (process.env.ADMIN_EMAIL) {
          try {
            await Notification.create({ userEmail: process.env.ADMIN_EMAIL, type: 'booking', message: `Booking ${booking._id} is now ${status}`, data: { bookingId: booking._id, status } });
            const io = req.app.get('io');
            if (io) {
              io.to(`userEmail:${process.env.ADMIN_EMAIL}`).emit('notification', { type: 'booking', message: `Booking ${booking._id} is now ${status}`, data: { bookingId: booking._id, status } });
              io.emit('bookingUpdated', { bookingId: booking._id, status });
            }
          } catch (e) { console.warn('Failed to notify admin of booking status change', e.message); }
        } else {
          try {
            const io = req.app.get('io');
            if (io) io.emit('bookingUpdated', { bookingId: booking._id, status });
          } catch (e) { /* ignore */ }
        }

        // Emit bookingUpdated specifically to customer as well (targeted)
        try {
          const io = req.app.get('io');
          if (io && custId) io.to(`user:${custId}`).emit('bookingUpdated', { bookingId: booking._id, status });
        } catch (e) { /* ignore */ }
      }

    } catch (e) { console.warn('Notify customer/admin error', e.message); }

    // Return populated booking so clients have full data
    try {
      const populated = await Booking.findById(booking._id).populate('service package customer');
      return res.json({ success: true, message: 'Booking updated', data: populated || booking });
    } catch (e) {
      return res.json({ success: true, message: 'Booking updated', data: booking });
    }
  } catch (err) {
    console.error('Update booking status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;