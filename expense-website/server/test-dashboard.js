const axios = require('axios');

async function testDashboard() {
  try {
    // First login to get a fresh token
    console.log('🔑 Logging in to get fresh token...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'sahmanish0981@gmail.com',
      password: 'admin123'
    });
    
    if (loginResponse.data.success) {
      const token = loginResponse.data.token;
      console.log('✅ Login successful!');
      
      // Test dashboard stats endpoint
      console.log('\n📊 Testing dashboard stats...');
      const statsResponse = await axios.get('http://localhost:5000/api/dashboard/dashboard-stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (statsResponse.data.success) {
        console.log('✅ Dashboard stats loaded successfully!');
        console.log('\n📈 Dashboard Statistics:');
        console.log('========================');
        const stats = statsResponse.data.stats;
        
        console.log(`👥 Total Users: ${stats.totalUsers}`);
        console.log(`   - Admins: ${stats.roleStats.admins}`);
        console.log(`   - Managers: ${stats.roleStats.managers}`);
        console.log(`   - Employees: ${stats.roleStats.employees}`);
        
        console.log(`\n💰 Expenses:`);
        console.log(`   - Total: ${stats.totalExpenses}`);
        console.log(`   - Amount: $${stats.totalExpenseAmount}`);
        console.log(`   - Pending: ${stats.expenseStats.pending}`);
        console.log(`   - Approved: ${stats.expenseStats.approved}`);
        console.log(`   - Rejected: ${stats.expenseStats.rejected}`);
        
        console.log(`\n📝 Recent Activities: ${stats.recentActivities.length} entries`);
        stats.recentActivities.forEach((activity, index) => {
          console.log(`   ${index + 1}. ${activity.action}: ${activity.details}`);
        });
        
      } else {
        console.log('❌ Dashboard stats failed:', statsResponse.data.message);
      }
    } else {
      console.log('❌ Login failed:', loginResponse.data.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.response ? error.response.data : error.message);
  }
}

testDashboard();