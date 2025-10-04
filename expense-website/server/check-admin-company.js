const { executeQuery } = require('./database');

async function checkAdminUserCompany() {
  try {
    console.log('🔍 Checking admin user company details...\n');
    
    // Check Manish's company details
    const adminUser = await executeQuery(
      'SELECT * FROM users WHERE email = ?',
      ['sahmanish0981@gmail.com']
    );
    
    if (adminUser.length > 0) {
      const user = adminUser[0];
      console.log('👤 Admin User Details:');
      console.log(`   Email: ${user.email}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Company ID: ${user.company_id}`);
      
      // Get company details
      const company = await executeQuery(
        'SELECT * FROM companies WHERE id = ?',
        [user.company_id]
      );
      
      if (company.length > 0) {
        console.log(`   Company Name: ${company[0].name}`);
      }
      
      // Check all users in the same company
      console.log('\n👥 All Users in Same Company:');
      const companyUsers = await executeQuery(
        'SELECT id, name, email, role FROM users WHERE company_id = ?',
        [user.company_id]
      );
      
      companyUsers.forEach((u, index) => {
        console.log(`   ${index + 1}. ${u.name} (${u.email}) - ${u.role}`);
      });
      
      console.log('\n📊 Dashboard should show:');
      console.log(`   Total Users: ${companyUsers.length} (including admin)`);
      
    } else {
      console.log('❌ Admin user not found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

checkAdminUserCompany();