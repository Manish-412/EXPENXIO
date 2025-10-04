-- Update the users table to match the application's expected schema
USE EXPENXIO;

-- First, let's alter the existing users table to match what the app expects
ALTER TABLE users 
ADD COLUMN first_name VARCHAR(255) AFTER id,
ADD COLUMN last_name VARCHAR(255) AFTER first_name,
ADD COLUMN department VARCHAR(100) AFTER role,
ADD COLUMN is_first_login BOOLEAN DEFAULT TRUE AFTER department,
ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER is_first_login,
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Change password_hash to password to match the app
ALTER TABLE users CHANGE COLUMN password_hash password VARCHAR(255) NOT NULL;

-- Update the role enum to match what the app expects (lowercase)
ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'manager', 'employee', 'accountant', 'hr') NOT NULL;

-- If you have any existing data, you might want to split the name into first_name and last_name
-- For now, let's set default values if there are existing records
UPDATE users SET 
    first_name = SUBSTRING_INDEX(name, ' ', 1),
    last_name = CASE 
        WHEN LOCATE(' ', name) > 0 THEN SUBSTRING(name, LOCATE(' ', name) + 1)
        ELSE ''
    END
WHERE first_name IS NULL OR first_name = '';

-- Now we can drop the old name column (optional - you might want to keep it for backup)
-- ALTER TABLE users DROP COLUMN name;

-- Insert a default admin user for testing (password: admin123)
-- Note: This password hash is for 'admin123' - change this in production
INSERT IGNORE INTO companies (name, default_currency) VALUES ('Default Company', 'USD');

SET @company_id = (SELECT id FROM companies WHERE name = 'Default Company' LIMIT 1);

INSERT IGNORE INTO users (
    first_name, 
    last_name, 
    email, 
    password, 
    role, 
    company_id, 
    department,
    is_first_login,
    is_active
) VALUES (
    'Admin',
    'User',
    'admin@expenxio.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdOPH6ZzOpZBLu6', -- password: admin123
    'admin',
    @company_id,
    'Management',
    FALSE,
    TRUE
);

-- Show the updated structure
DESCRIBE users;