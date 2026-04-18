const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    shopName: {
      type: String,
      required: [true, 'Please provide shop name'],
      trim: true,
      maxlength: [100, 'Shop name cannot be more than 100 characters'],
    },

    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Description cannot be more than 500 characters'],
    },

    shopPhotos: [
      {
        type: String,
        trim: true,
      }
    ],

    address: {
      type: String,
      trim: true,
      default: '',
    },

    phone: {
      type: String,
      trim: true,
      default: '',
    },

    openingHours: {
      type: String,
      default: '',
    },

    tags: [
      {
        type: String,
        trim: true,
      }
    ],

    // A quick area field (optional) that can be used for quick checks
    area: {
      type: String,
      trim: true,
      default: ''
    },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },

    rejectionMessage: {
      type: String,
      trim: true,
      default: ''
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Remove empty arrays before saving
shopSchema.pre('save', function (next) {
  if (this.shopPhotos && this.shopPhotos.length === 0) {
    this.shopPhotos = undefined;
  }
  if (this.tags && this.tags.length === 0) {
    this.tags = undefined;
  }
  next();
});

module.exports = mongoose.model('Shop', shopSchema);
