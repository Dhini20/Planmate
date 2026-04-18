const Inquiry = require('../models/Inquiry');

// Get all inquiries for a vendor
exports.getInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({ shopOwner: req.user._id })
      .populate('serviceId', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: inquiries
    });
  } catch (error) {
    console.error('Error fetching inquiries:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching inquiries'
    });
  }
};

// Get single inquiry
exports.getInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id).lean();
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // Check ownership
    if (inquiry.shopOwner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    res.json({
      success: true,
      data: inquiry
    });
  } catch (error) {
    console.error('Error fetching inquiry:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching inquiry'
    });
  }
};

// Create new inquiry (customer submits)
exports.createInquiry = async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      serviceType,
      serviceId,
      eventType,
      guestCount,
      preferredDate,
      budget,
      message,
      shopOwnerId
    } = req.body;

    if (!customerName || !customerEmail || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required'
      });
    }

    const newInquiry = new Inquiry({
      customerName,
      customerEmail,
      customerPhone: customerPhone || '',
      serviceType: serviceType || '',
      serviceId: serviceId || null,
      eventType: eventType || '',
      guestCount: guestCount || 0,
      preferredDate: preferredDate ? new Date(preferredDate) : null,
      budget: budget || 0,
      message,
      shopOwner: shopOwnerId,
      status: 'pending'
    });

    await newInquiry.save();

    res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully',
      data: newInquiry
    });
  } catch (error) {
    console.error('Error creating inquiry:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating inquiry'
    });
  }
};

// Update inquiry status
exports.updateInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // Check ownership
    if (inquiry.shopOwner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    inquiry.status = status || 'replied';
    await inquiry.save();

    res.json({
      success: true,
      message: 'Status updated successfully',
      data: inquiry
    });
  } catch (error) {
    console.error('Error updating inquiry status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating status'
    });
  }
};

// Send reply to inquiry
exports.replyToInquiry = async (req, res) => {
  try {
    const { reply } = req.body;

    if (!reply || !reply.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Reply message is required'
      });
    }

    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // Check ownership
    if (inquiry.shopOwner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    inquiry.response = reply;
    inquiry.status = 'replied';
    inquiry.respondedAt = new Date();
    await inquiry.save();

    res.json({
      success: true,
      message: 'Reply sent successfully',
      data: inquiry
    });
  } catch (error) {
    console.error('Error replying to inquiry:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while replying to inquiry'
    });
  }
};

// Delete inquiry
exports.deleteInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // Check ownership
    if (inquiry.shopOwner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await inquiry.deleteOne();

    res.json({
      success: true,
      message: 'Inquiry deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting inquiry:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting inquiry'
    });
  }
};
