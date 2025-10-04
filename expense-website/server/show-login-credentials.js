const { executeQuery } = require('./database');

async function showLoginCredentials() {
  try {
    console.log('🔐 LOGIN CREDENTIALS FOR ALL USERS');
    console.log('===================================\n');
    
    // Get all users with their company information
    const users = await executeQuery(`
      SELECT 
        u.id,
        u.email,
        u.name,
        u.role,
        c.name as company_name,
        u.failed_login_attempts,
        u.is_locked,
        u.last_login_at,
        u.created_at
      FROM users u
      LEFT JOIN companies c ON u.company_id = c.id
      ORDER BY u.role, u.id
    `);
    
    if (users.length === 0) {
      console.log('❌ No users found in database.');
      return;
    }
    
    // Group users by role
    const adminUsers = users.filter(u => u.role === 'Admin');
    const managerUsers = users.filter(u => u.role === 'Manager');
    const employeeUsers = users.filter(u => u.role === 'Employee');
    
    // Display Admin users
    if (adminUsers.length > 0) {
      console.log('👑 ADMIN USERS:');
      console.log('===============');
      adminUsers.forEach((user, index) => {
        console.log(`${index + 1}. 📧 Email: ${user.email}`);
        console.log(`   🔑 Password: ${getKnownPassword(user.email)}`);
        console.log(`   👤 Name: ${user.name}`);
        console.log(`   🏢 Company: ${user.company_name}`);
        console.log(`   🔓 Status: ${user.is_locked ? '🔒 LOCKED' : '✅ Active'}`);
        console.log(`   ⚠️ Failed Attempts: ${user.failed_login_attempts}/5`);
        console.log(`   🕐 Last Login: ${user.last_login_at || 'Never'}`);
        console.log('');
      });
    }
    
    // Display Manager users
    if (managerUsers.length > 0) {
      console.log('👔 MANAGER USERS:');
      console.log('=================');
      managerUsers.forEach((user, index) => {
        console.log(`${index + 1}. 📧 Email: ${user.email}`);
        console.log(`   🔑 Password: ${getKnownPassword(user.email)}`);
        console.log(`   👤 Name: ${user.name}`);
        console.log(`   🏢 Company: ${user.company_name}`);
        console.log(`   🔓 Status: ${user.is_locked ? '🔒 LOCKED' : '✅ Active'}`);
        console.log(`   ⚠️ Failed Attempts: ${user.failed_login_attempts}/5`);
        console.log(`   🕐 Last Login: ${user.last_login_at || 'Never'}`);
        console.log('');
      });
    }
    
    // Display Employee users
    if (employeeUsers.length > 0) {
      console.log('👥 EMPLOYEE USERS:');
      console.log('==================');
      employeeUsers.forEach((user, index) => {
        console.log(`${index + 1}. 📧 Email: ${user.email}`);
        console.log(`   🔑 Password: ${getKnownPassword(user.email)}`);
        console.log(`   👤 Name: ${user.name}`);
        console.log(`   🏢 Company: ${user.company_name}`);
        console.log(`   🔓 Status: ${user.is_locked ? '🔒 LOCKED' : '✅ Active'}`);
        console.log(`   ⚠️ Failed Attempts: ${user.failed_login_attempts}/5`);
        console.log(`   🕐 Last Login: ${user.last_login_at || 'Never'}`);
        console.log('');
      });
    }
    
    // Summary
    console.log('📊 SUMMARY:');
    console.log('===========');
    console.log(`Total Users: ${users.length}`);
    console.log(`Admins: ${adminUsers.length}`);
    console.log(`Managers: ${managerUsers.length}`);
    console.log(`Employees: ${employeeUsers.length}`);
    console.log(`Active Users: ${users.filter(u => !u.is_locked).length}`);
    console.log(`Locked Users: ${users.filter(u => u.is_locked).length}`);
    
    console.log('\n🎯 QUICK TEST ACCOUNTS:');
    console.log('=======================');
    console.log('For Admin Access:');
    console.log('  📧 sahmanish0981@gmail.com');
    console.log('  🔑 admin123');
    console.log('');
    console.log('For Employee Access:');
    console.log('  📧 employee@test.com');
    console.log('  🔑 employee123');
    console.log('');
    console.log('  📧 manishshah056@gmail.com');
    console.log('  🔑 employee123');
    
  } catch (error) {
    console.error('❌ Error fetching login credentials:', error.message);
  }
  
  process.exit(0);
}

// Function to return known passwords based on email patterns
function getKnownPassword(email) {
  // Known passwords from our setup
  const knownPasswords = {
    'sahmanish0981@gmail.com': 'admin123',
    'employee@test.com': 'employee123',
    'manishshah056@gmail.com': 'employee123',
    'admin@ingoude.com': 'admin123',
    'manager@ingoude.com': 'manager123',
    'employee@ingoude.com': 'employee123',
    'aryankarna2255@gmail.com': 'admin123',
    'admin@expenxio.com': 'admin123'
  };
  
  return knownPasswords[email] || '❓ Unknown (check with user or reset)';
}

showLoginCredentials();