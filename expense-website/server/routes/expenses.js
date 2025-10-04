const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { executeQuery } = require('../database');
const { authenticateToken } = require('../utils/auth');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads/receipts');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'receipt-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    // Allow images and PDFs
    const allowedTypes = /jpeg|jpg|png|gif|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, JPG, PNG, GIF) and PDF files are allowed'));
    }
  }
});

// Create new expense (Employee only)
router.post('/submit', authenticateToken, upload.single('receipt'), async (req, res) => {
  try {
    const { 
      amount, 
      category, 
      description, 
      expense_date, 
      merchant, 
      project, 
      payment_method, 
      tags,
      notes 
    } = req.body;
    const employee_id = req.user.id;
    
    // Validate required fields
    if (!amount || !category || !description || !expense_date) {
      return res.status(400).json({
        success: false,
        message: 'Amount, category, description, and expense date are required'
      });
    }
    
    // Validate amount
    const expenseAmount = parseFloat(amount);
    if (isNaN(expenseAmount) || expenseAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a valid positive number'
      });
    }
    
    // Get employee's company currency
    const employeeResult = await executeQuery(
      `SELECT u.company_id, c.default_currency 
       FROM users u 
       JOIN companies c ON u.company_id = c.id 
       WHERE u.id = ?`,
      [employee_id]
    );
    
    if (employeeResult.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Employee not found'
      });
    }
    
    const { company_id, default_currency } = employeeResult[0];
    
    // Handle file upload
    let receiptUrl = null;
    if (req.file) {
      receiptUrl = `/uploads/receipts/${req.file.filename}`;
    }
    
    // Parse tags if provided
    let tagsString = null;
    if (tags) {
      try {
        const tagsArray = Array.isArray(tags) ? tags : JSON.parse(tags);
        tagsString = Array.isArray(tagsArray) ? tagsArray.join(', ') : tags;
      } catch (e) {
        tagsString = tags;
      }
    }
    
    // Create expense record with all fields
    const result = await executeQuery(
      `INSERT INTO expenses (
        employee_id,
        amount,
        currency,
        category,
        description,
        expense_date,
        status,
        receipt_url,
        merchant,
        project,
        payment_method,
        tags,
        notes,
        manager_status,
        finance_status,
        director_status,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?, ?, 'pending', 'pending', 'pending', NOW())`,
      [
        employee_id,
        expenseAmount,
        default_currency,
        category,
        description,
        expense_date,
        receiptUrl,
        merchant || null,
        project || null,
        payment_method || 'Credit Card',
        tagsString,
        notes || null
      ]
    );
    
    const expenseId = result.insertId;
    
    // Log the action
    await executeQuery(
      `INSERT INTO audit_logs (
        user_id, 
        action, 
        details, 
        created_at
      ) VALUES (?, ?, ?, NOW())`,
      [
        employee_id,
        'EXPENSE_SUBMITTED',
        `Submitted expense: ${category} - $${expenseAmount} (${description})`
      ]
    );
    
    res.status(201).json({
      success: true,
      message: 'Expense submitted successfully',
      expense: {
        id: expenseId,
        amount: expenseAmount,
        currency: default_currency,
        category,
        description,
        expense_date,
        status: 'Pending',
        receipt_url: receiptUrl
      }
    });
    
  } catch (error) {
    console.error('Submit expense error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit expense'
    });
  }
});

// Get employee's expenses
router.get('/my-expenses', authenticateToken, async (req, res) => {
  try {
    const employee_id = req.user.id;
    
    const expenses = await executeQuery(
      `SELECT 
        id,
        amount,
        currency,
        category,
        description,
        expense_date,
        status,
        receipt_url,
        created_at
      FROM expenses 
      WHERE employee_id = ?
      ORDER BY created_at DESC`,
      [employee_id]
    );
    
    res.json({
      success: true,
      expenses
    });
    
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load expenses'
    });
  }
});

// Get all expenses for admin (company-wide)
router.get('/company-expenses', authenticateToken, async (req, res) => {
  try {
    const admin_user = req.user;
    
    // Check if user is admin or manager
    if (!['Admin', 'Manager'].includes(admin_user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin or Manager role required.'
      });
    }
    
    const expenses = await executeQuery(
      `SELECT 
        e.id,
        e.amount,
        e.currency,
        e.category,
        e.description,
        e.expense_date,
        e.status,
        e.receipt_url,
        e.created_at,
        u.name as employee_name,
        u.email as employee_email
      FROM expenses e
      JOIN users u ON e.employee_id = u.id
      WHERE u.company_id = ?
      ORDER BY e.created_at DESC`,
      [admin_user.company_id]
    );
    
    res.json({
      success: true,
      expenses
    });
    
  } catch (error) {
    console.error('Get company expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load company expenses'
    });
  }
});

// Update expense status (Admin/Manager only)
router.put('/:expenseId/status', authenticateToken, async (req, res) => {
  try {
    const { expenseId } = req.params;
    const { status, comments } = req.body;
    const admin_user = req.user;
    
    // Check if user is admin or manager
    if (!['Admin', 'Manager'].includes(admin_user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin or Manager role required.'
      });
    }
    
    // Validate status
    const validStatuses = ['Pending', 'Approved', 'Rejected', 'In Progress'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }
    
    // Check if expense exists and belongs to the same company
    const expenseResult = await executeQuery(
      `SELECT e.*, u.name as employee_name, u.company_id
       FROM expenses e
       JOIN users u ON e.employee_id = u.id
       WHERE e.id = ? AND u.company_id = ?`,
      [expenseId, admin_user.company_id]
    );
    
    if (expenseResult.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    const expense = expenseResult[0];
    
    // Update expense status
    await executeQuery(
      'UPDATE expenses SET status = ? WHERE id = ?',
      [status, expenseId]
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
        admin_user.id,
        'EXPENSE_STATUS_UPDATED',
        `Updated expense #${expenseId} status to ${status} for ${expense.employee_name}${comments ? ` - Comments: ${comments}` : ''}`
      ]
    );
    
    res.json({
      success: true,
      message: `Expense ${status.toLowerCase()} successfully`
    });
    
  } catch (error) {
    console.error('Update expense status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update expense status'
    });
  }
});

// Get expenses for manager approval (Manager only)
router.get('/manager-expenses', authenticateToken, async (req, res) => {
  try {
    const manager_user = req.user;
    
    // Check if user is a manager
    if (manager_user.role !== 'Manager') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Manager role required.'
      });
    }
    
    const expenses = await executeQuery(
      `SELECT 
        e.id,
        e.amount,
        e.currency,
        e.category,
        e.description,
        e.expense_date,
        e.status,
        e.receipt_url,
        e.merchant,
        e.project,
        e.payment_method,
        e.tags,
        e.notes,
        e.manager_comments,
        e.manager_reviewed_at,
        e.created_at as submitted_date,
        u.name as employee_name,
        u.email as employee_email
      FROM expenses e
      JOIN users u ON e.employee_id = u.id
      WHERE u.company_id = ? AND u.role = 'Employee'
      ORDER BY e.created_at DESC`,
      [manager_user.company_id]
    );
    
    res.json({
      success: true,
      expenses
    });
    
  } catch (error) {
    console.error('Get manager expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load expenses for manager review'
    });
  }
});

// Update expense status by manager (Manager only)
router.put('/:expenseId/manager-status', authenticateToken, async (req, res) => {
  try {
    const { expenseId } = req.params;
    const { status, manager_comments } = req.body;
    const manager_user = req.user;
    
    // Check if user is a manager
    if (manager_user.role !== 'Manager') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Manager role required.'
      });
    }
    
    // Validate status for manager
    const validManagerStatuses = ['Manager Approved', 'Manager Rejected'];
    if (!validManagerStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Manager can only approve or reject.'
      });
    }
    
    // Check if expense exists and belongs to the same company
    const expenseResult = await executeQuery(
      `SELECT e.*, u.name as employee_name, u.company_id
       FROM expenses e
       JOIN users u ON e.employee_id = u.id
       WHERE e.id = ? AND u.company_id = ? AND u.role = 'Employee'`,
      [expenseId, manager_user.company_id]
    );
    
    if (expenseResult.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found or not accessible'
      });
    }
    
    const expense = expenseResult[0];
    
    // Only allow manager to approve/reject pending expenses
    if (expense.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only approve or reject pending expenses'
      });
    }
    
    // Update expense status with new workflow columns
    const managerStatus = status === 'Manager Approved' ? 'approved' : 'rejected';
    await executeQuery(
      `UPDATE expenses SET 
         status = ?, 
         manager_status = ?,
         manager_comments = ?, 
         manager_approved_at = NOW(),
         manager_reviewed_at = NOW() 
       WHERE id = ?`,
      [status, managerStatus, manager_comments || null, expenseId]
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
        manager_user.id,
        'EXPENSE_MANAGER_REVIEW',
        `Manager ${status === 'Manager Approved' ? 'approved' : 'rejected'} expense #${expenseId} for ${expense.employee_name}${manager_comments ? ` - Comments: ${manager_comments}` : ''}`
      ]
    );
    
    res.json({
      success: true,
      message: `Expense ${status === 'Manager Approved' ? 'approved' : 'rejected'} successfully`
    });
    
  } catch (error) {
    console.error('Update expense manager status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update expense status'
    });
  }
});

// Get expenses for finance approval (Finance only)
router.get('/finance-expenses', authenticateToken, async (req, res) => {
  try {
    const finance_user = req.user;
    
    // Check if user is finance
    if (finance_user.role !== 'Finance') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Finance role required.'
      });
    }
    
    const expenses = await executeQuery(
      `SELECT 
        e.id,
        e.amount,
        e.currency,
        e.category,
        e.description,
        e.expense_date,
        e.status,
        e.receipt_url,
        e.merchant,
        e.project,
        e.payment_method,
        e.tags,
        e.notes,
        e.manager_status,
        e.manager_approved_at,
        e.manager_comments,
        e.finance_status,
        e.finance_approved_at,
        e.finance_comments,
        e.director_status,
        e.director_approved_at,
        e.director_comments,
        e.created_at,
        u.name as employee_name,
        u.email as employee_email
      FROM expenses e
      JOIN users u ON e.employee_id = u.id
      WHERE u.company_id = ? AND e.manager_status = 'approved'
      ORDER BY e.created_at DESC`,
      [finance_user.company_id]
    );
    
    res.json({
      success: true,
      expenses
    });
    
  } catch (error) {
    console.error('Get finance expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load expenses for finance review'
    });
  }
});

// Update expense finance status (Finance only)
router.put('/:id/finance-status', authenticateToken, async (req, res) => {
  try {
    const finance_user = req.user;
    const expenseId = req.params.id;
    const { status, comments } = req.body;
    
    // Check if user is finance
    if (finance_user.role !== 'Finance') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Finance role required.'
      });
    }
    
    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "approved" or "rejected"'
      });
    }
    
    // Get expense details
    const expense = await executeQuery(
      `SELECT e.*, u.name as employee_name 
       FROM expenses e 
       JOIN users u ON e.employee_id = u.id 
       WHERE e.id = ? AND u.company_id = ?`,
      [expenseId, finance_user.company_id]
    );
    
    if (expense.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    // Check if manager has approved this expense
    if (expense[0].manager_status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Expense must be approved by manager first'
      });
    }
    
    // Update expense finance status
    await executeQuery(
      `UPDATE expenses SET 
        finance_status = ?, 
        finance_comments = ?, 
        finance_approved_at = NOW(),
        status = CASE 
          WHEN ? = 'approved' THEN 'finance_approved' 
          ELSE 'rejected' 
        END
      WHERE id = ?`,
      [status, comments || null, status, expenseId]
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
        finance_user.id,
        'EXPENSE_FINANCE_REVIEW',
        `Finance ${status === 'approved' ? 'approved' : 'rejected'} expense #${expenseId} for ${expense[0].employee_name}${comments ? ` - Comments: ${comments}` : ''}`
      ]
    );
    
    res.json({
      success: true,
      message: `Expense ${status === 'approved' ? 'approved' : 'rejected'} by Finance successfully`
    });
    
  } catch (error) {
    console.error('Update expense finance status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update expense finance status'
    });
  }
});

// Get expenses for director approval (Director only)
router.get('/director-expenses', authenticateToken, async (req, res) => {
  try {
    const director_user = req.user;
    
    // Check if user is director
    if (director_user.role !== 'Director') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Director role required.'
      });
    }
    
    const expenses = await executeQuery(
      `SELECT 
        e.id,
        e.amount,
        e.currency,
        e.category,
        e.description,
        e.expense_date,
        e.status,
        e.receipt_url,
        e.merchant,
        e.project,
        e.payment_method,
        e.tags,
        e.notes,
        e.manager_status,
        e.manager_approved_at,
        e.manager_comments,
        e.finance_status,
        e.finance_approved_at,
        e.finance_comments,
        e.director_status,
        e.director_approved_at,
        e.director_comments,
        e.created_at,
        u.name as employee_name,
        u.email as employee_email
      FROM expenses e
      JOIN users u ON e.employee_id = u.id
      WHERE u.company_id = ? AND e.finance_status = 'approved'
      ORDER BY e.created_at DESC`,
      [director_user.company_id]
    );
    
    res.json({
      success: true,
      expenses
    });
    
  } catch (error) {
    console.error('Get director expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load expenses for director review'
    });
  }
});

// Update expense director status (Director only)
router.put('/:id/director-status', authenticateToken, async (req, res) => {
  try {
    const director_user = req.user;
    const expenseId = req.params.id;
    const { status, comments } = req.body;
    
    // Check if user is director
    if (director_user.role !== 'Director') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Director role required.'
      });
    }
    
    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "approved" or "rejected"'
      });
    }
    
    // Get expense details
    const expense = await executeQuery(
      `SELECT e.*, u.name as employee_name 
       FROM expenses e 
       JOIN users u ON e.employee_id = u.id 
       WHERE e.id = ? AND u.company_id = ?`,
      [expenseId, director_user.company_id]
    );
    
    if (expense.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    // Check if finance has approved this expense
    if (expense[0].finance_status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Expense must be approved by finance first'
      });
    }
    
    // Update expense director status
    await executeQuery(
      `UPDATE expenses SET 
        director_status = ?, 
        director_comments = ?, 
        director_approved_at = NOW(),
        status = CASE 
          WHEN ? = 'approved' THEN 'director_approved' 
          ELSE 'rejected' 
        END
      WHERE id = ?`,
      [status, comments || null, status, expenseId]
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
        director_user.id,
        'EXPENSE_DIRECTOR_REVIEW',
        `Director ${status === 'approved' ? 'approved' : 'rejected'} expense #${expenseId} for ${expense[0].employee_name}${comments ? ` - Comments: ${comments}` : ''}`
      ]
    );
    
    res.json({
      success: true,
      message: `Expense ${status === 'approved' ? 'approved' : 'rejected'} by Director successfully`
    });
    
  } catch (error) {
    console.error('Update expense director status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update expense director status'
    });
  }
});

// Enhanced admin route to handle final approval
router.put('/:id/admin-status', authenticateToken, async (req, res) => {
  try {
    const admin_user = req.user;
    const expenseId = req.params.id;
    const { status, comments } = req.body;
    
    // Check if user is admin
    if (admin_user.role !== 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.'
      });
    }
    
    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "approved" or "rejected"'
      });
    }
    
    // Get expense details
    const expense = await executeQuery(
      `SELECT e.*, u.name as employee_name 
       FROM expenses e 
       JOIN users u ON e.employee_id = u.id 
       WHERE e.id = ? AND u.company_id = ?`,
      [expenseId, admin_user.company_id]
    );
    
    if (expense.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }
    
    // Admin can approve at any stage, but normal flow requires director approval
    const finalStatus = status === 'approved' ? 'approved' : 'rejected';
    
    // Update expense final status
    await executeQuery(
      `UPDATE expenses SET 
        status = ?, 
        approved_at = NOW(),
        admin_comments = ?
      WHERE id = ?`,
      [finalStatus, comments || null, expenseId]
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
        admin_user.id,
        'EXPENSE_ADMIN_FINAL_REVIEW',
        `Admin ${status === 'approved' ? 'approved' : 'rejected'} expense #${expenseId} for ${expense[0].employee_name}${comments ? ` - Comments: ${comments}` : ''}`
      ]
    );
    
    res.json({
      success: true,
      message: `Expense ${status === 'approved' ? 'approved' : 'rejected'} by Admin successfully`
    });
    
  } catch (error) {
    console.error('Update expense admin status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update expense admin status'
    });
  }
});

module.exports = router;