# Database Connection Troubleshooting

## 🔧 Quick Fix Steps

### 1. Test Database Setup
```bash
cd server
npm run setup
```

### 2. Common Issues & Solutions

#### ❌ Access Denied Error
**Error:** `Access denied for user 'root'@'localhost'`

**Solutions:**
1. **Check MySQL credentials:**
   ```env
   DB_USER=root
   DB_PASSWORD=your_actual_password
   ```

2. **Verify MySQL is running:**
   ```bash
   # Check if MySQL service is running
   Get-Service MySQL*
   ```

3. **Test MySQL connection manually:**
   ```bash
   mysql -h localhost -P 8800 -u root -p
   ```

#### ❌ Connection Refused
**Error:** `ECONNREFUSED`

**Solutions:**
1. **Check if MySQL is running on port 8800:**
   ```bash
   netstat -an | findstr 8800
   ```

2. **Verify port in MySQL configuration**

#### ❌ Database Not Found
**Error:** `Unknown database 'EXPENXIO'`

**Solution:**
```sql
CREATE DATABASE IF NOT EXISTS EXPENXIO;
```

### 3. MySQL Configuration Check

Your MySQL should be configured with:
- **Host:** localhost
- **Port:** 8800
- **User:** root
- **Password:** (as set in .env)
- **Database:** EXPENXIO

### 4. Create Database Schema

If the database exists but tables are missing, run this SQL:

```sql
USE EXPENXIO;

-- Your existing schema here --
CREATE TABLE companies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    default_currency VARCHAR(3) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add all other tables from your schema...
```

### 5. Test Steps

1. **Run database setup:**
   ```bash
   npm run setup
   ```

2. **If setup succeeds, start server:**
   ```bash
   npm start
   ```

3. **Check server logs for:**
   - ✅ Database connected successfully!
   - 🚀 Server started successfully!

## 📞 Still Having Issues?

1. Check MySQL error logs
2. Verify MySQL user permissions
3. Ensure firewall isn't blocking port 8800
4. Try connecting with a MySQL client first