const { executeQuery } = require('./database');

async function checkExpensesSchema() {
  try {
    console.log('🔄 Checking expenses table structure...');
    
    const result = await executeQuery('DESCRIBE expenses');
    console.log('📊 Current expenses table structure:');
    result.forEach(column => {
      console.log(`  - ${column.Field}: ${column.Type} ${column.Null === 'YES' ? '(NULL)' : '(NOT NULL)'} ${column.Key ? `[${column.Key}]` : ''}`);
    });
    
    console.log('\n🔄 Checking recent expenses data...');
    const expenses = await executeQuery('SELECT * FROM expenses ORDER BY created_at DESC LIMIT 3');
    console.log('📋 Recent expenses:', expenses);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error checking schema:', error);
    process.exit(1);
  }
}

checkExpensesSchema();