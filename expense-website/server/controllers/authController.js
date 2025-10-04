const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { 
  getUserByEmail, 
  updateLoginAttempts, 
  updateLastLogin, 
  logAuditTrail 
} = require('../database');

const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5;
const LOCKOUT_DURATION = parseInt(process.env.LOCKOUT_DURATION) || 900000; // 15 minutes

// Login controller
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Input validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Get user from database
    const user = await getUserByEmail(email);
    
    if (!user) {
      // Log failed login attempt for non-existent user
      await logAuditTrail(null, 'LOGIN_FAILED', `Failed login attempt for non-existent email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if account is locked
    if (user.is_locked) {
      await logAuditTrail(user.id, 'LOGIN_BLOCKED', 'Login attempt on locked account');
      return res.status(423).json({
        success: false,
        message: 'Account is locked due to too many failed login attempts. Please contact administrator.'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // Increment failed login attempts
      const newAttempts = user.failed_login_attempts + 1;
      const shouldLock = newAttempts >= MAX_LOGIN_ATTEMPTS;

      await updateLoginAttempts(user.id, newAttempts, shouldLock);
      
      // Log failed login attempt
      await logAuditTrail(user.id, 'LOGIN_FAILED', `Failed login attempt ${newAttempts}/${MAX_LOGIN_ATTEMPTS}`);

      const remainingAttempts = MAX_LOGIN_ATTEMPTS - newAttempts;
      
      return res.status(401).json({
        success: false,
        message: shouldLock 
          ? 'Account locked due to too many failed login attempts.'
          : `Invalid email or password. ${remainingAttempts} attempts remaining.`
      });
    }

    // Successful login - generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        role: user.role,
        companyId: user.company_id
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Update last login and reset failed attempts
    await updateLastLogin(user.id);
    
    // Log successful login
    await logAuditTrail(user.id, 'LOGIN_SUCCESS', 'User logged in successfully');

    // Return success response (excluding sensitive data)
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        companyId: user.company_id,
        companyName: user.company_name,
        defaultCurrency: user.default_currency
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Logout controller
const logout = async (req, res) => {
  try {
    const userId = req.user?.userId;
    
    if (userId) {
      await logAuditTrail(userId, 'LOGOUT', 'User logged out');
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Verify token middleware
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

module.exports = {
  login,
  logout,
  verifyToken
};