const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  shopOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  services: [
    {
      service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
      price: { type: Number, required: true }
    }
  ],
  price: { type: Number, required: true },
  discountPercent: { type: Number, default: 0 },
  images: [String],
  isPublished: { type: Boolean, default: false },
  eventTypes: [String],
  capacity: { type: Number },
  metadata: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

module.exports = mongoose.model('Package', packageSchema);
