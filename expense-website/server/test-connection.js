const mysql = require('mysql2/promise');
require('dotenv').config();

// Test different connection scenarios
const testConnections = async () => {
  console.log('🔍 Testing MySQL Connection Scenarios...\n');
  
  // Test 1: Check environment variables
  console.log('📋 Environment Configuration:');
  console.log(`   Host: ${process.env.DB_HOST}`);
  console.log(`   Port: ${process.env.DB_PORT}`);
  console.log(`   User: ${process.env.DB_USER}`);
  console.log(`   Password: ${process.env.DB_PASSWORD ? '***set***' : '***NOT SET***'}`);
  console.log(`   Database: ${process.env.DB_NAME}\n`);

  // Test 2: Try connection without database
  console.log('🔄 Test 1: Connecting without specifying database...');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    });
    console.log('✅ Basic connection successful!');
    
    // Check MySQL version
    const [rows] = await connection.execute('SELECT VERSION() as version');
    console.log(`   MySQL Version: ${rows[0].version}`);
    
    // Check current user and host
    const [userRows] = await connection.execute('SELECT USER() as current_user, @@hostname as host');
    console.log(`   Connected as: ${userRows[0].current_user}`);
    console.log(`   MySQL Host: ${userRows[0].host}`);
    
    await connection.end();
  } catch (error) {
    console.log('❌ Basic connection failed:', error.message);
    console.log('   Error Code:', error.code);
  }

  // Test 3: Try with different authentication methods
  console.log('\n🔄 Test 2: Trying different authentication...');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      authPlugins: {
        mysql_native_password: () => () => {},
        caching_sha2_password: () => () => {}
      }
    });
    console.log('✅ Authentication method test successful!');
    await connection.end();
  } catch (error) {
    console.log('❌ Authentication test failed:', error.message);
  }

  // Test 4: Try to list databases (requires permission)
  console.log('\n🔄 Test 3: Checking database permissions...');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    });
    
    const [databases] = await connection.execute('SHOW DATABASES');
    console.log('✅ Database listing successful!');
    console.log('   Available databases:');
    databases.forEach(db => {
      console.log(`     - ${Object.values(db)[0]}`);
    });
    
    await connection.end();
  } catch (error) {
    console.log('❌ Database listing failed:', error.message);
    console.log('   This might indicate insufficient permissions');
  }

  // Test 5: Check if EXPENXIO database exists
  console.log('\n🔄 Test 4: Checking if EXPENXIO database exists...');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    });
    
    const [result] = await connection.execute(
      "SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = 'EXPENXIO'"
    );
    
    if (result.length > 0) {
      console.log('✅ EXPENXIO database exists!');
      
      // Try to connect to it directly
      await connection.execute('USE EXPENXIO');
      console.log('✅ Successfully switched to EXPENXIO database!');
      
      // Check tables
      const [tables] = await connection.execute('SHOW TABLES');
      console.log(`   Found ${tables.length} tables`);
    } else {
      console.log('⚠️  EXPENXIO database does not exist');
    }
    
    await connection.end();
  } catch (error) {
    console.log('❌ EXPENXIO database check failed:', error.message);
  }

  console.log('\n🎯 Connection Test Complete!');
};

// Provide solutions based on test results
const provideSolutions = () => {
  console.log('\n💡 Possible Solutions:');
  console.log('1. Try connecting with MySQL client:');
  console.log('   mysql -h localhost -P 8800 -u root -p');
  console.log('\n2. Check MySQL user permissions:');
  console.log('   GRANT ALL PRIVILEGES ON *.* TO \'root\'@\'localhost\';');
  console.log('   FLUSH PRIVILEGES;');
  console.log('\n3. Reset MySQL root password if needed');
  console.log('\n4. Check if password contains special characters that need escaping');
  console.log('\n5. Try creating a new MySQL user for the application:');
  console.log('   CREATE USER \'expenxio\'@\'localhost\' IDENTIFIED BY \'your_password\';');
  console.log('   GRANT ALL PRIVILEGES ON EXPENXIO.* TO \'expenxio\'@\'localhost\';');
  console.log('   FLUSH PRIVILEGES;');
};

// Run tests
testConnections()
  .then(() => {
    provideSolutions();
  })
  .catch(error => {
    console.error('Test runner failed:', error);
    provideSolutions();
  });