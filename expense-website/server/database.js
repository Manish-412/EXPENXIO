const mysql = require('mysql2/promise');
require('dotenv').config();

// Database connection configuration
const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Remove invalid options for MySQL2
  // acquireTimeout, timeout, and reconnect are not valid for MySQL2
  charset: 'utf8mb4',
  timezone: '+00:00'
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test connection function
const testConnection = async () => {
  try {
    console.log('🔄 Testing database connection...');
    console.log(`📊 Connecting to: ${process.env.DB_NAME} on ${process.env.DB_HOST}:${process.env.DB_PORT}`);
    console.log(`👤 User: ${process.env.DB_USER}`);
    
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully!');
    
    // Test a simple query
    await connection.execute('SELECT 1 as test');
    console.log('✅ Database query test successful!');
    
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    
    // Provide specific error guidance
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('💡 Access denied - Please check:');
      console.error('   - Username and password are correct');
      console.error('   - User has permission to access the database');
      console.error('   - MySQL server is running');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('💡 Connection refused - Please check:');
      console.error('   - MySQL server is running');
      console.error('   - Port number is correct');
      console.error('   - Host is accessible');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('💡 Database not found - Please check:');
      console.error('   - Database name is correct');
      console.error('   - Database exists');
    }
    
    return false;
  }
};

// Execute query function
const executeQuery = async (query, params = []) => {
  try {
    const [results] = await pool.execute(query, params);
    return results;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Get user by email
const getUserByEmail = async (email) => {
  const query = `
    SELECT 
      u.id, u.email, u.password, u.name, u.role, 
      u.company_id, u.manager_id, u.failed_login_attempts, 
      u.is_locked, u.last_login_at,
      c.name as company_name, c.default_currency
    FROM users u
    JOIN companies c ON u.company_id = c.id
    WHERE u.email = ?
  `;
  const results = await executeQuery(query, [email]);
  return results[0] || null;
};

// Update user login attempts and lock status
const updateLoginAttempts = async (userId, attempts, isLocked = false) => {
  const query = `
    UPDATE users 
    SET failed_login_attempts = ?, is_locked = ?
    WHERE id = ?
  `;
  return await executeQuery(query, [attempts, isLocked, userId]);
};

// Update last login time
const updateLastLogin = async (userId) => {
  const query = `
    UPDATE users 
    SET last_login_at = CURRENT_TIMESTAMP, failed_login_attempts = 0, is_locked = FALSE
    WHERE id = ?
  `;
  return await executeQuery(query, [userId]);
};

// Log audit trail
const logAuditTrail = async (userId, action, details = null) => {
  const query = `
    INSERT INTO audit_logs (user_id, action, details)
    VALUES (?, ?, ?)
  `;
  return await executeQuery(query, [userId, action, details]);
};

// Get companies for registration/setup
const getCompanies = async () => {
  const query = 'SELECT id, name, default_currency FROM companies ORDER BY name';
  return await executeQuery(query);
};

module.exports = {
  pool,
  testConnection,
  executeQuery,
  getUserByEmail,
  updateLoginAttempts,
  updateLastLogin,
  logAuditTrail,
  getCompanies
};