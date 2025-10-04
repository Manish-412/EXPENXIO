const bcrypt = require('bcryptjs');

// Utility to generate password hashes for testing
const generatePasswordHash = async (password) => {
  try {
    const saltRounds = 10;
    const hash = await bcrypt.hash(password, saltRounds);
    console.log(`Password: ${password}`);
    console.log(`Hash: ${hash}`);
    console.log('---');
    return hash;
  } catch (error) {
    console.error('Error generating hash:', error);
  }
};

// Generate hashes for common test passwords
const generateTestHashes = async () => {
  console.log('🔐 Generating password hashes for testing...\n');
  
  await generatePasswordHash('password123');
  await generatePasswordHash('admin123');
  await generatePasswordHash('manager123');
  await generatePasswordHash('employee123');
  
  console.log('✅ Password hashes generated successfully!');
  console.log('💡 Copy these hashes into your SQL INSERT statements.');
};

generateTestHashes();