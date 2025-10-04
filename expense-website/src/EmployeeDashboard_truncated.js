import React, { useState, useEffect } from 'react';
import './WorkflowStatus.css';
import { useNavigate } from 'react-router-dom';
import './EmployeeDashboard.css';

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('profile');
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState({
    totalExpenses: 0,
    pendingApproval: 0,
    approvedExpenses: 0,
    rejectedExpenses: 0
  });
  // form state for creating a new expense
  const [newExpense, setNewExpense] = useState({
    amount: '',
    category: '',
    date: '',
    description: '',
    merchant: '',
    project: '',
    payment_method: '',
    tagsInput: '',
    tags: [],
    receiptDataUrl: null,
    receiptName: '',
    receiptFile: null
  });
  const [notice, setNotice] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    
    // Check if user has employee role
    if (parsedUser.role !== 'Employee') {
      navigate('/admin'); // Redirect non-employees to admin dashboard
      return;
    }

    setUser(parsedUser);
    setLoading(false);
    
    // Load employee data
    loadEmployeeData();
  }, [navigate]);

  const loadEmployeeData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (token) {
        // Fetch expenses from backend API
        const response = await fetch('http://localhost:5000/api/expenses/my-expenses', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setExpenses(data.expenses);
            updateStatsFromExpenses(data.expenses);
            return;
          }
        }
      }
      
      // Fallback to mock data if API fails
      const mockExpenses = [
        {
          id: 1,
          amount: 125.50,
          category: 'Travel',
          description: 'Flight to client meeting',
          expense_date: '2025-10-01',
          status: 'Pending',
          receipt_url: null
        },
        {
          id: 2,
          amount: 45.20,
          category: 'Meals',
          description: 'Business lunch with client',
          expense_date: '2025-10-02',
          status: 'Approved',
          receipt_url: null
        }
      ];

      setExpenses(mockExpenses);
      updateStatsFromExpenses(mockExpenses);

      // Calculate stats
      const pending = mockExpenses.filter(e => e.status === 'Pending').length;
      const approved = mockExpenses.filter(e => e.status === 'Approved').length;
      const rejected = mockExpenses.filter(e => e.status === 'Rejected').length;

      setStats({
        totalExpenses: mockExpenses.length,
        pendingApproval: pending,
        approvedExpenses: approved,
        rejectedExpenses: rejected
      });
      
    } catch (error) {
      console.error('Error loading employee data:', error);
    }
  };

  const saveExpensesToStorage = (list) => {
    try {
      localStorage.setItem('employee_expenses', JSON.stringify(list));
    } catch (err) {
      console.warn('Unable to persist expenses to localStorage', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const updateStatsFromExpenses = (list) => {
    const pending = list.filter(e => e.status === 'Pending').length;
    const approved = list.filter(e => e.status === 'Approved').length;
    const rejected = list.filter(e => e.status === 'Rejected').length;
    setStats({ totalExpenses: list.length, pendingApproval: pending, approvedExpenses: approved, rejectedExpenses: rejected });
  };

  // CTA click: go to create section
  const openCreate = () => {
    // open modal instead of switching to inline create
    setShowCreateModal(true);
  };

  const handleNewExpenseChange = (e) => {
    const { name, value } = e.target;
    if (name === 'tagsInput') {
      const arr = value.split(',').map(t => t.trim()).filter(Boolean);
      setNewExpense((s) => ({ ...s, tagsInput: value, tags: arr }));
      return;
    }
    setNewExpense((s) => ({ ...s, [name]: value }));
  };

  const handleReceiptFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setNewExpense(s => ({ ...s, receiptDataUrl: reader.result, receiptName: file.name }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveReceipt = () => {
    setNewExpense(s => ({ ...s, receiptDataUrl: null, receiptName: '' }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    
    // Simple validation
    const amt = parseFloat(newExpense.amount);
    if (!newExpense.category || !newExpense.date || !newExpense.description || Number.isNaN(amt) || amt <= 0) {
      alert('Please fill in required fields: category, date, description and a valid amount > 0.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Authentication required. Please log in again.');
        navigate('/login');
        return;
      }

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('amount', amt);
      formData.append('category', newExpense.category);
      formData.append('description', newExpense.description);
      formData.append('expense_date', newExpense.date);
      
      // Optional fields
      if (newExpense.merchant) formData.append('merchant', newExpense.merchant);
      if (newExpense.project) formData.append('project', newExpense.project);
      if (newExpense.payment_method) formData.append('payment_method', newExpense.payment_method);
      if (newExpense.tags.length > 0) formData.append('tags', JSON.stringify(newExpense.tags));
      
      // Add receipt file if uploaded
      if (newExpense.receiptFile) {
        formData.append('receipt', newExpense.receiptFile);
      }

      // Submit to backend API
      const response = await fetch('http://localhost:5000/api/expenses/submit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        // Show success message
        setNotice('Expense submitted successfully — pending approval');
        
        // Reload expenses from backend
        await loadEmployeeData();
        
        // Reset form
        setNewExpense({ 
          amount: '', 
          category: '', 
          date: '', 
          description: '', 
          merchant: '', 
          project: '', 
          payment_method: '', 
          tagsInput: '', 
          tags: [], 
          receiptDataUrl: null, 
          receiptName: '',
          receiptFile: null
        });
        
        // Switch to expenses view and close modal
        setShowCreateModal(false);
        setActiveSection('expenses');
      } else {
        alert('Error submitting expense: ' + result.message);
      }
      
    } catch (error) {
      console.error('Error submitting expense:', error);
      alert('Network error. Please check your connection and try again.');
    }
    
    // Clear notice after 3 seconds
    setTimeout(() => setNotice(null), 3000);
  };

  // Debug helper: call submit handler without relying on native form submission
  const handleQuickSubmit = () => {
    // create a fake event with preventDefault to satisfy handler
    const fakeEvent = { preventDefault: () => {} };
    handleCreateSubmit(fakeEvent);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '#ff9800';
      case 'Approved': return '#4caf50';
      case 'Rejected': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  // Get detailed workflow status for multi-role approval
  const getWorkflowStatus = (expense) => {
    const steps = [
      { 
        name: 'Manager', 
        status: expense.manager_status === 'approved' ? 'approved' : 
                expense.manager_status === 'rejected' ? 'rejected' : 'pending', 
        approvedAt: expense.manager_approved_at,
        comments: expense.manager_comments
      },
      { 
        name: 'Finance', 
        status: expense.finance_status === 'approved' ? 'approved' : 
                expense.finance_status === 'rejected' ? 'rejected' : 
                expense.manager_status === 'approved' ? 'pending' : 'not-reached', 
        approvedAt: expense.finance_approved_at,
        comments: expense.finance_comments
      },
      { 
        name: 'Director', 
        status: expense.director_status === 'approved' ? 'approved' : 
                expense.director_status === 'rejected' ? 'rejected' : 
                expense.finance_status === 'approved' ? 'pending' : 'not-reached', 
        approvedAt: expense.director_approved_at,
        comments: expense.director_comments
      },
      { 
        name: 'Admin', 
        status: expense.status === 'approved' ? 'approved' : 
                expense.status === 'rejected' ? 'rejected' :
                expense.director_status === 'approved' ? 'pending' : 'not-reached', 
        approvedAt: expense.approved_at,
        comments: expense.admin_comments
      }
    ];

    return steps;
  };

  // Get overall workflow progress text
  const getWorkflowStatusText = (expense) => {
    if (expense.status === 'approved') return 'Fully Approved ✅';
    if (expense.status === 'rejected') return 'Rejected ❌';
    if (expense.director_status === 'rejected') return 'Director Rejected ❌';
    if (expense.finance_status === 'rejected') return 'Finance Rejected ❌';
    if (expense.manager_status === 'rejected') return 'Manager Rejected ❌';
    
    if (expense.director_status === 'approved') return 'Pending Admin Review ⏳';
    if (expense.finance_status === 'approved') return 'Pending Director Review ⏳';
    if (expense.manager_status === 'approved') return 'Pending Finance Review ⏳';
    
    return 'Pending Manager Review ⏳';
  };

  // Get workflow progress percentage
  const getWorkflowProgress = (expense) => {
    if (expense.status === 'approved') return 100;
    if (expense.status === 'rejected' || 
        expense.director_status === 'rejected' || 
        expense.finance_status === 'rejected' || 
        expense.manager_status === 'rejected') return 0;
    
    if (expense.director_status === 'approved') return 80;
    if (expense.finance_status === 'approved') return 60;
    if (expense.manager_status === 'approved') return 40;
    
    return 20;
  };

  const getCategoryTotal = (category) => {
    return expenses
      .filter(expense => expense.category === category)
      .reduce((total, expense) => total + parseFloat(expense.amount || 0), 0);
  };

  if (loading) {
    return <div className="employee-loading">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="employee-dashboard">
      {/* Header */}
      <header className="employee-header">
        <div className="header-content">
          <div className="logo-section">
            <img src="/expenxio-logo.png" alt="Expenxio" className="logo" />
          </div>

          <div className="header-title">
            <h1>Employee Dashboard</h1>
          </div>

          <div className="user-section">
            <div className="user-profile-section">
              <div className="user-avatar-small">
                {profileImage ? (
                  <img src={profileImage} alt="Profile" className="user-profile-img" />
                ) : (
                  <span className="user-initials">{user.name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}</span>
                )}
              </div>
              <span className="user-name">{user.name}</span>
              <button className="logout-btn" onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="employee-nav">
        <button 
          className={`nav-btn ${activeSection === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveSection('profile')}
        >
          Profile
        </button>
        <button 
          className={`nav-btn ${activeSection === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveSection('overview')}
        >
          Overview
        </button>
        <button 
          className={`nav-btn ${activeSection === 'expenses' ? 'active' : ''}`}
          onClick={() => setActiveSection('expenses')}
        >
          My Expenses
        </button>
        <button 
          className={`nav-btn ${activeSection === 'create' ? 'active' : ''}`}
          onClick={() => setActiveSection('create')}
        >
          Submit Expense
        </button>
      </nav>

      {/* Overview Section */}
      {activeSection === 'overview' && (
        <>
          <section className="tracker-header">
            <div className="header-left">
              <h1 className="tracker-title">PERSONAL<br />EXPENSES TRACKER</h1>
              <div className="tracker-illustration">
                <div className="illustration-placeholder">📊</div>
              </div>
            </div>
            <div className="header-right">
              <div className="month-expenses">
                <h2>EXPENSE THIS MONTH</h2>
                <div className="expense-categories">
                  <div className="expense-card housing">
                    <span className="category-label">HOUSING</span>
                    <span className="category-amount">${getCategoryTotal('Housing').toFixed(2)}</span>
                    <span className="month-label">This month</span>
                  </div>
                  <div className="expense-card food">
                    <span className="category-label">FOOD & DRINK</span>
                    <span className="category-amount">${getCategoryTotal('Meals').toFixed(2)}</span>
                    <span className="month-label">This month</span>
                  </div>
                  <div className="expense-card transport">
                    <span className="category-label">TRANSPORT</span>
                    <span className="category-amount">${getCategoryTotal('Transportation').toFixed(2)}</span>
                    <span className="month-label">This month</span>
                  </div>
                  <div className="expense-card entertainment">
                    <span className="category-label">ENTERTAINMENT</span>
                    <span className="category-amount">${getCategoryTotal('Entertainment').toFixed(2)}</span>
                    <span className="month-label">This month</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="tracker-bottom">
            <div className="expenses-list-section">
              <div className="expenses-header">
                <h2>RECENT EXPENSES</h2>
                <button className="add-expense-btn" onClick={openCreate}>+ Add Expense</button>
              </div>
              <div className="expenses-table">
                <div className="table-header">
                  <span>EXPENSE</span>
                  <span>AMOUNT</span>
                  <span>CATEGORY</span>
                  <span>DATE</span>
                </div>
                <div className="table-body">
                  {expenses.slice(0, 5).map((expense) => (
                    <div key={expense.id} className="table-row">
                      <span className="expense-name">{expense.description || expense.merchant || 'Expense'}</span>
                      <span className="expense-amount">${expense.amount}</span>
                      <span className={`expense-category category-${expense.category.toLowerCase().replace(/\s+/g, '-')}`}>
                        {expense.category}
                      </span>
                      <span className="expense-date">{expense.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="chart-section">
              <h2>EXPENSES CHART</h2>
              <div className="stats-overview">
                <div className="stat-item">
                  <span className="stat-label">Total Expenses</span>
                  <span className="stat-value">{stats.totalExpenses}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Pending</span>
                  <span className="stat-value pending">{stats.pendingApproval}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Approved</span>
                  <span className="stat-value approved">{stats.approvedExpenses}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Rejected</span>
                  <span className="stat-value rejected">{stats.rejectedExpenses}</span>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* My Expenses Section */}
      {activeSection === 'expenses' && (
        <section className="expenses-page">
          <div className="page-header">
            <h1>My Expenses</h1>
            <button className="add-expense-btn" onClick={openCreate}>+ Add New Expense</button>
          </div>
          
          <div className="expenses-filters">
            <select className="filter-select">
              <option value="all">All Categories</option>
              <option value="travel">Travel</option>
              <option value="meals">Meals</option>
              <option value="office">Office Supplies</option>
              <option value="transport">Transportation</option>
            </select>
            <select className="filter-select">
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="expenses-full-table">
            <div className="table-header">
              <span>DATE</span>
              <span>DESCRIPTION</span>
              <span>MERCHANT</span>
              <span>CATEGORY</span>
              <span>AMOUNT</span>
              <span>APPROVAL STATUS</span>
              <span>RECEIPT</span>
            </div>
            <div className="table-body">
              {expenses.map((expense) => (
                <div key={expense.id} className="table-row">
                  <span className="expense-date">{expense.date}</span>
                  <span className="expense-description">{expense.description}</span>
                  <span className="expense-merchant">{expense.merchant || '-'}</span>
                  <span className={`expense-category category-${expense.category.toLowerCase().replace(/\s+/g, '-')}`}>
                    {expense.category}
                  </span>
                  <span className="expense-amount">${expense.amount}</span>
                  <span className="workflow-status-cell">
                    <div className="workflow-status-container">
                      <div className="workflow-text">
                        {getWorkflowStatusText(expense)}
                      </div>
                      <div className="workflow-progress">
                        <div 
                          className="progress-bar" 
                          style={{ width: `${getWorkflowProgress(expense)}%` }}
                        ></div>
                      </div>
                      <div className="workflow-steps">
                        {getWorkflowStatus(expense).map((step, index) => (
                          <span 
                            key={step.name} 
                            className={`workflow-step ${step.status}`}
                            title={`${step.name}: ${step.status}${step.comments ? ` - ${step.comments}` : ''}`}
                          >
                            {step.name.charAt(0)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </span>
                  <span className="receipt-cell">
                    {expense.receipt ? (
                      <button className="receipt-btn">View</button>
                    ) : (
                      '-'
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Submit Expense Section */}
      {activeSection === 'create' && (
        <section className="submit-page">
          <div className="page-header">
            <h1>Submit New Expense</h1>
            <p className="page-subtitle">Fill in the details below to submit your expense for approval</p>
          </div>
          
          <div className="submit-form-container">
            <form className="expense-form-page" onSubmit={handleCreateSubmit}>
              <div className="form-grid-page">
                <div className="form-group">
                  <label htmlFor="amount">Amount ($)</label>
                  <input type="number" id="amount" name="amount" step="0.01" placeholder="0.00" required value={newExpense.amount} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <select id="category" name="category" required value={newExpense.category} onChange={handleNewExpenseChange}>
                    <option value="">Select Category</option>
                    <option value="Travel">Travel</option>
                    <option value="Meals">Meals</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Accommodation">Accommodation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="date">Date</label>
                  <input type="date" id="date" name="date" required value={newExpense.date} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group">
                  <label htmlFor="merchant">Merchant</label>
                  <input id="merchant" name="merchant" placeholder="Merchant name" required value={newExpense.merchant} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group">
                  <label htmlFor="project">Project (optional)</label>
                  <input id="project" name="project" placeholder="Project code or name" value={newExpense.project} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group">
                  <label htmlFor="payment">Payment Method</label>
                  <select id="payment" name="payment_method" required value={newExpense.payment_method} onChange={handleNewExpenseChange}>
                    <option value="">Select</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="tags">Expense Categories</label>
                  <input id="tags" name="tagsInput" placeholder="travel, clientA" value={newExpense.tagsInput} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group file-chooser-group">
                  <label>Receipt</label>
                  <div className="file-chooser">
                    <input type="file" id="receipt" accept="image/*,.pdf" onChange={handleReceiptFile} />
                    {!newExpense.receiptDataUrl ? (
                      <div className="file-chooser-placeholder">No file chosen</div>
                    ) : (
                      <div className="file-preview">
                        {newExpense.receiptDataUrl && newExpense.receiptDataUrl.startsWith('data:image') && (
                          <img src={newExpense.receiptDataUrl} alt="receipt preview" className="receipt-thumb" />
                        )}
                        <div className="file-name">{newExpense.receiptName}</div>
                        <div className="file-actions">
                          <button type="button" className="remove-file" onClick={handleRemoveReceipt}>Remove</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-group full-width">
                <label htmlFor="description">Description</label>
                <textarea id="description" name="description" rows="3" placeholder="Describe the expense..." required value={newExpense.description} onChange={handleNewExpenseChange}></textarea>
              </div>

              <div className="form-actions">
                <button type="submit" className="submit-btn-page">Submit Expense</button>
                <button type="button" className="cancel-btn" onClick={() => setActiveSection('overview')}>Cancel</button>
              </div>
            </form>
          </div>
        </section>
      )}

      {/* Profile Section */}
      {activeSection === 'profile' && (
        <ProfileSection user={user} />
      )}


      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowCreateModal(false)}>✕</button>
            <h2>Submit New Expense</h2>
