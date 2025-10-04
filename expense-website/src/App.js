import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './Login';
import Signup from './Signup';
import Dashboard from './Dashboard';
import AdminDashboard from './AdminDashboard';
import EmployeeDashboard from './EmployeeDashboard';
import ManagerDashboard from './ManagerDashboard';
import FinanceDashboard from './FinanceDashboard';
import DirectorDashboard from './DirectorDashboard';
import PasswordReset from './PasswordReset';
import EmployeeDirectory from './components/EmployeeDirectory';
import MyExpenses from './components/MyExpenses';
import './App.css';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/manager" element={<ManagerDashboard />} />
          <Route path="/finance" element={<FinanceDashboard />} />
          <Route path="/director" element={<DirectorDashboard />} />
          <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
          <Route path="/password-reset" element={<PasswordReset />} />
          <Route path="/employees" element={<EmployeeDirectory />} />
          <Route path="/my-expenses" element={<MyExpenses />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
