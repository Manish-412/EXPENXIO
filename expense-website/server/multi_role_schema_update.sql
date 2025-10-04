-- Update EXPENXIO database schema for multi-role approval system
USE EXPENXIO;

-- Update users table to support Finance and Director roles and their IDs
ALTER TABLE users 
MODIFY COLUMN role ENUM('Admin', 'Director', 'Finance', 'Manager', 'Employee', 'Accountant', 'HR') NOT NULL;

-- Add employee_id, manager_id, finance_id, director_id columns if they don't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS employee_id VARCHAR(50) UNIQUE NULL AFTER department,
ADD COLUMN IF NOT EXISTS manager_id VARCHAR(50) UNIQUE NULL AFTER employee_id,
ADD COLUMN IF NOT EXISTS finance_id VARCHAR(50) UNIQUE NULL AFTER manager_id,
ADD COLUMN IF NOT EXISTS director_id VARCHAR(50) UNIQUE NULL AFTER finance_id;

-- Create indexes for the new ID columns
CREATE INDEX idx_users_employee_id ON users(employee_id);
CREATE INDEX idx_users_manager_id ON users(manager_id);
CREATE INDEX idx_users_finance_id ON users(finance_id);
CREATE INDEX idx_users_director_id ON users(director_id);

-- Update expenses table to support multi-role approval workflow
-- Add new status columns for Finance and Director approval
ALTER TABLE expenses 
ADD COLUMN IF NOT EXISTS finance_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' AFTER manager_comments,
ADD COLUMN IF NOT EXISTS finance_approved_at TIMESTAMP NULL AFTER finance_status,
ADD COLUMN IF NOT EXISTS finance_comments TEXT AFTER finance_approved_at,
ADD COLUMN IF NOT EXISTS director_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending' AFTER finance_comments,
ADD COLUMN IF NOT EXISTS director_approved_at TIMESTAMP NULL AFTER director_status,
ADD COLUMN IF NOT EXISTS director_comments TEXT AFTER director_approved_at;

-- Add additional expense detail columns that were mentioned in the system
ALTER TABLE expenses 
ADD COLUMN IF NOT EXISTS merchant VARCHAR(255) AFTER category,
ADD COLUMN IF NOT EXISTS project VARCHAR(255) AFTER merchant,
ADD COLUMN IF NOT EXISTS payment_method VARCHAR(100) AFTER project,
ADD COLUMN IF NOT EXISTS tags JSON AFTER payment_method,
ADD COLUMN IF NOT EXISTS notes TEXT AFTER tags;

-- Create indexes for the new status columns for better query performance
CREATE INDEX idx_expenses_finance_status ON expenses(finance_status);
CREATE INDEX idx_expenses_director_status ON expenses(director_status);
CREATE INDEX idx_expenses_merchant ON expenses(merchant);
CREATE INDEX idx_expenses_project ON expenses(project);
CREATE INDEX idx_expenses_payment_method ON expenses(payment_method);

-- Update the overall expense status enum to include more statuses if needed
ALTER TABLE expenses 
MODIFY COLUMN status ENUM('pending', 'manager_approved', 'finance_approved', 'director_approved', 'approved', 'rejected') DEFAULT 'pending';

-- Create a view for the multi-role approval workflow
CREATE OR REPLACE VIEW expense_approval_workflow AS
SELECT 
    e.id,
    e.employee_id,
    u.name as employee_name,
    e.description,
    e.amount,
    e.category,
    e.merchant,
    e.project,
    e.payment_method,
    e.expense_date,
    e.receipt_url,
    e.notes,
    e.status as overall_status,
    e.manager_status,
    e.manager_approved_at,
    e.manager_comments,
    e.finance_status,
    e.finance_approved_at,
    e.finance_comments,
    e.director_status,
    e.director_approved_at,
    e.director_comments,
    e.approved_at,
    e.created_at,
    e.updated_at,
    -- Workflow progress calculation
    CASE 
        WHEN e.status = 'approved' THEN 'Fully Approved'
        WHEN e.status = 'rejected' THEN 'Rejected'
        WHEN e.director_status = 'approved' THEN 'Pending Admin Review'
        WHEN e.director_status = 'rejected' THEN 'Director Rejected'
        WHEN e.finance_status = 'approved' THEN 'Pending Director Review'
        WHEN e.finance_status = 'rejected' THEN 'Finance Rejected'
        WHEN e.manager_status = 'approved' THEN 'Pending Finance Review'
        WHEN e.manager_status = 'rejected' THEN 'Manager Rejected'
        ELSE 'Pending Manager Review'
    END as workflow_status,
    -- Progress percentage
    CASE 
        WHEN e.status = 'approved' THEN 100
        WHEN e.status = 'rejected' OR e.director_status = 'rejected' OR e.finance_status = 'rejected' OR e.manager_status = 'rejected' THEN 0
        WHEN e.director_status = 'approved' THEN 80
        WHEN e.finance_status = 'approved' THEN 60
        WHEN e.manager_status = 'approved' THEN 40
        ELSE 20
    END as progress_percentage
FROM expenses e
JOIN users u ON e.employee_id = u.id;

-- Insert sample Finance and Director users for testing
SET @company_id = (SELECT id FROM companies WHERE name = 'Default Company' OR name LIKE '%Company%' LIMIT 1);

-- Insert Finance Manager
INSERT IGNORE INTO users (
    first_name, 
    last_name, 
    email, 
    password, 
    role, 
    company_id, 
    department,
    finance_id,
    is_first_login,
    is_active
) VALUES (
    'Finance',
    'Manager',
    'finance@expenxio.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdOPH6ZzOpZBLu6', -- password: admin123
    'Finance',
    @company_id,
    'Finance',
    'FIN001',
    FALSE,
    TRUE
);

-- Insert Director
INSERT IGNORE INTO users (
    first_name, 
    last_name, 
    email, 
    password, 
    role, 
    company_id, 
    department,
    director_id,
    is_first_login,
    is_active
) VALUES (
    'Company',
    'Director',
    'director@expenxio.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdOPH6ZzOpZBLu6', -- password: admin123
    'Director',
    @company_id,
    'Executive',
    'DIR001',
    FALSE,
    TRUE
);

-- Show updated table structures
DESCRIBE users;
DESCRIBE expenses;

-- Show sample data from the new view
SELECT * FROM expense_approval_workflow LIMIT 5;

COMMIT;