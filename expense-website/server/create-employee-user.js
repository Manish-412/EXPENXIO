const bcrypt = require('bcryptjs');
const { executeQuery } = require('./database');

async function createEmployeeUser() {
  try {
    console.log('Creating employee test user...');
    
    // Hash password
    const hashedPassword = await bcrypt.hash('employee123', 12);
    
    // Create employee user
    const result = await executeQuery(
      `INSERT INTO users (
        email, 
        password, 
        name, 
        role, 
        company_id,
        created_at
      ) VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        'employee@test.com',
        hashedPassword,
        'Test Employee',
        'Employee',
        1 // Assuming company ID 1 exists
      ]
    );
    
    console.log('✅ Employee user created successfully!');
    console.log('📧 Email: employee@test.com');
    console.log('🔑 Password: employee123');
    console.log('👤 Role: Employee');
    
  } catch (error) {
    console.error('❌ Error creating employee user:', error.message);
  }
  
  process.exit(0);
}

createEmployeeUser();