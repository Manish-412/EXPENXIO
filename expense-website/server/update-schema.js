const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config();

// Database connection configuration
const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  multipleStatements: true // Allow multiple SQL statements
};

async function updateDatabaseSchema() {
  let connection;
  
  try {
    console.log('🔄 Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected successfully!');
    
    // Read the SQL file
    console.log('📖 Reading schema update file...');
    const sqlContent = fs.readFileSync('../simple_schema_update.sql', 'utf8');
    
    // Split SQL statements (simple approach for this use case)
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`🔧 Executing ${statements.length} SQL statements...`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement) {
        try {
          console.log(`   [${i + 1}/${statements.length}] Executing: ${statement.substring(0, 50)}...`);
          await connection.execute(statement);
        } catch (error) {
          if (error.code === 'ER_DUP_FIELDNAME') {
            console.log(`   ⚠️  Column already exists, skipping: ${error.message}`);
          } else if (error.code === 'ER_DUP_ENTRY') {
            console.log(`   ⚠️  Record already exists, skipping: ${error.message}`);
          } else if (error.code === 'ER_DUP_KEYNAME') {
            console.log(`   ⚠️  Index already exists, skipping: ${error.message}`);
          } else {
            console.error(`   ❌ Error executing statement: ${error.message}`);
            throw error;
          }
        }
      }
    }
    
    console.log('✅ Database schema updated successfully!');
    
    // Verify the updates
    console.log('🔍 Verifying schema updates...');
    
    // Check if Finance and Director roles are available
    const [roleResults] = await connection.execute(`
      SHOW COLUMNS FROM users LIKE 'role'
    `);
    console.log('   📊 Available roles:', roleResults[0].Type);
    
    // Check if new columns exist
    const [columnResults] = await connection.execute(`
      DESCRIBE expenses
    `);
    const columnNames = columnResults.map(col => col.Field);
    
    const expectedColumns = ['manager_status', 'finance_status', 'director_status', 'manager_approved_at', 'finance_approved_at', 'director_approved_at'];
    const missingColumns = expectedColumns.filter(col => !columnNames.includes(col));
    
    if (missingColumns.length === 0) {
      console.log('   ✅ All multi-role approval columns are present');
    } else {
      console.log('   ⚠️  Missing columns:', missingColumns);
    }
    
  } catch (error) {
    console.error('❌ Database schema update failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the update
updateDatabaseSchema();