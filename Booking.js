const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Either `service` (single service) or `package` (bundle) should be provided
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service'
  },
  package: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Package'
  },
  items: [
    {
      service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
      price: Number
    }
  ],
  eventDate: {
    type: Date,
    required: [true, 'Please provide event date']
  },
  guestCount: {
    type: Number,
    required: [true, 'Please provide guest count']
  },
  subtotal: {
    type: Number,
    required: true
  },
  discount: { type: Number, default: 0 },
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  specialRequests: {
    type: String,
    maxlength: [500, 'Special requests cannot be more than 500 characters']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentIntentId: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Booking', bookingSchema);