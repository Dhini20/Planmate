const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide service name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide service description']
  },
  price: {
    type: Number,
    required: [true, 'Please provide service price']
  },
  category: {
    type: String,
    required: [true, 'Please provide service category'],
    enum: ['venue', 'catering', 'decoration', 'photography', 'entertainment', 'other']
  },
  shopOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  images: [{
    type: String
  }],
  location: {
    type: String,
    required: [true, 'Please provide service location']
  },
  // Human-friendly capacity (duplicate of maxGuests for clarity)
  capacity: {
    type: Number,
    default: null
  },
  // Maximum guests / capacity (legacy/internal)
  maxGuests: {
    type: Number,
    default: null
  },
  // Duration (string e.g., '4 hours', 'Full day')
  duration: {
    type: String,
    default: ''
  },
  // Items included with the service (array of strings)
  included: [{
    type: String
  }],
  // Points / highlights
  points: [{
    type: String
  }],
  // Linked offers (array of Offer IDs)
  linkedOffers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer'
  }],
  // Availability window
  availabilityStart: {
    type: Date
  },
  availabilityEnd: {
    type: Date
  },
  // Event types this service supports (e.g., Wedding, Birthday)
  eventTypes: [{
    type: String
  }],

  isAvailable: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);