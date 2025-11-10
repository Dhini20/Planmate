import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  type: String,
  message: String,
  userEmail: String,
  read: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
