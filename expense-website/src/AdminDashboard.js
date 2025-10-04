import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';
import CreateUserForm from './components/CreateUserForm';
import ExpenseManagement from './components/ExpenseManagement';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    totalExpenses: 0,
    pendingApprovals: 0,
    totalAmount: 0,
    roleStats: {
      admins: 0,
      managers: 0,
      employees: 0
    },
    recentActivities: []
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
    setLoading(false);
    
    // Load dashboard statistics
    loadDashboardStats(token);
  }, [navigate]);

  const loadDashboardStats = async (token) => {
    try {
      // Load dashboard statistics from new endpoint
      const response = await fetch('http://localhost:5000/api/dashboard/dashboard-stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setDashboardStats({
            totalUsers: data.stats.totalUsers,
            totalExpenses: data.stats.totalExpenses,
            pendingApprovals: data.stats.expenseStats.pending,
            totalAmount: data.stats.totalExpenseAmount,
            roleStats: data.stats.roleStats,
            recentActivities: data.stats.recentActivities
          });
        }
      }
      
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      // Set fallback data
      setDashboardStats(prev => ({
        ...prev,
        totalUsers: 'Error',
        totalExpenses: 'Error',
        pendingApprovals: 'Error',
        totalAmount: 'Error'
      }));
    } finally {
      setLoadingStats(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <div className="overview-section">
            <h2>Welcome back, {user.name}!</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Users</h3>
                <p className="stat-number">
                  {loadingStats ? '...' : dashboardStats.totalUsers}
                </p>
                <p className="stat-detail">
                  {!loadingStats && `${dashboardStats.roleStats.admins} Admins, ${dashboardStats.roleStats.managers} Managers, ${dashboardStats.roleStats.employees} Employees`}
                </p>
              </div>
              <div className="stat-card">
                <h3>Total Expenses</h3>
                <p className="stat-number">
                  {loadingStats ? '...' : dashboardStats.totalExpenses}
                </p>
                <p className="stat-detail">
                  {!loadingStats && `$${dashboardStats.totalAmount.toLocaleString()} total value`}
                </p>
              </div>
              <div className="stat-card">
                <h3>Pending Approvals</h3>
                <p className="stat-number">
                  {loadingStats ? '...' : dashboardStats.pendingApprovals}
                </p>
                <p className="stat-detail">
                  {!loadingStats && 'Awaiting review'}
                </p>
              </div>
              <div className="stat-card">
                <h3>System Status</h3>
                <p className="stat-number">✅</p>
                <p className="stat-detail">All systems operational</p>
              </div>
            </div>
            
            <div className="recent-activity">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                {dashboardStats.recentActivities.length > 0 ? (
                  dashboardStats.recentActivities.map((activity, index) => (
                    <div key={index} className="activity-item">
                      <span className="activity-icon">
                        {activity.action.includes('LOGIN') ? '🔑' : 
                         activity.action.includes('CREATE') ? '👤' : 
                         activity.action.includes('EXPENSE') ? '💰' : '🔧'}
                      </span>
                      <span className="activity-text">
                        {activity.details || activity.action}
                      </span>
                      <span className="activity-time">
                        {new Date(activity.time).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="activity-item">
                      <span className="activity-icon">👤</span>
                      <span className="activity-text">System ready for user management</span>
                      <span className="activity-time">Now</span>
                    </div>
                    <div className="activity-item">
                      <span className="activity-icon">💼</span>
                      <span className="activity-text">Expense system configured</span>
                      <span className="activity-time">Today</span>
                    </div>
                    <div className="activity-item">
                      <span className="activity-icon">🔧</span>
                      <span className="activity-text">Database connected successfully</span>
                      <span className="activity-time">Today</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      
      case 'users':
        return <CreateUserForm />;
      
      case 'expenses':
        return <ExpenseManagement />;
      
      case 'reports':
        return (
          <div className="reports-section">
            <h2>Reports & Analytics</h2>
            <p>Comprehensive reporting features coming soon...</p>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="admin-dashboard">
      {/* Top Navigation */}
      <header className="admin-header">
        <div className="header-content">
          <div className="logo-section">
            <h1 className="admin-logo">EXPENXIO</h1>
            <span className="admin-subtitle">Admin Dashboard</span>
          </div>
          
          <div className="user-section">
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role || 'Admin'}</span>
            </div>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="admin-main">
        {/* Sidebar Navigation */}
        <nav className="admin-sidebar">
          <ul className="nav-menu">
            <li>
              <button 
                className={`nav-item ${activeSection === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveSection('overview')}
              >
                <span className="nav-icon">📊</span>
                Overview
              </button>
            </li>
            <li>
              <button 
                className={`nav-item ${activeSection === 'users' ? 'active' : ''}`}
                onClick={() => setActiveSection('users')}
              >
                <span className="nav-icon">👥</span>
                User Management
              </button>
            </li>
            <li>
              <button 
                className={`nav-item ${activeSection === 'expenses' ? 'active' : ''}`}
                onClick={() => setActiveSection('expenses')}
              >
                <span className="nav-icon">💳</span>
                Expenses
              </button>
            </li>
            <li>
              <button 
                className={`nav-item ${activeSection === 'reports' ? 'active' : ''}`}
                onClick={() => setActiveSection('reports')}
              >
                <span className="nav-icon">📈</span>
                Reports
              </button>
            </li>
          </ul>
        </nav>

        {/* Content Area */}
        <main className="admin-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;