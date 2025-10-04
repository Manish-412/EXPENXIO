const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateDatabaseSchema() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      multipleStatements: true
    });

    console.log('Connected to database');

    // Check current table structure
    console.log('Current users table structure:');
    const [currentStructure] = await connection.execute('DESCRIBE users');
    console.table(currentStructure);

    // Check if columns already exist
    const columnExists = (columnName) => {
      return currentStructure.some(row => row.Field === columnName);
    };

    const updates = [];
    
    // Add missing columns
    if (!columnExists('first_name')) {
      updates.push('ADD COLUMN first_name VARCHAR(255) AFTER id');
    }
    
    if (!columnExists('last_name')) {
      updates.push('ADD COLUMN last_name VARCHAR(255) AFTER first_name');
    }
    
    if (!columnExists('department')) {
      updates.push('ADD COLUMN department VARCHAR(100) AFTER role');
    }
    
    if (!columnExists('is_first_login')) {
      updates.push('ADD COLUMN is_first_login BOOLEAN DEFAULT TRUE AFTER department');
    }
    
    if (!columnExists('is_active')) {
      updates.push('ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER is_first_login');
    }
    
    if (!columnExists('updated_at')) {
      updates.push('ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at');
    }

    // Apply column additions
    if (updates.length > 0) {
      const alterQuery = `ALTER TABLE users ${updates.join(', ')}`;
      console.log('Executing:', alterQuery);
      await connection.execute(alterQuery);
      console.log('Added missing columns');
    }

    // Rename password_hash to password if it exists
    if (columnExists('password_hash') && !columnExists('password')) {
      await connection.execute('ALTER TABLE users CHANGE COLUMN password_hash password VARCHAR(255) NOT NULL');
      console.log('Renamed password_hash to password');
    }

    // Update role enum to lowercase
    try {
      await connection.execute(`ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'manager', 'employee', 'accountant', 'hr') NOT NULL`);
      console.log('Updated role enum values');
    } catch (error) {
      console.log('Note: Could not update role enum (might already be correct)');
    }

    // Split existing name into first_name and last_name if needed
    if (columnExists('name') && columnExists('first_name')) {
      await connection.execute(`
        UPDATE users SET 
          first_name = SUBSTRING_INDEX(name, ' ', 1),
          last_name = CASE 
            WHEN LOCATE(' ', name) > 0 THEN SUBSTRING(name, LOCATE(' ', name) + 1)
            ELSE ''
          END
        WHERE (first_name IS NULL OR first_name = '') AND name IS NOT NULL
      `);
      console.log('Split name into first_name and last_name');
    }

    // Create default company if it doesn't exist
    const [companies] = await connection.execute('SELECT id FROM companies WHERE name = "Default Company"');
    let companyId;
    
    if (companies.length === 0) {
      const [result] = await connection.execute('INSERT INTO companies (name, default_currency) VALUES (?, ?)', ['Default Company', 'USD']);
      companyId = result.insertId;
      console.log('Created default company');
    } else {
      companyId = companies[0].id;
      console.log('Using existing default company');
    }

    // Create default admin user if it doesn't exist
    const [adminUsers] = await connection.execute('SELECT id FROM users WHERE email = ?', ['admin@expenxio.com']);
    
    if (adminUsers.length === 0) {
      await connection.execute(`
        INSERT INTO users (
          first_name, 
          last_name, 
          name,
          email, 
          password, 
          role, 
          company_id, 
          department,
          is_first_login,
          is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        'Admin',
        'User',
        'Admin User',
        'admin@expenxio.com',
        '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdOPH6ZzOpZBLu6', // password: admin123
        'admin',
        companyId,
        'Management',
        false,
        true
      ]);
      console.log('Created default admin user (email: admin@expenxio.com, password: admin123)');
    } else {
      console.log('Admin user already exists');
    }

    // Show final structure
    console.log('\nUpdated users table structure:');
    const [updatedStructure] = await connection.execute('DESCRIBE users');
    console.table(updatedStructure);

    console.log('\n✅ Database schema update completed successfully!');
    console.log('You can now log in with:');
    console.log('Email: admin@expenxio.com');
    console.log('Password: admin123');

  } catch (error) {
    console.error('Error updating database schema:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

updateDatabaseSchema();