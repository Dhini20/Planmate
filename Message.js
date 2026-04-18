const mongoose = require('mongoose');
const validator = require('validator');

const messageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    validate: [validator.isEmail, 'Please provide a valid email']
  },
  message: {
    type: String,
    required: [true, 'Please provide your message'],
    maxlength: [1000, 'Message cannot be more than 1000 characters']
  },
  status: {
    type: String,
    enum: ['new', 'read', 'replied'],
    default: 'new'
  },
  reply: {
    message: String,
    repliedAt: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Message', messageSchema);