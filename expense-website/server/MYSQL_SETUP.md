# 🔧 MySQL Setup Instructions

## Problem Identified
The root user authentication is failing. This is common in newer MySQL installations where the root user might be configured for socket authentication or have restricted access.

## 📋 Solution Steps

### Option 1: Using MySQL Workbench (Recommended)

1. **Open MySQL Workbench**
2. **Connect to your MySQL server** (you should be able to connect since it's running)
3. **Run these SQL commands** in a new query tab:

```sql
-- Create a dedicated user for the application
CREATE USER 'expenxio'@'localhost' IDENTIFIED BY 'expenxio123';

-- Grant all privileges on all databases (or just EXPENXIO if preferred)
GRANT ALL PRIVILEGES ON *.* TO 'expenxio'@'localhost';

-- Apply the changes
FLUSH PRIVILEGES;

-- Create the EXPENXIO database
CREATE DATABASE IF NOT EXISTS EXPENXIO;

-- Verify the user was created
SELECT User, Host FROM mysql.user WHERE User = 'expenxio';

-- Show granted privileges
SHOW GRANTS FOR 'expenxio'@'localhost';
```

4. **Update your .env file** with the new credentials:
```env
DB_USER=expenxio
DB_PASSWORD=expenxio123
```

### Option 2: Using Command Prompt (if MySQL is in PATH)

Find your MySQL installation directory (usually `C:\Program Files\MySQL\MySQL Server 8.0\bin\`) and run:

```cmd
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -h localhost -P 8800 -u root -p
```

Then run the same SQL commands as above.

### Option 3: Reset Root Password (if needed)

If you need to reset the root password:

1. Stop MySQL service
2. Start MySQL with `--skip-grant-tables`
3. Connect and reset password
4. Restart MySQL normally

## 🎯 After Setup

Once you've created the new user, update your `.env` file and test the connection:

1. **Update .env:**
```env
DB_USER=expenxio
DB_PASSWORD=expenxio123
```

2. **Test the new connection:**
```bash
npm run test-connection
```

3. **If successful, run setup:**
```bash
npm run setup
```

4. **Start the server:**
```bash
npm start
```

## 🔍 Verification Commands

After creating the user, you can verify with these SQL commands:

```sql
-- Check if user exists
SELECT User, Host, authentication_string FROM mysql.user WHERE User = 'expenxio';

-- Check privileges
SHOW GRANTS FOR 'expenxio'@'localhost';

-- Test database access
USE EXPENXIO;
SHOW TABLES;
```

## 📝 Notes

- The password `expenxio123` is simple for testing. Change it to something secure in production.
- You can restrict privileges to only the EXPENXIO database if preferred:
  ```sql
  GRANT ALL PRIVILEGES ON EXPENXIO.* TO 'expenxio'@'localhost';
  ```
- Make sure to run `FLUSH PRIVILEGES;` after any user/permission changes.