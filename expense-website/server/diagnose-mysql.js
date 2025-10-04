const mysql = require('mysql2/promise');
require('dotenv').config();

// Test different password formats
const testPasswordFormats = async () => {
  console.log('🔐 Testing Password Format Issues...\n');
  
  const originalPassword = process.env.DB_PASSWORD;
  console.log(`Original password length: ${originalPassword ? originalPassword.length : 'undefined'}`);
  
  // Test different scenarios
  const testScenarios = [
    {
      name: 'Original password',
      password: originalPassword
    },
    {
      name: 'Empty password',
      password: ''
    },
    {
      name: 'URL encoded password',
      password: encodeURIComponent(originalPassword)
    }
  ];

  for (const scenario of testScenarios) {
    console.log(`🔄 Testing: ${scenario.name}`);
    try {
      const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT),
        user: process.env.DB_USER,
        password: scenario.password,
        connectTimeout: 5000,
        ssl: false
      });
      
      console.log('✅ Connection successful!');
      const [result] = await connection.execute('SELECT 1 as test');
      console.log('✅ Query successful!');
      await connection.end();
      
      console.log(`\n🎉 Working configuration found!`);
      console.log(`Password format: ${scenario.name}`);
      return true;
      
    } catch (error) {
      console.log(`❌ Failed: ${error.message}`);
      console.log(`   Error code: ${error.code}\n`);
    }
  }
  
  return false;
};

// Test with different users
const testDifferentUsers = async () => {
  console.log('👤 Testing Different User Configurations...\n');
  
  const userTests = [
    { user: 'root', host: 'localhost' },
    { user: 'root', host: '127.0.0.1' },
    { user: 'root', host: '%' }
  ];

  for (const userTest of userTests) {
    console.log(`🔄 Testing user: ${userTest.user}@${userTest.host}`);
    try {
      const connection = await mysql.createConnection({
        host: userTest.host === '%' ? 'localhost' : userTest.host,
        port: parseInt(process.env.DB_PORT),
        user: userTest.user,
        password: process.env.DB_PASSWORD,
        connectTimeout: 5000
      });
      
      console.log('✅ Connection successful!');
      await connection.end();
      return true;
      
    } catch (error) {
      console.log(`❌ Failed: ${error.message}\n`);
    }
  }
  
  return false;
};

// Create a new database user for the application
const createAppUser = async () => {
  console.log('🆕 Attempting to create application user...\n');
  
  // First, let's try to connect with a working configuration
  // and create a new user for the application
  
  console.log('💡 Manual Setup Required:');
  console.log('Since automatic connection failed, please run these commands in MySQL:');
  console.log('');
  console.log('1. Connect to MySQL as administrator');
  console.log('2. Run these commands:');
  console.log('');
  console.log('   -- Create application user');
  console.log("   CREATE USER 'expenxio'@'localhost' IDENTIFIED BY 'expenxio123';");
  console.log('   ');
  console.log('   -- Grant privileges');
  console.log("   GRANT ALL PRIVILEGES ON *.* TO 'expenxio'@'localhost';");
  console.log('   FLUSH PRIVILEGES;');
  console.log('   ');
  console.log('   -- Create database');
  console.log('   CREATE DATABASE IF NOT EXISTS EXPENXIO;');
  console.log('');
  console.log('3. Update your .env file:');
  console.log('   DB_USER=expenxio');
  console.log('   DB_PASSWORD=expenxio123');
  console.log('');
};

// Main test runner
const runTests = async () => {
  console.log('🚀 Running MySQL Connection Diagnostics...\n');
  
  const passwordWorked = await testPasswordFormats();
  if (passwordWorked) {
    console.log('Password format is correct! Issue might be elsewhere.');
    return;
  }
  
  const userWorked = await testDifferentUsers();
  if (userWorked) {
    console.log('Different user configuration worked!');
    return;
  }
  
  await createAppUser();
};

runTests().catch(console.error);