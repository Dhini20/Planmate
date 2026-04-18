const mongoose = require('mongoose');

const OfferSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  originalPrice: { type: Number, default: 0 },
  discountedPrice: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  validFrom: { type: Date, default: Date.now },
  validUntil: { type: Date },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
  eventTypes: { type: [String], default: [] },
  offerImage: { type: String, default: '' },
  shopOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active','paused','expired'], default: 'active' },
  usageCount: { type: Number, default: 0 },
  maxUsage: { type: Number, default: 100 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Offer', OfferSchema);
