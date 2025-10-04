const express = require('express');
const bcrypt = require('bcryptjs');
const { executeQuery } = require('../database');
const { authenticateToken, requireRole } = require('../utils/auth');
const { sendPasswordEmail } = require('../utils/emailService');
const { generatePassword } = require('../utils/passwordGenerator');
const router = express.Router();

// Middleware to verify admin access
const requireAdmin = requireRole(['Admin', 'Manager']);

// Create new user (Admin only)
router.post('/create-user', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { 
      firstName, 
      lastName, 
      email, 
      password,
      role, 
      department,
      employeeId,
      managerId
    } = req.body;

    // Create full name from firstName and lastName
    const fullName = `${firstName} ${lastName}`.trim();

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name, email, password, and role are required'
      });
    }

    // Validate role-specific required fields
    if (role === 'Employee' && !employeeId) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID is required for Employee role'
      });
    }

    if (role === 'Manager' && !managerId) {
      return res.status(400).json({
        success: false,
        message: 'Manager ID is required for Manager role'
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if user already exists
    const existingUser = await executeQuery(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Check for duplicate employee_id if provided
    if (employeeId) {
      const existingEmployee = await executeQuery(
        'SELECT id FROM users WHERE employee_id = ?',
        [employeeId]
      );
      
      if (existingEmployee.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Employee ID already exists'
        });
      }
    }

    // Check for duplicate manager_id if provided
    if (managerId) {
      const existingManager = await executeQuery(
        'SELECT id FROM users WHERE manager_id = ?',
        [managerId]
      );
      
      if (existingManager.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Manager ID already exists'
        });
      }
    }

    // Hash the provided password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Get company ID from the admin user
    const adminUser = await executeQuery(
      'SELECT company_id FROM users WHERE id = ?',
      [req.user.id]
    );

    if (adminUser.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Admin user not found'
      });
    }

    const companyId = adminUser[0].company_id;

    // Create user
    const result = await executeQuery(
      `INSERT INTO users (
        email, 
        password, 
        name, 
        role, 
        company_id,
        employee_id,
        manager_id,
        department,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        email.toLowerCase(),
        hashedPassword,
        fullName,
        role,
        companyId,
        role === 'Employee' ? employeeId : null,
        role === 'Manager' ? managerId : null,
        department || null
      ]
    );

    // Log the action
    const idInfo = role === 'Employee' ? ` (Employee ID: ${employeeId})` : 
                   role === 'Manager' ? ` (Manager ID: ${managerId})` : '';
    
    await executeQuery(
      `INSERT INTO audit_logs (
        user_id, 
        action, 
        details, 
        created_at
      ) VALUES (?, ?, ?, NOW())`,
      [
        req.user.id,
        'CREATE_USER',
        `Created user: ${firstName} ${lastName} (${email}) with role: ${role}${idInfo}`
      ]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      userId: result.insertId
    });

  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user'
    });
  }
});

// Get all users (Admin only)
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get company ID from the admin user
    const adminUser = await executeQuery(
      'SELECT company_id FROM users WHERE id = ?',
      [req.user.id]
    );

    if (adminUser.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Admin user not found'
      });
    }

    const companyId = adminUser[0].company_id;

    // Get all users from the same company (including admin for complete count)
    const users = await executeQuery(
      `SELECT 
        id,
        name,
        email,
        role,
        department,
        employee_id,
        manager_id,
        last_login_at as last_login,
        created_at,
        CASE WHEN is_locked = 1 THEN 0 ELSE 1 END as is_active
      FROM users 
      WHERE company_id = ?
      ORDER BY created_at DESC`,
      [companyId] // Include all users including the admin
    );

    res.json({
      success: true,
      users
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users'
    });
  }
});

// Update user (Admin only)
router.put('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      firstName, 
      lastName, 
      email, 
      role, 
      department,
      isActive 
    } = req.body;

    // Get company ID from the admin user
    const adminUser = await executeQuery(
      'SELECT company_id FROM users WHERE id = ?',
      [req.user.id]
    );

    if (adminUser.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Admin user not found'
      });
    }

    const companyId = adminUser[0].company_id;

    // Check if user exists and belongs to the same company
    const existingUser = await executeQuery(
      'SELECT id FROM users WHERE id = ? AND company_id = ?',
      [id, companyId]
    );

    if (existingUser.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update user
    await executeQuery(
      `UPDATE users SET 
        first_name = ?, 
        last_name = ?, 
        email = ?, 
        role = ?, 
        department = ?,
        is_active = ?,
        updated_at = NOW()
      WHERE id = ? AND company_id = ?`,
      [
        firstName,
        lastName,
        email.toLowerCase(),
        role,
        department || null,
        isActive !== undefined ? isActive : true,
        id,
        companyId
      ]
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
        req.user.id,
        'UPDATE_USER',
        `Updated user: ${firstName} ${lastName} (${email})`
      ]
    );

    res.json({
      success: true,
      message: 'User updated successfully'
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    });
  }
});

// Reset user password (Admin only)
router.post('/users/:id/reset-password', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Get company ID from the admin user
    const adminUser = await executeQuery(
      'SELECT company_id FROM users WHERE id = ?',
      [req.user.id]
    );

    if (adminUser.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Admin user not found'
      });
    }

    const companyId = adminUser[0].company_id;

    // Get user details
    const user = await executeQuery(
      'SELECT first_name, last_name, email FROM users WHERE id = ? AND company_id = ?',
      [id, companyId]
    );

    if (user.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { first_name, email } = user[0];

    // Generate new password
    const newPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password and set first login flag
    await executeQuery(
      `UPDATE users SET 
        password = ?, 
        is_first_login = true,
        updated_at = NOW()
      WHERE id = ? AND company_id = ?`,
      [hashedPassword, id, companyId]
    );

    // Send new password email
    try {
      await sendPasswordEmail(email, first_name, newPassword);
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError);
    }

    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (
        user_id, 
        action, 
        details, 
        created_at
      ) VALUES (?, ?, ?, NOW())`,
      [
        req.user.id,
        'RESET_PASSWORD',
        `Reset password for user: ${first_name} (${email})`
      ]
    );

    res.json({
      success: true,
      message: 'Password reset successfully'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password'
    });
  }
});

module.exports = router;
