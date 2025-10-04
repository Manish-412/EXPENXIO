const mysql = require('mysql2/promise');
require('dotenv').config();

// Connection without database to create the database
const createDbConnection = async () => {
  return await mysql.createConnection({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: 'utf8mb4'
  });
};

// Create database if it doesn't exist
const createDatabase = async () => {
  let connection;
  try {
    console.log('🔄 Connecting to MySQL server...');
    connection = await createDbConnection();
    console.log('✅ Connected to MySQL server!');

    // Create database if it doesn't exist
    const createDbQuery = `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`;
    await connection.execute(createDbQuery);
    console.log(`✅ Database '${process.env.DB_NAME}' created/verified!`);

    // Use the database
    await connection.execute(`USE ${process.env.DB_NAME}`);
    console.log(`✅ Using database '${process.env.DB_NAME}'`);

    // Check if tables exist
    const [tables] = await connection.execute('SHOW TABLES');
    console.log(`📊 Found ${tables.length} tables in the database`);
    
    if (tables.length === 0) {
      console.log('⚠️  No tables found. You may need to run your SQL schema.');
    } else {
      console.log('📋 Existing tables:');
      tables.forEach(table => {
        console.log(`   - ${Object.values(table)[0]}`);
      });
    }

    return true;
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('💡 Access denied - Please check:');
      console.error('   - MySQL credentials in .env file');
      console.error('   - MySQL server is running');
      console.error('   - User has CREATE DATABASE permissions');
    }
    
    return false;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// Test the main database connection
const testMainConnection = async () => {
  try {
    const { testConnection } = require('./database');
    return await testConnection();
  } catch (error) {
    console.error('❌ Main connection test failed:', error.message);
    return false;
  }
};

// Main setup function
const setupDatabase = async () => {
  console.log('🚀 Starting database setup...\n');
  
  const dbCreated = await createDatabase();
  if (!dbCreated) {
    console.log('\n❌ Database setup failed. Please check your MySQL configuration.');
    process.exit(1);
  }

  console.log('\n🔄 Testing main application connection...');
  const connectionWorks = await testMainConnection();
  
  if (connectionWorks) {
    console.log('\n✅ Database setup completed successfully!');
    console.log('🎉 You can now start the server with: npm start');
  } else {
    console.log('\n❌ Database connection test failed.');
    console.log('💡 Please check your configuration and try again.');
  }
};

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase().catch(console.error);
}

module.exports = { setupDatabase, createDatabase };