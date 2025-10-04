const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixUserRoles() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    console.log('Connected to database');

    // Update roles to uppercase
    await connection.execute("UPDATE users SET role = 'Admin' WHERE role = 'admin'");
    await connection.execute("UPDATE users SET role = 'Manager' WHERE role = 'manager'");
    await connection.execute("UPDATE users SET role = 'Employee' WHERE role = 'employee'");
    
    console.log('Updated user roles to uppercase');

    // Show updated users
    const [users] = await connection.execute('SELECT email, name, role FROM users');
    console.table(users);

  } catch (error) {
    console.error('Error fixing user roles:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixUserRoles();