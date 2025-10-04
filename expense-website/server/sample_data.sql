-- Sample data for testing the Expenxio login system
-- Execute this script in your MySQL database after creating the tables

-- Insert a sample company
INSERT INTO companies (name, default_currency) VALUES 
('Expenxio', 'USD');

-- Insert a test user (password is 'password123' - hashed with bcrypt)
-- You'll need to run this with the actual bcrypt hash
-- The password hash below is for 'password123' with salt rounds = 10
INSERT INTO users (
    email, 
    password_hash, 
    name, 
    role, 
    company_id, 
    manager_id,
    failed_login_attempts,
    is_locked
) VALUES (
    'admin@expenxio.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password123
    'Admin User',
    'Admin',
    1,
    NULL,
    0,
    FALSE
);

-- Insert another test user (Employee)
INSERT INTO users (
    email, 
    password_hash, 
    name, 
    role, 
    company_id, 
    manager_id,
    failed_login_attempts,
    is_locked
) VALUES (
    'employee@expenxio.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password123
    'John Employee',
    'Employee',
    1,
    1,  -- Managed by Admin User
    0,
    FALSE
);

-- Insert a Manager
INSERT INTO users (
    email, 
    password_hash, 
    name, 
    role, 
    company_id, 
    manager_id,
    failed_login_attempts,
    is_locked
) VALUES (
    'manager@expenxio.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password123
    'Jane Manager',
    'Manager',
    1,
    1,  -- Managed by Admin User
    0,
    FALSE
);

-- Display the created users
SELECT 
    u.id,
    u.email,
    u.name,
    u.role,
    c.name as company_name,
    u.failed_login_attempts,
    u.is_locked
FROM users u
JOIN companies c ON u.company_id = c.id;

-- Test login credentials:
-- Email: admin@expenxio.com, Password: password123
-- Email: manager@expenxio.com, Password: password123  
-- Email: employee@expenxio.com, Password: password123