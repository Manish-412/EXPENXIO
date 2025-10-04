import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './FinanceDashboard.css';

const FinanceDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [activeFilter, setActiveFilter] = useState('pending');
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState({
    totalExpenses: 0,
    pendingApproval: 0,
    approvedExpenses: 0,
    rejectedExpenses: 0,
    totalAmount: 0
  });
  const [loadingExpenses, setLoadingExpenses] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'Finance') {
      navigate('/login');
      return;
    }
    
    setUser(parsedUser);
    setLoading(false);
    loadFinanceExpenses(token);
  }, [navigate]);

  const loadFinanceExpenses = async (token) => {
    try {
      const response = await fetch('http://localhost:5000/api/expenses/finance-expenses', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setExpenses(data.expenses || []);
        calculateStats(data.expenses || []);
      } else {
        console.error('Failed to load expenses');
      }
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoadingExpenses(false);
    }
  };

  const calculateStats = (expensesList) => {
    const stats = {
      totalExpenses: expensesList.length,
      pendingApproval: expensesList.filter(exp => exp.finance_status === 'pending').length,
      approvedExpenses: expensesList.filter(exp => exp.finance_status === 'approved').length,
      rejectedExpenses: expensesList.filter(exp => exp.finance_status === 'rejected').length,
      totalAmount: expensesList.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0)
    };
    setStats(stats);
  };

  const filterExpenses = (expenses, filter) => {
    switch (filter) {
      case 'pending':
        return expenses.filter(exp => exp.finance_status === 'pending');
      case 'approved':
        return expenses.filter(exp => exp.finance_status === 'approved');
      case 'rejected':
        return expenses.filter(exp => exp.finance_status === 'rejected');
      case 'all':
      default:
        return expenses;
    }
  };

  useEffect(() => {
    setFilteredExpenses(filterExpenses(expenses, activeFilter));
  }, [expenses, activeFilter]);

  const handleExpenseAction = async (expenseId, action, comments = '') => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/expenses/${expenseId}/finance-status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: action,
          comments: comments
        })
      });

      if (response.ok) {
        // Reload expenses to reflect changes
        loadFinanceExpenses(token);
        setShowModal(false);
        setSelectedExpense(null);
      } else {
        console.error('Failed to update expense status');
      }
    } catch (error) {
      console.error('Error updating expense:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': { class: 'status-pending', text: 'Pending Finance Review' },
      'approved': { class: 'status-approved', text: 'Finance Approved' },
      'rejected': { class: 'status-rejected', text: 'Finance Rejected' }
    };
    
    const statusInfo = statusMap[status] || { class: 'status-unknown', text: status };
    return <span className={`status-badge ${statusInfo.class}`}>{statusInfo.text}</span>;
  };

  const getWorkflowStatus = (expense) => {
    const steps = [
      { name: 'Manager', status: expense.manager_status, approvedAt: expense.manager_approved_at },
      { name: 'Finance', status: expense.finance_status, approvedAt: expense.finance_approved_at },
      { name: 'Director', status: expense.director_status, approvedAt: expense.director_approved_at },
      { name: 'Admin', status: expense.status, approvedAt: expense.approved_at }
    ];

    return (
      <div className="workflow-status">
        {steps.map((step, index) => (
          <div key={step.name} className={`workflow-step ${step.status || 'pending'}`}>
            <div className="step-indicator">
              {step.status === 'approved' ? '✓' : step.status === 'rejected' ? '✗' : index + 1}
            </div>
            <div className="step-info">
              <span className="step-name">{step.name}</span>
              {step.approvedAt && (
                <span className="step-date">{formatDate(step.approvedAt)}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  return (
    <div className="finance-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <img src="/expenxio-logo.png" alt="EXPENXIO" className="header-logo" />
          <div className="header-info">
            <h1>Finance Dashboard</h1>
            <p>Welcome back, {user?.name}</p>
          </div>
        </div>
        <div className="header-right">
          <span className="user-role">Finance Manager</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.totalExpenses}</h3>
            <p>Total Expenses</p>
          </div>
        </div>
        
        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{stats.pendingApproval}</h3>
            <p>Pending Finance Review</p>
          </div>
        </div>
        
        <div className="stat-card approved">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{stats.approvedExpenses}</h3>
            <p>Finance Approved</p>
          </div>
        </div>
        
        <div className="stat-card rejected">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <h3>{stats.rejectedExpenses}</h3>
            <p>Finance Rejected</p>
          </div>
        </div>
        
        <div className="stat-card amount">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>{formatCurrency(stats.totalAmount)}</h3>
            <p>Total Amount</p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button 
          className={`filter-tab ${activeFilter === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveFilter('pending')}
        >
          Pending Review ({stats.pendingApproval})
        </button>
        <button 
          className={`filter-tab ${activeFilter === 'approved' ? 'active' : ''}`}
          onClick={() => setActiveFilter('approved')}
        >
          Approved ({stats.approvedExpenses})
        </button>
        <button 
          className={`filter-tab ${activeFilter === 'rejected' ? 'active' : ''}`}
          onClick={() => setActiveFilter('rejected')}
        >
          Rejected ({stats.rejectedExpenses})
        </button>
        <button 
          className={`filter-tab ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => setActiveFilter('all')}
        >
          All ({stats.totalExpenses})
        </button>
      </div>

      {/* Expenses List */}
      <div className="expenses-section">
        <h2>Expenses for Finance Review</h2>
        
        {loadingExpenses ? (
          <div className="loading-expenses">Loading expenses...</div>
        ) : filteredExpenses.length === 0 ? (
          <div className="no-expenses">
            <p>No expenses found for the selected filter.</p>
          </div>
        ) : (
          <div className="expenses-grid">
            {filteredExpenses.map(expense => (
              <div key={expense.id} className="expense-card">
                <div className="expense-header">
                  <div className="expense-title">
                    <h3>{expense.description}</h3>
                    <span className="expense-amount">{formatCurrency(expense.amount)}</span>
                  </div>
                  {getStatusBadge(expense.finance_status)}
                </div>
                
                <div className="expense-details">
                  <div className="detail-row">
                    <span className="label">Employee:</span>
                    <span className="value">{expense.employee_name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Date:</span>
                    <span className="value">{formatDate(expense.expense_date)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Category:</span>
                    <span className="value">{expense.category}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Submitted:</span>
                    <span className="value">{formatDate(expense.created_at)}</span>
                  </div>
                </div>

                {/* Workflow Status */}
                {getWorkflowStatus(expense)}

                <div className="expense-actions">
                  <button 
                    onClick={() => {
                      setSelectedExpense(expense);
                      setShowModal(true);
                    }}
                    className="view-details-btn"
                  >
                    View Details
                  </button>
                  
                  {expense.finance_status === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleExpenseAction(expense.id, 'approved')}
                        className="approve-btn"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => handleExpenseAction(expense.id, 'rejected', 'Rejected by Finance')}
                        className="reject-btn"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal for expense details */}
      {showModal && selectedExpense && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Expense Details</h2>
              <button 
                className="close-modal" 
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="expense-full-details">
                <div className="detail-group">
                  <h4>Basic Information</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Description:</label>
                      <span>{selectedExpense.description}</span>
                    </div>
                    <div className="detail-item">
                      <label>Amount:</label>
                      <span>{formatCurrency(selectedExpense.amount)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Category:</label>
                      <span>{selectedExpense.category}</span>
                    </div>
                    <div className="detail-item">
                      <label>Date:</label>
                      <span>{formatDate(selectedExpense.expense_date)}</span>
                    </div>
                  </div>
                </div>

                <div className="detail-group">
                  <h4>Employee Information</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Employee:</label>
                      <span>{selectedExpense.employee_name}</span>
                    </div>
                    <div className="detail-item">
                      <label>Submitted Date:</label>
                      <span>{formatDate(selectedExpense.created_at)}</span>
                    </div>
                  </div>
                </div>

                {selectedExpense.notes && (
                  <div className="detail-group">
                    <h4>Notes</h4>
                    <p>{selectedExpense.notes}</p>
                  </div>
                )}

                {selectedExpense.manager_comments && (
                  <div className="detail-group">
                    <h4>Manager Comments</h4>
                    <p>{selectedExpense.manager_comments}</p>
                  </div>
                )}

                {selectedExpense.finance_comments && (
                  <div className="detail-group">
                    <h4>Finance Comments</h4>
                    <p>{selectedExpense.finance_comments}</p>
                  </div>
                )}

                {selectedExpense.receipt_url && (
                  <div className="detail-group">
                    <h4>Receipt</h4>
                    <a 
                      href={selectedExpense.receipt_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="receipt-link"
                    >
                      View Receipt
                    </a>
                  </div>
                )}

                {/* Workflow Status in Modal */}
                <div className="detail-group">
                  <h4>Approval Workflow</h4>
                  {getWorkflowStatus(selectedExpense)}
                </div>
              </div>
            </div>

            {selectedExpense.finance_status === 'pending' && (
              <div className="modal-actions">
                <button 
                  onClick={() => {
                    const comments = prompt('Add comments (optional):');
                    handleExpenseAction(selectedExpense.id, 'approved', comments || '');
                  }}
                  className="approve-btn"
                >
                  Approve Expense
                </button>
                <button 
                  onClick={() => {
                    const comments = prompt('Reason for rejection:');
                    if (comments) {
                      handleExpenseAction(selectedExpense.id, 'rejected', comments);
                    }
                  }}
                  className="reject-btn"
                >
                  Reject Expense
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FinanceDashboard;