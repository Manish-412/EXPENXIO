const { executeQuery } = require('./database');

async function fixPaymentMethodColumn() {
  try {
    console.log('🔧 Checking payment_method column...');
    
    // Check current column definition
    const columnInfo = await executeQuery(`
      SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'EXPENXIO' 
      AND TABLE_NAME = 'expenses' 
      AND COLUMN_NAME = 'payment_method'
    `);
    
    console.log('Current payment_method column info:', columnInfo);
    
    if (columnInfo.length > 0) {
      const currentColumn = columnInfo[0];
      console.log(`Current definition: ${currentColumn.DATA_TYPE}(${currentColumn.CHARACTER_MAXIMUM_LENGTH})`);
      
      // Check if it's ENUM or too short VARCHAR
      if (currentColumn.DATA_TYPE === 'enum' || currentColumn.CHARACTER_MAXIMUM_LENGTH < 100) {
        console.log('❌ Payment method column needs to be updated');
        
        // Drop the column and recreate it as VARCHAR(100)
        await executeQuery('ALTER TABLE expenses DROP COLUMN payment_method');
        console.log('✅ Dropped old payment_method column');
        
        await executeQuery('ALTER TABLE expenses ADD COLUMN payment_method VARCHAR(100) DEFAULT NULL AFTER project');
        console.log('✅ Added new payment_method column as VARCHAR(100)');
      } else {
        console.log('✅ Payment method column is already correct');
      }
    } else {
      console.log('❌ Payment method column does not exist, creating it...');
      await executeQuery('ALTER TABLE expenses ADD COLUMN payment_method VARCHAR(100) DEFAULT NULL AFTER project');
      console.log('✅ Created payment_method column');
    }
    
    // Verify the fix
    const newColumnInfo = await executeQuery(`
      SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'EXPENXIO' 
      AND TABLE_NAME = 'expenses' 
      AND COLUMN_NAME = 'payment_method'
    `);
    
    console.log('New payment_method column info:', newColumnInfo);
    console.log('🎉 Payment method column fixed successfully!');
    
  } catch (error) {
    console.error('❌ Error fixing payment_method column:', error);
  } finally {
    process.exit(0);
  }
}

fixPaymentMethodColumn();