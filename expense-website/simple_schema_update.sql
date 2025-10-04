-- Simplified Database Schema Update for Multi-Role Approval System
USE EXPENXIO;

-- 1. Update the users table to include Finance and Director roles
ALTER TABLE users 
MODIFY COLUMN role ENUM('Admin', 'Manager', 'Employee', 'Finance', 'Director') NOT NULL;

-- 2. Add Finance and Director ID columns to users table
ALTER TABLE users
ADD COLUMN financeId VARCHAR(50) NULL,
ADD COLUMN directorId VARCHAR(50) NULL;

-- 3. Add multi-role approval columns to expenses table
ALTER TABLE expenses 
ADD COLUMN manager_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
ADD COLUMN manager_approved_at TIMESTAMP NULL,
ADD COLUMN manager_comments TEXT NULL;

ALTER TABLE expenses 
ADD COLUMN finance_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
ADD COLUMN finance_approved_at TIMESTAMP NULL,
ADD COLUMN finance_comments TEXT NULL;

ALTER TABLE expenses 
ADD COLUMN director_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
ADD COLUMN director_approved_at TIMESTAMP NULL,
ADD COLUMN director_comments TEXT NULL;

ALTER TABLE expenses 
ADD COLUMN admin_comments TEXT NULL,
ADD COLUMN approved_at TIMESTAMP NULL;

-- 4. Add additional helpful columns
ALTER TABLE users
ADD COLUMN is_first_login BOOLEAN DEFAULT TRUE,
ADD COLUMN department VARCHAR(100) NULL;

-- 5. Update existing expenses to have proper initial status
UPDATE expenses 
SET manager_status = 'approved', 
    finance_status = 'approved', 
    director_status = 'approved',
    approved_at = created_at
WHERE status = 'Approved';

UPDATE expenses 
SET manager_status = 'rejected'
WHERE status = 'Rejected';

-- 6. Insert a default company if none exists
INSERT IGNORE INTO companies (name, default_currency) 
VALUES ('Default Company', 'USD');

-- 7. Create indexes (without IF NOT EXISTS)
CREATE INDEX idx_expenses_manager_status ON expenses(manager_status);
CREATE INDEX idx_expenses_finance_status ON expenses(finance_status);
CREATE INDEX idx_expenses_director_status ON expenses(director_status);
CREATE INDEX idx_users_role ON users(role);