const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { login, logout } = require('../controllers/authController');
const { signup, getSignupData } = require('../controllers/signupController');
const { verifyToken } = require('../controllers/authController');
const { executeQuery } = require('../database');

const router = express.Router();

// Validation middleware
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];

const signupValidation = [
  body('fullName')
    .trim()
    .isLength({ min: 2 })
    .withMessage('Full name must be at least 2 characters long'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('country')
    .trim()
    .notEmpty()
    .withMessage('Country is required'),
  body('baseCurrency')
    .trim()
    .isLength({ min: 3, max: 3 })
    .withMessage('Currency code must be 3 characters')
];

// Check validation results
const checkValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Routes
router.post('/login', loginValidation, checkValidation, login);
router.post('/signup', signupValidation, checkValidation, signup);
router.post('/logout', verifyToken, logout);

// Get signup data (countries and currencies)
router.get('/signup-data', getSignupData);

// Protected route to verify token
router.get('/verify', verifyToken, (req, res) => {
  res.json({
    success: true,
    message: 'Token is valid',
    user: req.user
  });
});

// Change password (protected route)
router.post('/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, isFirstLogin } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    // Get user's current password
    const user = await executeQuery(
      'SELECT password, is_first_login FROM users WHERE id = ?',
      [userId]
    );

    if (user.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user[0].password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password and first login status
    await executeQuery(
      `UPDATE users SET 
        password = ?, 
        is_first_login = false,
        last_password_change = NOW(),
        updated_at = NOW()
      WHERE id = ?`,
      [hashedNewPassword, userId]
    );

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (
        user_id, 
        action, 
        details, 
        created_at
      ) VALUES (?, ?, ?, NOW())`,
      [
        userId,
        isFirstLogin ? 'FIRST_LOGIN_PASSWORD_CHANGE' : 'PASSWORD_CHANGE',
        'User changed their password'
      ]
    );

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
});

module.exports = router;
