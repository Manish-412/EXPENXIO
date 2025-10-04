const { executeQuery } = require('./database');

async function showDatabaseDetails() {
  try {
    console.log('🔍 Fetching all database details...\n');
    
    // Show Companies
    console.log('📊 COMPANIES TABLE:');
    console.log('==================');
    const companies = await executeQuery('SELECT * FROM companies');
    if (companies.length > 0) {
      companies.forEach((company, index) => {
        console.log(`${index + 1}. ID: ${company.id}`);
        console.log(`   Name: ${company.name}`);
        console.log(`   Currency: ${company.default_currency}`);
        console.log(`   Created: ${company.created_at}`);
        console.log('');
      });
    } else {
      console.log('   No companies found.\n');
    }
    
    // Show Users
    console.log('👥 USERS TABLE:');
    console.log('===============');
    const users = await executeQuery('SELECT id, email, name, role, company_id, manager_id, failed_login_attempts, is_locked, last_login_at, created_at FROM users ORDER BY id');
    if (users.length > 0) {
      users.forEach((user, index) => {
        console.log(`${index + 1}. ID: ${user.id}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Company ID: ${user.company_id}`);
        console.log(`   Manager ID: ${user.manager_id || 'None'}`);
        console.log(`   Failed Login Attempts: ${user.failed_login_attempts}`);
        console.log(`   Is Locked: ${user.is_locked ? 'Yes' : 'No'}`);
        console.log(`   Last Login: ${user.last_login_at || 'Never'}`);
        console.log(`   Created: ${user.created_at}`);
        console.log('');
      });
    } else {
      console.log('   No users found.\n');
    }
    
    // Show Expenses
    console.log('💰 EXPENSES TABLE:');
    console.log('==================');
    const expenses = await executeQuery('SELECT * FROM expenses ORDER BY created_at DESC');
    if (expenses.length > 0) {
      expenses.forEach((expense, index) => {
        console.log(`${index + 1}. ID: ${expense.id}`);
        console.log(`   Employee ID: ${expense.employee_id}`);
        console.log(`   Amount: ${expense.currency} ${expense.amount}`);
        console.log(`   Category: ${expense.category}`);
        console.log(`   Description: ${expense.description}`);
        console.log(`   Expense Date: ${expense.expense_date}`);
        console.log(`   Status: ${expense.status}`);
        console.log(`   Receipt URL: ${expense.receipt_url || 'None'}`);
        console.log(`   Created: ${expense.created_at}`);
        console.log('');
      });
    } else {
      console.log('   No expenses found.\n');
    }
    
    // Show Expense Approvals
    console.log('✅ EXPENSE_APPROVALS TABLE:');
    console.log('============================');
    const approvals = await executeQuery('SELECT * FROM expense_approvals ORDER BY created_at DESC');
    if (approvals.length > 0) {
      approvals.forEach((approval, index) => {
        console.log(`${index + 1}. ID: ${approval.id}`);
        console.log(`   Expense ID: ${approval.expense_id}`);
        console.log(`   Approver ID: ${approval.approver_id}`);
        console.log(`   Sequence: ${approval.sequence}`);
        console.log(`   Status: ${approval.status}`);
        console.log(`   Comments: ${approval.comments || 'None'}`);
        console.log(`   Created: ${approval.created_at}`);
        console.log(`   Updated: ${approval.updated_at}`);
        console.log('');
      });
    } else {
      console.log('   No expense approvals found.\n');
    }
    
    // Show Password Resets
    console.log('🔑 PASSWORD_RESETS TABLE:');
    console.log('==========================');
    const resets = await executeQuery('SELECT * FROM password_resets ORDER BY created_at DESC');
    if (resets.length > 0) {
      resets.forEach((reset, index) => {
        console.log(`${index + 1}. ID: ${reset.id}`);
        console.log(`   User ID: ${reset.user_id}`);
        console.log(`   Token Hash: ${reset.token_hash.substring(0, 20)}...`);
        console.log(`   Expires: ${reset.expires_at}`);
        console.log(`   Created: ${reset.created_at}`);
        console.log('');
      });
    } else {
      console.log('   No password resets found.\n');
    }
    
    // Show Audit Logs
    console.log('📝 AUDIT_LOGS TABLE:');
    console.log('====================');
    const logs = await executeQuery('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 10');
    if (logs.length > 0) {
      console.log('   (Showing last 10 entries)');
      logs.forEach((log, index) => {
        console.log(`${index + 1}. ID: ${log.id}`);
        console.log(`   User ID: ${log.user_id || 'System'}`);
        console.log(`   Action: ${log.action}`);
        console.log(`   Details: ${log.details}`);
        console.log(`   Created: ${log.created_at}`);
        console.log('');
      });
    } else {
      console.log('   No audit logs found.\n');
    }
    
    // Show Table Counts
    console.log('📈 TABLE SUMMARY:');
    console.log('=================');
    const companiesCount = await executeQuery('SELECT COUNT(*) as count FROM companies');
    const usersCount = await executeQuery('SELECT COUNT(*) as count FROM users');
    const expensesCount = await executeQuery('SELECT COUNT(*) as count FROM expenses');
    const approvalsCount = await executeQuery('SELECT COUNT(*) as count FROM expense_approvals');
    const resetsCount = await executeQuery('SELECT COUNT(*) as count FROM password_resets');
    const logsCount = await executeQuery('SELECT COUNT(*) as count FROM audit_logs');
    
    console.log(`Companies: ${companiesCount[0].count}`);
    console.log(`Users: ${usersCount[0].count}`);
    console.log(`Expenses: ${expensesCount[0].count}`);
    console.log(`Expense Approvals: ${approvalsCount[0].count}`);
    console.log(`Password Resets: ${resetsCount[0].count}`);
    console.log(`Audit Logs: ${logsCount[0].count}`);
    
  } catch (error) {
    console.error('❌ Error fetching database details:', error.message);
  }
  
  process.exit(0);
}

showDatabaseDetails();