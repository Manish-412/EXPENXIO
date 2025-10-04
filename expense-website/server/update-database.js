const { executeQuery } = require('./database');

async function addManagerColumns() {
  try {
    console.log('🔄 Adding manager review columns to expenses table...');
    
    // Add manager_comments column
    try {
      await executeQuery(`
        ALTER TABLE expenses 
        ADD COLUMN manager_comments TEXT NULL
      `);
      console.log('✅ Added manager_comments column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️  manager_comments column already exists');
      } else {
        throw error;
      }
    }
    
    // Add manager_reviewed_at column
    try {
      await executeQuery(`
        ALTER TABLE expenses 
        ADD COLUMN manager_reviewed_at TIMESTAMP NULL
      `);
      console.log('✅ Added manager_reviewed_at column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️  manager_reviewed_at column already exists');
      } else {
        throw error;
      }
    }

    // Add additional expense detail columns
    const additionalColumns = [
      { name: 'merchant', type: 'VARCHAR(255) NULL', description: 'Merchant/vendor name' },
      { name: 'project', type: 'VARCHAR(255) NULL', description: 'Project code or name' },
      { name: 'payment_method', type: 'ENUM("Cash", "Credit Card", "Debit Card", "Bank Transfer", "Check", "Other") DEFAULT "Credit Card"', description: 'Payment method used' },
      { name: 'tags', type: 'TEXT NULL', description: 'Comma-separated tags' },
      { name: 'notes', type: 'TEXT NULL', description: 'Additional notes' },
      { name: 'approved_by', type: 'INT NULL', description: 'User ID who approved' },
      { name: 'approved_at', type: 'TIMESTAMP NULL', description: 'When it was approved' },
      { name: 'rejected_by', type: 'INT NULL', description: 'User ID who rejected' },
      { name: 'rejected_at', type: 'TIMESTAMP NULL', description: 'When it was rejected' }
    ];

    for (const column of additionalColumns) {
      try {
        await executeQuery(`
          ALTER TABLE expenses 
          ADD COLUMN ${column.name} ${column.type}
        `);
        console.log(`✅ Added ${column.name} column - ${column.description}`);
      } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
          console.log(`ℹ️  ${column.name} column already exists`);
        } else {
          throw error;
        }
      }
    }

    // Update status enum to include Manager Approved/Rejected
    try {
      await executeQuery(`
        ALTER TABLE expenses 
        MODIFY COLUMN status ENUM(
          'Pending', 
          'Manager Approved', 
          'Manager Rejected', 
          'Approved', 
          'Rejected', 
          'In Progress'
        ) NOT NULL DEFAULT 'Pending'
      `);
      console.log('✅ Updated status enum with Manager statuses');
    } catch (error) {
      console.log('ℹ️  Status enum update may have already been applied');
    }
    
    console.log('✅ Database update completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error updating database:', error);
    process.exit(1);
  }
}

addManagerColumns();