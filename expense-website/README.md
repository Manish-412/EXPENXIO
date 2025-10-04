# Expenxio - Expense Management System

A full-stack expense management application with React frontend and Node.js backend, integrated with MySQL database.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server 8.0+ (running on port 8800 as shown in your image)
- npm or yarn package manager

### Database Setup

1. **Create the database and tables** using the provided schema:
   ```sql
   -- Execute the SQL schema you provided to create:
   -- - EXPENXIO database
   -- - companies table
   -- - users table  
   -- - expenses table
   -- - expense_approvals table
   -- - password_resets table
   -- - audit_logs table
   ```

2. **Add sample test users** (optional):
   ```bash
   # Navigate to server directory
   cd server
   
   # Generate password hashes
   node utils/generateHashes.js
   
   # Then execute sample_data.sql in your MySQL database
   ```

### Backend Setup

1. **Navigate to server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   - Copy `.env` file and update with your MySQL credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=8800
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=EXPENXIO
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. **Start the backend server:**
   ```bash
   npm start
   # Or for development with auto-reload:
   npm run dev
   ```

   The API will be available at: `http://localhost:5000`

### Frontend Setup

1. **Navigate to main project directory:**
   ```bash
   cd ../
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the React development server:**
   ```bash
   npm start
   ```

   The app will be available at: `http://localhost:3000`

## 🔑 Test Login Credentials

If you've executed the sample data script, you can test with:

-- **Admin:** `admin@expenxio.com` / `password123`
-- **Manager:** `manager@expenxio.com` / `password123`  
-- **Employee:** `employee@expenxio.com` / `password123`

## 🛡️ Security Features

The system implements several security measures:

- **Password Hashing:** bcrypt with salt rounds
- **JWT Authentication:** Secure token-based authentication
- **Rate Limiting:** Protection against brute force attacks
- **Account Locking:** Automatic lockout after failed attempts
- **Audit Logging:** Complete audit trail of user actions
- **Input Validation:** Server-side validation with express-validator
- **CORS Protection:** Configured for specific origins

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout  
- `GET /api/auth/verify` - Verify JWT token

### Health Check
- `GET /api/health` - Server health status

## 🗂️ Project Structure

```
expense-website/
├── public/           # Static files
├── src/             # React frontend
│   ├── Login.js     # Login component
│   ├── Login.css    # Login styles
│   └── App.js       # Main app component
├── server/          # Backend API
│   ├── controllers/ # Route controllers
│   ├── routes/      # API routes
│   ├── utils/       # Utility functions
│   ├── database.js  # Database connection
│   ├── server.js    # Express server
│   └── .env         # Environment variables
└── package.json     # Frontend dependencies
```

## 🔧 Development

### Backend Development
```bash
cd server
npm run dev  # Starts with nodemon for auto-reload
```

### Frontend Development
```bash
npm start    # Starts React dev server with hot reload
```

## 🐛 Troubleshooting

### Database Connection Issues
1. Verify MySQL is running on port 8800
2. Check credentials in `.env` file
3. Ensure EXPENXIO database exists
4. Check firewall settings

### Frontend API Connection Issues
1. Verify backend server is running on port 5000
2. Check CORS configuration in `server.js`
3. Ensure no proxy conflicts

### Login Issues
1. Verify user exists in database
2. Check password hash generation
3. Review server logs for detailed errors
4. Ensure JWT_SECRET is set correctly

## 📈 Next Steps

After successful login integration, you can extend the system with:

- Dashboard component
- Expense submission forms
- Approval workflows
- Reports and analytics
- User management
- Company settings

## 🤝 Support

For issues or questions, check the server logs and ensure all environment variables are properly configured.