const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createSampleData() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    console.log('Connected to database');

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
      const adminPassword = await bcrypt.hash('admin123', 12);
      await connection.execute(`
        INSERT INTO users (
          email, 
          password_hash, 
          name, 
          role, 
          company_id
        ) VALUES (?, ?, ?, ?, ?)
      `, [
        'admin@expenxio.com',
        adminPassword,
        'Admin User',
        'Admin',
        companyId
      ]);
      console.log('Created default admin user (email: admin@expenxio.com, password: admin123)');
    } else {
      console.log('Admin user already exists');
    }

    console.log('\\n✅ Sample data created successfully!');
    console.log('You can now log in with:');
    console.log('Email: admin@expenxio.com');
    console.log('Password: admin123');

  } catch (error) {
    console.error('Error creating sample data:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createSampleData();