const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'fallback-secret-key', {
    expiresIn: '30d',
  });
};

// Register User
router.post('/register', async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      userType,
      contactNumber,
      address,
      profileImage,
    } = req.body;

    // Validate required fields
    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and password are required',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    // Create and save new user
    const user = new User({
      fullName,
      email,
      password,
      userType: userType || 'customer',
      contactNumber,
      address,
      profileImage,
    });

    await user.save();

    // Generate JWT
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          userType: user.userType,
          contactNumber: user.contactNumber,
          address: user.address,
          profileImage: user.profileImage,
        },
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
    });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    // Check user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Optional userType check
    if (userType && user.userType !== userType) {
      return res.status(400).json({
        success: false,
        message: `This account is not registered as a ${userType}`,
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          userType: user.userType,
          contactNumber: user.contactNumber,
          address: user.address,
          profileImage: user.profileImage,
        },
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
    });
  }
});

// Forgot Password - Generate and send reset token
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      // For security, don't reveal if email exists or not
      return res.json({
        success: true,
        message: 'If an account with that email exists, a reset link has been sent',
        resetToken: 'demo_reset_token_' + crypto.randomBytes(20).toString('hex') // Demo token
      });
    }

    // Generate reset token using the method from your User model
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    // In a real application, you would send an email here with the resetToken
    console.log(`Password reset token for ${email}: ${resetToken}`);
    console.log(`Reset token expires at: ${new Date(user.resetPasswordExpire)}`);

    res.json({
      success: true,
      message: 'If an account with that email exists, a reset link has been sent',
      resetToken: resetToken // For demo purposes, returning token directly
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset request',
    });
  }
});

// Reset Password - Actually update the password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;

    // Validate input
    if (!email || !token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, token, and new password are required',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    // Hash the token to compare with stored hashed token
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Find user by email and valid reset token (using resetPasswordExpire from your model)
    const user = await User.findOne({
      email: email,
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() } // Check if token hasn't expired
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token',
      });
    }

    // Update password
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    
    await user.save();

    console.log(`Password reset successful for user: ${email}`);

    res.json({
      success: true,
      message: 'Password reset successfully! You can now login with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset',
    });
  }
});

// Demo reset password endpoint (for testing without email)
router.post('/demo-reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email and new password are required',
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Update password directly (for demo/testing purposes)
    user.password = newPassword;
    await user.save();

    console.log(`Demo password reset successful for user: ${email}`);

    res.json({
      success: true,
      message: 'Password reset successfully for demo! You can now login with your new password.',
    });
  } catch (error) {
    console.error('Demo reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during demo password reset',
    });
  }
});

// Forgot-reset (no token) - convenience endpoint to reset password by email
// NOTE: This is insecure for production. Use only for demo/admin scenarios.
router.post('/forgot-reset', async (req, res) => {
  try {
    console.log('Received forgot-reset request with body:', req.body);
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      console.log('Missing required fields');
      return res.status(400).json({ success: false, message: 'Email and both password fields are required' });
    }

    if (newPassword.length < 6) {
      console.log('Password too short');
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    if (newPassword !== confirmPassword) {
      console.log('Passwords do not match');
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    console.log('Looking for user with email:', email);
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      console.log('User not found for email:', email);
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    console.log('Found user, updating password');
    user.password = newPassword;
    await user.save();

    console.log(`Forgot-reset successful for ${email}`);
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Forgot-reset error:', error);
    res.status(500).json({ success: false, message: 'Server error during password reset: ' + error.message });
  }
});

// Change password for authenticated users
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
    }

    // Load user with password
    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect' });

    // Prevent reusing same password
    if (await user.comparePassword(newPassword)) {
      return res.status(400).json({ success: false, message: 'New password must be different from the current password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Server error while changing password' });
  }
});

module.exports = router;