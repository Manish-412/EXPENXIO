const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { 
  executeQuery, 
  logAuditTrail 
} = require('../database');

// Signup controller for creating new enterprises
const signup = async (req, res) => {
  try {
    const { fullName, email, password, country, baseCurrency, personalEmail } = req.body;

    // Input validation
    if (!fullName || !email || !password || !country || !baseCurrency) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if user already exists
    const existingUserQuery = 'SELECT id FROM users WHERE email = ?';
    const existingUser = await executeQuery(existingUserQuery, [email]);
    
    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    // Extract company name from email domain or use a default
    const emailDomain = email.split('@')[1];
    const companyName = fullName.split(' ')[0] + "'s Company"; // Simple company name generation

    try {
      // Start transaction-like operations
      
      // 1. Create the company
      const createCompanyQuery = `
        INSERT INTO companies (name, default_currency, created_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
      `;
      const companyResult = await executeQuery(createCompanyQuery, [companyName, baseCurrency]);
      const companyId = companyResult.insertId;

      // 2. Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      // 3. Create the admin user
      const createUserQuery = `
        INSERT INTO users (
          email, password_hash, name, role, company_id, 
          manager_id, failed_login_attempts, is_locked, created_at
        )
        VALUES (?, ?, ?, 'Admin', ?, NULL, 0, FALSE, CURRENT_TIMESTAMP)
      `;
      const userResult = await executeQuery(createUserQuery, [
        email, hashedPassword, fullName, companyId
      ]);
      const userId = userResult.insertId;

      // 4. Log the signup in audit trail
      await logAuditTrail(userId, 'ACCOUNT_CREATED', `New enterprise account created: ${companyName}`);

      // 5. Generate JWT token for immediate login
      const token = jwt.sign(
        { 
          userId: userId,
          email: email,
          role: 'Admin',
          companyId: companyId
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      // Success response
      res.status(201).json({
        success: true,
        message: 'Enterprise account created successfully',
        token,
        user: {
          id: userId,
          email: email,
          name: fullName,
          role: 'Admin',
          companyId: companyId,
          companyName: companyName,
          defaultCurrency: baseCurrency
        }
      });

    } catch (dbError) {
      console.error('Database error during signup:', dbError);
      
      // If company was created but user creation failed, we should clean up
      // For now, we'll just return an error
      res.status(500).json({
        success: false,
        message: 'Failed to create account. Please try again.'
      });
    }

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get available countries and currencies
const getSignupData = async (req, res) => {
  try {
    const currencies = [
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: '€' },
      { code: 'GBP', name: 'British Pound', symbol: '£' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
      { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr' }
    ];

    const countries = [
      'United States', 'United Kingdom', 'Canada', 'Australia', 
      'Germany', 'France', 'India', 'Japan', 'Switzerland', 
      'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Finland',
      'Spain', 'Italy', 'Brazil', 'Mexico', 'Argentina',
      'South Africa', 'Singapore', 'Hong Kong', 'New Zealand'
    ];

    res.json({
      success: true,
      data: {
        currencies,
        countries
      }
    });
  } catch (error) {
    console.error('Error fetching signup data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch signup data'
    });
  }
};

module.exports = {
  signup,
  getSignupData
};