-- Multi-Role Approval System Database Schema Updates
-- This script adds the necessary columns for Finance and Director approval workflow

-- Add Finance approval columns to expenses table
ALTER TABLE expenses 
ADD COLUMN IF NOT EXISTS finance_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS finance_approved_at TIMESTAMP NULL,
ADD COLUMN IF NOT EXISTS finance_comments TEXT NULL;

-- Add Director approval columns to expenses table  
ALTER TABLE expenses
ADD COLUMN IF NOT EXISTS director_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS director_approved_at TIMESTAMP NULL,
ADD COLUMN IF NOT EXISTS director_comments TEXT NULL;

-- Add Finance and Director ID columns to users table for role-specific identification
ALTER TABLE users
ADD COLUMN IF NOT EXISTS financeId VARCHAR(50) NULL UNIQUE,
ADD COLUMN IF NOT EXISTS directorId VARCHAR(50) NULL UNIQUE;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_expenses_finance_status ON expenses(finance_status);
CREATE INDEX IF NOT EXISTS idx_expenses_director_status ON expenses(director_status);
CREATE INDEX IF NOT EXISTS idx_users_finance_id ON users(financeId);
CREATE INDEX IF NOT EXISTS idx_users_director_id ON users(directorId);

-- Update existing expenses to have proper initial status for new workflow
-- Only update expenses that are currently 'pending' and approved by manager
UPDATE expenses 
SET finance_status = 'pending', director_status = 'pending'
WHERE status = 'pending' AND manager_status = 'approved';

-- Ensure data consistency - if an expense is approved, all previous levels should be approved
UPDATE expenses 
SET manager_status = 'approved', finance_status = 'approved', director_status = 'approved'
WHERE status = 'approved';

COMMIT;