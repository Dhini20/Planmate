const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

// Register user
const registerUser = async (req, res) => {
  try {
    const { fullName, email, password, userType, contactNumber, address } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address'
      });
    }

    // Create user data object with only provided fields
    const userData = {
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password,
      userType: userType || 'customer'
    };

    // Only add contactNumber if provided and has meaningful content
    if (contactNumber && contactNumber.trim() !== '' && contactNumber.trim() !== '+94') {
      userData.contactNumber = contactNumber.trim();
    }

    // Only add address if provided and has meaningful content
    if (address && address.trim() !== '' && address.trim() !== 'Enter your address') {
      userData.address = address.trim();
    }

    // Create user
    const user = await User.create(userData);

    // Generate token
    const token = generateToken(user._id);

    // Prepare response data
    const userResponse = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      userType: user.userType
    };

    // Only include fields if they exist
    if (user.contactNumber) userResponse.contactNumber = user.contactNumber;
    if (user.address) userResponse.address = user.address;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        token,
        user: userResponse
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error in user registration',
      error: error.message
    });
  }
};

// Login user
const loginUser = async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (userType && user.userType !== userType) {
      return res.status(401).json({
        success: false,
        message: `User is not registered as a ${userType}`
      });
    }

    const token = generateToken(user._id);

    const userResponse = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      userType: user.userType
    };

    if (user.contactNumber) userResponse.contactNumber = user.contactNumber;
    if (user.address) userResponse.address = user.address;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: userResponse
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error in user login',
      error: error.message
    });
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found with this email'
      });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000;

    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    const message = `
      <h2>Password Reset Request</h2>
      <p>You requested for a password reset. Click the link below to reset your password:</p>
      <a href="${resetUrl}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        Reset Password
      </a>
      <p>This reset link is valid for 30 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: 'PlanMate - Password Reset Request',
        message: message
      });

      res.json({
        success: true,
        message: 'Password reset email sent successfully'
      });

    } catch (emailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();

      return res.status(500).json({
        success: false,
        message: 'Email could not be sent'
      });
    }

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error in forgot password',
      error: error.message
    });
  }
};

// Reset password
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Hash the new password explicitly to ensure bcrypt hashing is applied
    const hashedPassword = await bcrypt.hash(password, 12);
    user.password = hashedPassword;
    // Mark that password is already hashed so pre-save doesn't double-hash
    user._passwordAlreadyHashed = true;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    const newToken = generateToken(user._id);

    const userResponse = {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      userType: user.userType
    };

    if (user.contactNumber) userResponse.contactNumber = user.contactNumber;
    if (user.address) userResponse.address = user.address;

    res.json({
      success: true,
      message: 'Password reset successfully',
      data: {
        token: newToken,
        user: userResponse
      }
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error in resetting password',
      error: error.message
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword
};