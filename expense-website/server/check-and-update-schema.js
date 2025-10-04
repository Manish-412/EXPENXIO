const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkAndUpdateSchema() {
  let connection;
  
  try {
    console.log('🔄 Connecting to database...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    console.log('✅ Connected successfully!');
    
    // Check current schema
    console.log('🔍 Checking current schema...');
    
    // Check users table columns
    const [userColumns] = await connection.execute('DESCRIBE users');
    console.log('📊 Current users table columns:', userColumns.map(col => col.Field));
    
    // Check expenses table columns  
    const [expenseColumns] = await connection.execute('DESCRIBE expenses');
    console.log('📊 Current expenses table columns:', expenseColumns.map(col => col.Field));
    
    // Check if role column supports Finance and Director
    const roleColumn = userColumns.find(col => col.Field === 'role');
    console.log('📊 Current role values:', roleColumn?.Type);
    
    // Update schema step by step with error handling
    console.log('\n🔧 Updating schema...');
    
    // 1. Update roles
    try {
      await connection.execute(`
        ALTER TABLE users 
        MODIFY COLUMN role ENUM('Admin', 'Manager', 'Employee', 'Finance', 'Director') NOT NULL
      `);
      console.log('✅ Updated user roles');
    } catch (error) {
      console.log('⚠️  Role update:', error.message);
    }
    
    // 2. Add user columns
    const userColumnsToAdd = [
      'financeId VARCHAR(50) NULL',
      'directorId VARCHAR(50) NULL',
      'is_first_login BOOLEAN DEFAULT TRUE',
      'department VARCHAR(100) NULL'
    ];
    
    for (const column of userColumnsToAdd) {
      try {
        await connection.execute(`ALTER TABLE users ADD COLUMN ${column}`);
        console.log(`✅ Added user column: ${column.split(' ')[0]}`);
      } catch (error) {
        console.log(`⚠️  User column ${column.split(' ')[0]}:`, error.message);
      }
    }
    
    // 3. Add expense columns
    const expenseColumnsToAdd = [
      'manager_status ENUM(\'pending\', \'approved\', \'rejected\') DEFAULT \'pending\'',
      'manager_approved_at TIMESTAMP NULL',
      'manager_comments TEXT NULL',
      'finance_status ENUM(\'pending\', \'approved\', \'rejected\') DEFAULT \'pending\'',
      'finance_approved_at TIMESTAMP NULL',
      'finance_comments TEXT NULL',
      'director_status ENUM(\'pending\', \'approved\', \'rejected\') DEFAULT \'pending\'',
      'director_approved_at TIMESTAMP NULL',
      'director_comments TEXT NULL',
      'admin_comments TEXT NULL'
    ];
    
    for (const column of expenseColumnsToAdd) {
      try {
        await connection.execute(`ALTER TABLE expenses ADD COLUMN ${column}`);
        console.log(`✅ Added expense column: ${column.split(' ')[0]}`);
      } catch (error) {
        console.log(`⚠️  Expense column ${column.split(' ')[0]}:`, error.message);
      }
    }
    
    // 4. Update existing data
    console.log('\n🔄 Updating existing data...');
    
    try {
      await connection.execute(`
        UPDATE expenses 
        SET manager_status = 'approved', 
            finance_status = 'approved', 
            director_status = 'approved'
        WHERE status = 'Approved'
      `);
      console.log('✅ Updated approved expenses');
    } catch (error) {
      console.log('⚠️  Update approved expenses:', error.message);
    }
    
    try {
      await connection.execute(`
        UPDATE expenses 
        SET manager_status = 'rejected'
        WHERE status = 'Rejected'
      `);
      console.log('✅ Updated rejected expenses');
    } catch (error) {
      console.log('⚠️  Update rejected expenses:', error.message);
    }
    
    // 5. Insert default company
    try {
      await connection.execute(`
        INSERT IGNORE INTO companies (name, default_currency) 
        VALUES ('Default Company', 'USD')
      `);
      console.log('✅ Added default company');
    } catch (error) {
      console.log('⚠️  Default company:', error.message);
    }
    
    console.log('\n✅ Schema update completed!');
    
  } catch (error) {
    console.error('❌ Schema update failed:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

checkAndUpdateSchema();