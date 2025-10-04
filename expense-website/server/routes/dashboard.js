const express = require('express');
const { executeQuery } = require('../database');
const { authenticateToken, requireRole } = require('../utils/auth');
const router = express.Router();

// Get dashboard statistics
router.get('/dashboard-stats', authenticateToken, requireRole(['Admin', 'Manager']), async (req, res) => {
  try {
    const adminUser = req.user;
    
    // Get total users in the company
    const totalUsersResult = await executeQuery(
      'SELECT COUNT(*) as count FROM users WHERE company_id = ?',
      [adminUser.company_id]
    );
    
    // Get users by role
    const roleStatsResult = await executeQuery(
      `SELECT role, COUNT(*) as count 
       FROM users 
       WHERE company_id = ? 
       GROUP BY role`,
      [adminUser.company_id]
    );
    
    // Get total expenses
    const totalExpensesResult = await executeQuery(
      `SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as total_amount
       FROM expenses e
       JOIN users u ON e.employee_id = u.id
       WHERE u.company_id = ?`,
      [adminUser.company_id]
    );
    
    // Get expenses by status
    const expenseStatusResult = await executeQuery(
      `SELECT status, COUNT(*) as count, COALESCE(SUM(amount), 0) as total_amount
       FROM expenses e
       JOIN users u ON e.employee_id = u.id
       WHERE u.company_id = ?
       GROUP BY status`,
      [adminUser.company_id]
    );
    
    // Get recent activities (audit logs)
    const recentActivitiesResult = await executeQuery(
      `SELECT al.action, al.details, al.created_at, u.name as user_name
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       WHERE (u.company_id = ? OR al.user_id IS NULL)
       ORDER BY al.created_at DESC
       LIMIT 5`,
      [adminUser.company_id]
    );
    
    // Process role statistics
    const roleStats = {};
    roleStatsResult.forEach(row => {
      roleStats[row.role.toLowerCase()] = row.count;
    });
    
    // Process expense statistics
    const expenseStats = {
      pending: 0,
      approved: 0,
      rejected: 0,
      inProgress: 0
    };
    
    expenseStatusResult.forEach(row => {
      const status = row.status.toLowerCase().replace(' ', '');
      if (status === 'pending') expenseStats.pending = row.count;
      if (status === 'approved') expenseStats.approved = row.count;
      if (status === 'rejected') expenseStats.rejected = row.count;
      if (status === 'inprogress') expenseStats.inProgress = row.count;
    });
    
    const stats = {
      totalUsers: totalUsersResult[0].count,
      roleStats: {
        admins: roleStats.admin || 0,
        managers: roleStats.manager || 0,
        employees: roleStats.employee || 0
      },
      totalExpenses: totalExpensesResult[0].count,
      totalExpenseAmount: totalExpensesResult[0].total_amount,
      expenseStats,
      recentActivities: recentActivitiesResult.map(activity => ({
        action: activity.action,
        details: activity.details,
        user: activity.user_name || 'System',
        time: activity.created_at
      }))
    };
    
    res.json({
      success: true,
      stats
    });
    
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load dashboard statistics'
    });
  }
});

module.exports = router;