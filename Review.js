const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
	customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
	customerName: { type: String, required: true },
	customerEmail: { type: String },
	shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop' },
	rating: { type: Number, required: true, min: 1, max: 5 },
	comment: { type: String, required: true },
	serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
	shopOwner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
	response: { type: String },
	visible: { type: Boolean, default: true },
	images: { type: [String], default: [] },
	wouldRecommend: { type: Boolean, default: true },
	createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Review', reviewSchema);
