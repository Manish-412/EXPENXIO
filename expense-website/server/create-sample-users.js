const bcrypt = require('bcryptjs');
const { executeQuery, testConnection } = require('./database');

// Sample users to create
const sampleUsers = [
  {
  email: 'admin@expenxio.com',
    password: 'password123',
    name: 'Admin User',
    role: 'Admin',
    companyId: 1
  },
  {
  email: 'manager@expenxio.com',
    password: 'password123',
    name: 'Manager User',
    role: 'Manager',
    companyId: 1
  },
  {
  email: 'employee@expenxio.com',
    password: 'password123',
    name: 'Employee User',
    role: 'Employee',
    companyId: 1
  }
];

// Create company first
const createCompany = async () => {
  try {
    const query = `
      INSERT INTO companies (name, default_currency) 
  VALUES ('Expenxio', 'USD')
      ON DUPLICATE KEY UPDATE name = name
    `;
    await executeQuery(query);
    console.log('✅ Company created/verified');
    return true;
  } catch (error) {
    console.error('❌ Failed to create company:', error.message);
    return false;
  }
};

// Create sample users
const createSampleUsers = async () => {
  console.log('🚀 Creating sample users...\n');

  try {
    // Test connection first
    const connected = await testConnection();
    if (!connected) {
      console.log('❌ Database connection failed. Please check your connection.');
      return;
    }

    // Create company
    const companyCreated = await createCompany();
    if (!companyCreated) {
      console.log('❌ Failed to create company. Stopping.');
      return;
    }

    // Create users
    for (const user of sampleUsers) {
      try {
        // Hash password
        const hashedPassword = await bcrypt.hash(user.password, 10);
        
        // Insert user
        const query = `
          INSERT INTO users (email, password_hash, name, role, company_id, failed_login_attempts, is_locked)
          VALUES (?, ?, ?, ?, ?, 0, FALSE)
          ON DUPLICATE KEY UPDATE 
            password_hash = VALUES(password_hash),
            name = VALUES(name),
            role = VALUES(role),
            failed_login_attempts = 0,
            is_locked = FALSE
        `;
        
        await executeQuery(query, [
          user.email,
          hashedPassword,
          user.name,
          user.role,
          user.companyId
        ]);
        
        console.log(`✅ Created/Updated user: ${user.email} (${user.role})`);
        
      } catch (error) {
        console.error(`❌ Failed to create user ${user.email}:`, error.message);
      }
    }

    console.log('\n🎉 Sample users created successfully!');
    console.log('\n📋 Test Credentials:');
    sampleUsers.forEach(user => {
      console.log(`   ${user.role}: ${user.email} / ${user.password}`);
    });
    
    console.log('\n🚀 You can now test the login system!');
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
  }
};

// Run the script
if (require.main === module) {
  createSampleUsers();
}

module.exports = { createSampleUsers };