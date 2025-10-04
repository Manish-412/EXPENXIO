import React, { useState, useEffect } from 'react';
import './ExpenseManagement.css';

const ExpenseManagement = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadCompanyExpenses();
  }, []);

  const loadCompanyExpenses = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('http://localhost:5000/api/expenses/company-expenses', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setExpenses(data.expenses);
        }
      }
    } catch (error) {
      console.error('Error loading company expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateExpenseStatus = async (expenseId, status, comments = '') => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`http://localhost:5000/api/expenses/${expenseId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, comments })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          // Update local state
          setExpenses(prev => prev.map(expense => 
            expense.id === expenseId ? { ...expense, status } : expense
          ));
          setShowModal(false);
          setSelectedExpense(null);
          alert(`Expense ${status.toLowerCase()} successfully!`);
        } else {
          alert('Error: ' + result.message);
        }
      }
    } catch (error) {
      console.error('Error updating expense status:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleViewExpense = (expense) => {
    setSelectedExpense(expense);
    setShowModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '#ff9800';
      case 'Approved': return '#4caf50';
      case 'Rejected': return '#f44336';
      case 'In Progress': return '#2196f3';
      default: return '#9e9e9e';
    }
  };

  const filteredExpenses = expenses.filter(expense => {
    if (filter === 'all') return true;
    return expense.status.toLowerCase() === filter.toLowerCase();
  });

  const getExpenseStats = () => {
    const stats = {
      total: expenses.length,
      pending: expenses.filter(e => e.status === 'Pending').length,
      approved: expenses.filter(e => e.status === 'Approved').length,
      rejected: expenses.filter(e => e.status === 'Rejected').length,
      totalAmount: expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0)
    };
    return stats;
  };

  const stats = getExpenseStats();

  if (loading) {
    return <div className="expense-loading">Loading expenses...</div>;
  }

  return (
    <div className="expense-management">
      <div className="expense-header">
        <h2>Expense Management</h2>
        <p>Review and manage employee expense submissions</p>
      </div>

      {/* Statistics Cards */}
      <div className="expense-stats">
        <div className="stat-card">
          <h3>Total Expenses</h3>
          <p className="stat-number">{stats.total}</p>
          <p className="stat-amount">${stats.totalAmount.toLocaleString()}</p>
        </div>
        <div className="stat-card pending">
          <h3>Pending Review</h3>
          <p className="stat-number">{stats.pending}</p>
        </div>
        <div className="stat-card approved">
          <h3>Approved</h3>
          <p className="stat-number">{stats.approved}</p>
        </div>
        <div className="stat-card rejected">
          <h3>Rejected</h3>
          <p className="stat-number">{stats.rejected}</p>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="expense-filters">
        <button 
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          All Expenses
        </button>
        <button 
          className={filter === 'pending' ? 'active' : ''}
          onClick={() => setFilter('pending')}
        >
          Pending ({stats.pending})
        </button>
        <button 
          className={filter === 'approved' ? 'active' : ''}
          onClick={() => setFilter('approved')}
        >
          Approved ({stats.approved})
        </button>
        <button 
          className={filter === 'rejected' ? 'active' : ''}
          onClick={() => setFilter('rejected')}
        >
          Rejected ({stats.rejected})
        </button>
      </div>

      {/* Expenses Table */}
      <div className="expenses-table">
        {filteredExpenses.length === 0 ? (
          <div className="no-expenses">
            <p>No {filter === 'all' ? '' : filter} expenses found.</p>
            {filter === 'all' && (
              <p>Employees haven't submitted any expenses yet.</p>
            )}
          </div>
        ) : (
          <div className="table-container">
            <div className="table-header">
              <span>Employee</span>
              <span>Date</span>
              <span>Category</span>
              <span>Description</span>
              <span>Amount</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            
            {filteredExpenses.map(expense => (
              <div key={expense.id} className="table-row">
                <span className="employee-name">{expense.employee_name}</span>
                <span>{new Date(expense.expense_date).toLocaleDateString()}</span>
                <span className="category">{expense.category}</span>
                <span className="description">{expense.description}</span>
                <span className="amount">${parseFloat(expense.amount).toFixed(2)}</span>
                <span 
                  className="status"
                  style={{ color: getStatusColor(expense.status) }}
                >
                  {expense.status}
                </span>
                <span className="actions">
                  <button 
                    className="view-btn"
                    onClick={() => handleViewExpense(expense)}
                  >
                    View
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expense Detail Modal */}
      {showModal && selectedExpense && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Expense Details</h3>
              <button 
                className="close-btn"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="expense-details">
                <div className="detail-row">
                  <label>Employee:</label>
                  <span>{selectedExpense.employee_name}</span>
                </div>
                <div className="detail-row">
                  <label>Email:</label>
                  <span>{selectedExpense.employee_email}</span>
                </div>
                <div className="detail-row">
                  <label>Amount:</label>
                  <span className="amount-large">
                    {selectedExpense.currency} ${parseFloat(selectedExpense.amount).toFixed(2)}
                  </span>
                </div>
                <div className="detail-row">
                  <label>Category:</label>
                  <span>{selectedExpense.category}</span>
                </div>
                <div className="detail-row">
                  <label>Date:</label>
                  <span>{new Date(selectedExpense.expense_date).toLocaleDateString()}</span>
                </div>
                <div className="detail-row">
                  <label>Description:</label>
                  <span>{selectedExpense.description}</span>
                </div>
                <div className="detail-row">
                  <label>Status:</label>
                  <span 
                    className="status-badge"
                    style={{ color: getStatusColor(selectedExpense.status) }}
                  >
                    {selectedExpense.status}
                  </span>
                </div>
                <div className="detail-row">
                  <label>Submitted:</label>
                  <span>{new Date(selectedExpense.created_at).toLocaleString()}</span>
                </div>
                {selectedExpense.receipt_url && (
                  <div className="detail-row">
                    <label>Receipt:</label>
                    <a 
                      href={`http://localhost:5000${selectedExpense.receipt_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="receipt-link"
                    >
                      View Receipt
                    </a>
                  </div>
                )}
              </div>

              {selectedExpense.status === 'Pending' && (
                <div className="approval-actions">
                  <button 
                    className="approve-btn"
                    onClick={() => updateExpenseStatus(selectedExpense.id, 'Approved')}
                  >
                    Approve
                  </button>
                  <button 
                    className="reject-btn"
                    onClick={() => updateExpenseStatus(selectedExpense.id, 'Rejected')}
                  >
                    Reject
                  </button>
                  <button 
                    className="progress-btn"
                    onClick={() => updateExpenseStatus(selectedExpense.id, 'In Progress')}
                  >
                    Mark In Progress
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseManagement;