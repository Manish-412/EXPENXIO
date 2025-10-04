const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function resetPassword() {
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

    // Hash a new password
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password for sahmanish0981@gmail.com
    await connection.execute(
      "UPDATE users SET password_hash = ? WHERE email = ?",
      [hashedPassword, 'sahmanish0981@gmail.com']
    );
    
    console.log('Password reset for sahmanish0981@gmail.com');
    console.log('New password: admin123');

  } catch (error) {
    console.error('Error resetting password:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

resetPassword();