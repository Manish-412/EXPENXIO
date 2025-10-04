-- Complete Database Schema Update for Multi-Role Approval System
-- This script updates the existing EXPENXIO database to support Finance and Director roles

USE EXPENXIO;

-- 1. Update the users table to include Finance and Director roles
ALTER TABLE users 
MODIFY COLUMN role ENUM('Admin', 'Manager', 'Employee', 'Finance', 'Director') NOT NULL;

-- 2. Add Finance and Director ID columns to users table for role-specific identification
ALTER TABLE users
ADD COLUMN financeId VARCHAR(50) NULL UNIQUE,
ADD COLUMN directorId VARCHAR(50) NULL UNIQUE;

-- 3. Add multi-role approval columns to expenses table
ALTER TABLE expenses 
ADD COLUMN manager_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
ADD COLUMN manager_approved_at TIMESTAMP NULL,
ADD COLUMN manager_comments TEXT NULL,
ADD COLUMN finance_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
ADD COLUMN finance_approved_at TIMESTAMP NULL,
ADD COLUMN finance_comments TEXT NULL,
ADD COLUMN director_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
ADD COLUMN director_approved_at TIMESTAMP NULL,
ADD COLUMN director_comments TEXT NULL,
ADD COLUMN admin_comments TEXT NULL,
ADD COLUMN approved_at TIMESTAMP NULL;

-- 4. Add additional helpful columns
ALTER TABLE users
ADD COLUMN is_first_login BOOLEAN DEFAULT TRUE,
ADD COLUMN department VARCHAR(100) NULL;

-- 5. Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_expenses_manager_status ON expenses(manager_status);
CREATE INDEX IF NOT EXISTS idx_expenses_finance_status ON expenses(finance_status);
CREATE INDEX IF NOT EXISTS idx_expenses_director_status ON expenses(director_status);
CREATE INDEX IF NOT EXISTS idx_users_finance_id ON users(financeId);
CREATE INDEX IF NOT EXISTS idx_users_director_id ON users(directorId);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 6. Update existing expenses to have proper initial status for new workflow
-- Set manager_status to 'approved' for already approved expenses
UPDATE expenses 
SET manager_status = 'approved', 
    finance_status = 'approved', 
    director_status = 'approved',
    approved_at = created_at
WHERE status = 'Approved';

-- Set manager_status to 'rejected' for rejected expenses
UPDATE expenses 
SET manager_status = 'rejected'
WHERE status = 'Rejected';

-- 7. Insert a default company if none exists
INSERT IGNORE INTO companies (name, default_currency) 
VALUES ('Default Company', 'USD');

-- 8. Create a default admin user if none exists
INSERT IGNORE INTO users (email, password_hash, name, role, company_id, is_first_login) 
VALUES (
    'admin@expenxio.com', 
    '$2b$10$8K4/ZGwBSHQZ5BfQcXHnIuhJKhP2JYhHhZwKYOJHYQ2.7HvP9rKVe', -- password: admin123
    'System Admin', 
    'Admin', 
    1,
    FALSE
);

COMMIT;