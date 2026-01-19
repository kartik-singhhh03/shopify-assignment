const mongoose = require('mongoose');

// Shop schema - stores info about each installed shop
const shopSchema = new mongoose.Schema({
  shop: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  installedAt: {
    type: Date,
    default: Date.now,
  },
  message: {
    type: String,
    default: 'Thank you for your order!',
    maxlength: 500,
  },
  accessToken: {
    type: String,
    default: '',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

shopSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Shop', shopSchema);
