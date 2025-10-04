const { executeQuery } = require('./database');

async function addUserIdColumns() {
  try {
    console.log('🔄 Adding employee_id and manager_id columns to users table...');
    
    // Add employee_id column
    try {
      await executeQuery(`
        ALTER TABLE users 
        ADD COLUMN employee_id VARCHAR(50) NULL UNIQUE
      `);
      console.log('✅ Added employee_id column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️  employee_id column already exists');
      } else {
        throw error;
      }
    }
    
    // Add manager_id column
    try {
      await executeQuery(`
        ALTER TABLE users 
        ADD COLUMN manager_id VARCHAR(50) NULL UNIQUE
      `);
      console.log('✅ Added manager_id column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️  manager_id column already exists');
      } else {
        throw error;
      }
    }

    // Add index for better performance
    try {
      await executeQuery(`
        CREATE INDEX idx_employee_id ON users(employee_id)
      `);
      console.log('✅ Added index for employee_id');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('ℹ️  Index for employee_id already exists');
      } else {
        console.log('⚠️  Could not add employee_id index:', error.message);
      }
    }

    try {
      await executeQuery(`
        CREATE INDEX idx_manager_id ON users(manager_id)
      `);
      console.log('✅ Added index for manager_id');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('ℹ️  Index for manager_id already exists');
      } else {
        console.log('⚠️  Could not add manager_id index:', error.message);
      }
    }
    
    console.log('✅ Database update completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error updating database:', error);
    process.exit(1);
  }
}

addUserIdColumns();