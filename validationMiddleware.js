const validator = require('validator');

const validateRegisterInput = (req, res, next) => {
  const { fullName, email, password, userType } = req.body;

  // Check if all fields are provided
  if (!fullName || !email || !password || !userType) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required fields: fullName, email, password, userType'
    });
  }

  // Validate email
  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  // Validate password length
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long'
    });
  }

  // Validate user type
  if (!['customer', 'shopOwner'].includes(userType)) {
    return res.status(400).json({
      success: false,
      message: 'User type must be either "customer" or "shopOwner"'
    });
  }

  next();
};

const validateLoginInput = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password'
    });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  next();
};

const validateContactMessage = (req, res, next) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all fields: name, email, message'
    });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  if (message.length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Message must be at least 10 characters long'
    });
  }

  next();
};

module.exports = {
  validateRegisterInput,
  validateLoginInput,
  validateContactMessage
};