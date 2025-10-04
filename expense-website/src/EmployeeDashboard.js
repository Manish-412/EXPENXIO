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
  
  // Additional UI state
  const [isEditing, setIsEditing] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [isBankEditing, setIsBankEditing] = useState(false);
  const [bankMessage, setBankMessage] = useState('');
  
  // Form data states
  const [personalInfo, setPersonalInfo] = useState({
    fullName: '',
    employee: 'EMP-12345',
    employeeId: '12345',
    workEmail: '',
    managerName: 'John Smith',
    reportingManager: 'Manager',
    jobDescriptor: 'Software Developer'
  });
  
  const [profileForm, setProfileForm] = useState({
    bankName: '',
    accountNumber: '',
    routingCode: '',
    accountHolder: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [currentBankDetails, setCurrentBankDetails] = useState({
    bankName: 'Bank of America',
    accountNumber: '****1234',
    routingCode: 'ABCOGHI',
    accountHolder: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      
      // Check if user has employee role
      if (parsedUser.role !== 'Employee') {
        navigate('/admin'); // Redirect non-employees to admin dashboard
        return;
      }
      
      setUser(parsedUser);
      
      // Initialize user-dependent state
      setPersonalInfo({
        fullName: parsedUser.name || '',
        employee: 'EMP-12345',
        employeeId: '12345',
        workEmail: parsedUser.email || '',
        managerName: 'John Smith',
        reportingManager: 'Manager',
        jobDescriptor: 'Software Developer'
      });
      
      setCurrentBankDetails(prev => ({
        ...prev,
        accountHolder: parsedUser.name || ''
      }));
      
      setLoading(false);
      loadEmployeeData();
      fetchExpenses();
    } catch (error) {
      console.error('Error parsing user data:', error);
      navigate('/login');
    }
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

  // Fetch expenses function
  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/expenses/my-expenses', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setExpenses(data.expenses || []);
        
        // Calculate stats
        const total = data.expenses?.length || 0;
        const pending = data.expenses?.filter(e => e.status === 'Pending')?.length || 0;
        const approved = data.expenses?.filter(e => e.status === 'Approved')?.length || 0;
        const rejected = data.expenses?.filter(e => e.status === 'Rejected')?.length || 0;
        
        setStats({
          totalExpenses: total,
          pendingApproval: pending,
          approvedExpenses: approved,
          rejectedExpenses: rejected
        });
      } else {
        console.error('Failed to fetch expenses');
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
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

  // Form handlers
  const handlePersonalInfoChange = (e) => {
    const { name, value } = e.target;
    setPersonalInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleProfileFormChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleEditToggle = () => {
    if (isEditing) {
      console.log('Saving personal info:', personalInfo);
      alert('Personal information updated successfully!');
    }
    setIsEditing(!isEditing);
  };
  
  const handleResetPassword = () => {
    if (profileForm.newPassword !== profileForm.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    console.log('Password reset request');
    alert('Password updated successfully!');
    setShowResetPassword(false);
    setProfileForm(prev => ({ ...prev, oldPassword: '', newPassword: '', confirmPassword: '' }));
  };
  
  const handleBankEdit = () => {
    setProfileForm(prev => ({
      ...prev,
      bankName: currentBankDetails.bankName,
      accountNumber: currentBankDetails.accountNumber,
      routingCode: currentBankDetails.routingCode,
      accountHolder: currentBankDetails.accountHolder
    }));
    setIsBankEditing(true);
  };
  
  const handleAddBankAccount = () => {
    setCurrentBankDetails({
      bankName: profileForm.bankName,
      accountNumber: profileForm.accountNumber,
      routingCode: profileForm.routingCode,
      accountHolder: profileForm.accountHolder
    });
    setBankMessage('Bank details updated successfully!');
    setTimeout(() => setBankMessage(''), 3000);
    setIsBankEditing(false);
  };
  
  const handleCancelBankEdit = () => {
    setProfileForm(prev => ({
      ...prev,
      bankName: '',
      accountNumber: '',
      routingCode: '',
      accountHolder: ''
    }));
    setIsBankEditing(false);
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
                <span className="user-initials">{user.name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()}</span>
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
            {notice && <div className="submit-notice">{notice}</div>}

            <form className="expense-form" onSubmit={handleCreateSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="modal-amount">Amount ($)</label>
                  <input type="number" id="modal-amount" name="amount" step="0.01" placeholder="0.00" required value={newExpense.amount} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-category">Category</label>
                  <select id="modal-category" name="category" required value={newExpense.category} onChange={handleNewExpenseChange}>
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
                  <label htmlFor="modal-date">Date</label>
                  <input type="date" id="modal-date" name="date" required value={newExpense.date} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-merchant">Merchant</label>
                  <input id="modal-merchant" name="merchant" placeholder="Merchant name" required value={newExpense.merchant} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-project">Project (optional)</label>
                  <input id="modal-project" name="project" placeholder="Project code or name" value={newExpense.project} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-payment">Payment Method</label>
                  <select id="modal-payment" name="payment_method" required value={newExpense.payment_method} onChange={handleNewExpenseChange}>
                    <option value="">Select</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="modal-tags">Tags (comma separated)</label>
                  <input id="modal-tags" name="tagsInput" placeholder="travel, clientA" value={newExpense.tagsInput} onChange={handleNewExpenseChange} />
                </div>

                <div className="form-group file-chooser-group">
                  <label>Receipt</label>
                  <div className="file-chooser">
                    <input type="file" id="modal-receipt" accept="image/*,.pdf" onChange={handleReceiptFile} />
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
                <label htmlFor="modal-description">Description</label>
                <textarea id="modal-description" name="description" rows="3" placeholder="Describe the expense..." required value={newExpense.description} onChange={handleNewExpenseChange}></textarea>
              </div>

              <div style={{marginTop: 12}}>
                <button type="submit" className="submit-btn">Submit Expense</button>
                <button type="button" className="quick-submit-btn" onClick={handleQuickSubmit} style={{marginLeft: '12px'}}>Quick Submit (debug)</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ProfileSection Component
const ProfileSection = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [isBankEditing, setIsBankEditing] = useState(false);
  const [bankMessage, setBankMessage] = useState('');
  // Simulate current saved bank details
  const [currentBankDetails, setCurrentBankDetails] = useState({
    bankName: 'Bank of America',
    accountNumber: '****1234',
    routingCode: 'ABCOGHI',
    accountHolder: user.name
  });
  
  const [personalInfo, setPersonalInfo] = useState({
    fullName: user.name,
    employee: 'EMP-12345',
    employeeId: '12345',
    workEmail: user.email,
    managerName: 'John Smith',
    reportingManager: 'Manager',
    jobDescriptor: 'Software Developer'
  });
  const [profileForm, setProfileForm] = useState({
    bankName: '',
    accountNumber: '',
    routingCode: '',
    accountHolder: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePersonalInfoChange = (e) => {
    const { name, value } = e.target;
    setPersonalInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileFormChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Save the changes
      console.log('Saving personal info:', personalInfo);
      // Here you would typically make an API call to save the data
      alert('Personal information updated successfully!');
    }
    setIsEditing(!isEditing);
  };

  const handleResetPassword = async () => {
    // Validate old password first
    if (!profileForm.oldPassword) {
      alert('Please enter your current password!');
      return;
    }
    
    // Validate new password fields
    if (!profileForm.newPassword || !profileForm.confirmPassword) {
      alert('Please fill in both new password fields!');
      return;
    }
    
    if (profileForm.newPassword !== profileForm.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    
    if (profileForm.newPassword.length < 6) {
      alert('New password must be at least 6 characters long!');
      return;
    }
    
    // Don't allow same old and new password
    if (profileForm.oldPassword === profileForm.newPassword) {
      alert('New password must be different from current password!');
      return;
    }
    
    try {
      // Here you would make an API call to verify old password and update to new password
      // For now, we'll simulate the API call
      console.log('Verifying old password and updating to new password');
      
      // Simulate API call - replace this with actual API call
      const isOldPasswordCorrect = await simulatePasswordVerification(profileForm.oldPassword);
      
      if (!isOldPasswordCorrect) {
        alert('Incorrect current password!');
        return;
      }
      
      // If old password is correct, proceed with password update
      alert('Password updated successfully!');
      setProfileForm(prev => ({ ...prev, oldPassword: '', newPassword: '', confirmPassword: '' }));
      setShowResetPassword(false);
      
    } catch (error) {
      console.error('Password update error:', error);
      alert('Failed to update password. Please try again.');
    }
  };
  
  // Simulate password verification - replace with actual API call
  const simulatePasswordVerification = async (oldPassword) => {
    // This is just a simulation - in real app, this would be an API call
    // For demo purposes, let's say the correct old password is 'password123'
    return new Promise((resolve) => {
      setTimeout(() => {
        // Replace 'password123' with actual password verification logic
        resolve(oldPassword === 'password123');
      }, 500); // Simulate network delay
    });
  };

  const handleBankEdit = () => {
    if (!isBankEditing) {
      // Entering edit mode - populate form with current details
      setProfileForm(prev => ({
        ...prev,
        bankName: currentBankDetails.bankName,
        accountNumber: '', // Don't pre-fill for security
        routingCode: currentBankDetails.routingCode,
        accountHolder: currentBankDetails.accountHolder
      }));
    }
    setIsBankEditing(!isBankEditing);
  };

  const handleAddBankAccount = () => {
    if (!profileForm.bankName || !profileForm.accountNumber || !profileForm.routingCode || !profileForm.accountHolder) {
      alert('Please fill in all required bank details!');
      return;
    }
    
    console.log('Updating bank account:', profileForm);
    
    // Update current bank details (simulate API save)
    setCurrentBankDetails({
      bankName: profileForm.bankName,
      accountNumber: '****' + profileForm.accountNumber.slice(-4), // Mask account number
      routingCode: profileForm.routingCode,
      accountHolder: profileForm.accountHolder
    });
    
    // Clear form and exit edit mode
    setProfileForm(prev => ({ 
      ...prev, 
      bankName: '', 
      accountNumber: '', 
      routingCode: '', 
      accountHolder: '' 
    }));
    setIsBankEditing(false);
    
    setBankMessage('Bank account details updated successfully!');
    setTimeout(() => setBankMessage(''), 3000);
  };

  const handleCancelBankEdit = () => {
    // Clear form and exit edit mode
    setProfileForm(prev => ({ 
      ...prev, 
      bankName: '', 
      accountNumber: '', 
      routingCode: '', 
      accountHolder: '' 
    }));
    setIsBankEditing(false);
  };

  const getInitials = () => {
    return user.name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <section className="profile-settings-page">
      <div className="profile-settings-container">
        <div className="settings-grid-main">
          {/* Personal Information */}
          <div className="settings-card-main">
            <h3>Personal Information</h3>
            <div className="personal-info-grid">
              <div className="info-row">
                <span className="info-label">Full Name:</span>
                {isEditing ? (
                  <input
                    type="text"
                    name="fullName"
                    value={personalInfo.fullName}
                    onChange={handlePersonalInfoChange}
                    className="info-input"
                  />
                ) : (
                  <span className="info-value">{personalInfo.fullName}</span>
                )}
              </div>
              <div className="info-row">
                <span className="info-label">Employee:</span>
                {isEditing ? (
                  <input
                    type="text"
                    name="employee"
                    value={personalInfo.employee}
                    onChange={handlePersonalInfoChange}
                    className="info-input"
                  />
                ) : (
                  <span className="info-value">{personalInfo.employee}</span>
                )}
              </div>
              <div className="info-row">
                <span className="info-label">Employee ID</span>
                {isEditing ? (
                  <input
                    type="text"
                    name="employeeId"
                    value={personalInfo.employeeId}
                    onChange={handlePersonalInfoChange}
                    className="info-input"
                  />
                ) : (
                  <span className="info-value">{personalInfo.employeeId}</span>
                )}
              </div>
              <div className="info-row">
                <span className="info-label">Work Email</span>
                {isEditing ? (
                  <input
                    type="email"
                    name="workEmail"
                    value={personalInfo.workEmail}
                    onChange={handlePersonalInfoChange}
                    className="info-input"
                  />
                ) : (
                  <span className="info-value email-link">{personalInfo.workEmail}</span>
                )}
              </div>
              <div className="info-row">
                <span className="info-label">Manager Name</span>
                {isEditing ? (
                  <input
                    type="text"
                    name="managerName"
                    value={personalInfo.managerName}
                    onChange={handlePersonalInfoChange}
                    className="info-input"
                  />
                ) : (
                  <span className="info-value">{personalInfo.managerName}</span>
                )}
              </div>
              <div className="info-row">
                <span className="info-label">Reporting Manager</span>
                {isEditing ? (
                  <input
                    type="text"
                    name="reportingManager"
                    value={personalInfo.reportingManager}
                    onChange={handlePersonalInfoChange}
                    className="info-input"
                  />
                ) : (
                  <span className="info-value">{personalInfo.reportingManager}</span>
                )}
              </div>
              <div className="info-row">
                <span className="info-label">Job Descriptor</span>
                {isEditing ? (
                  <input
                    type="text"
                    name="jobDescriptor"
                    value={personalInfo.jobDescriptor}
                    onChange={handlePersonalInfoChange}
                    className="info-input"
                  />
                ) : (
                  <span className="info-value">{personalInfo.jobDescriptor}</span>
                )}
              </div>
            </div>
            
            {/* Reset Password Section */}
            <div className="reset-password-section">
              {!showResetPassword ? (
                <button 
                  className="reset-password-btn"
                  onClick={() => setShowResetPassword(true)}
                >
                  Reset Password
                </button>
              ) : (
                <div className="password-reset-form">
                  <div className="password-inputs">
                    <input
                      type="password"
                      name="oldPassword"
                      value={profileForm.oldPassword}
                      onChange={handleProfileFormChange}
                      placeholder="Current Password"
                      className="password-input-small"
                    />
                    <input
                      type="password"
                      name="newPassword"
                      value={profileForm.newPassword}
                      onChange={handleProfileFormChange}
                      placeholder="New Password"
                      className="password-input-small"
                    />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={profileForm.confirmPassword}
                      onChange={handleProfileFormChange}
                      placeholder="Confirm New Password"
                      className="password-input-small"
                    />
                  </div>
                  <div className="password-actions">
                    <button className="save-password-btn" onClick={handleResetPassword}>
                      Update Password
                    </button>
                    <button 
                      className="cancel-password-btn" 
                      onClick={() => {
                        setShowResetPassword(false);
                        setProfileForm(prev => ({ ...prev, oldPassword: '', newPassword: '', confirmPassword: '' }));
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <button 
              className={`edit-info-btn ${isEditing ? 'save-mode' : ''}`}
              onClick={handleEditToggle}
            >
              {isEditing ? 'Save Information' : 'Edit Information'}
            </button>
          </div>

          {/* Bank Details for Reimbursement */}
          <div className="settings-card-main">
            <div className="bank-header">
              <h3>Bank Details for Reimbursement</h3>
              <div className="help-icon">?</div>
            </div>
            
            {!isBankEditing ? (
              /* Display Current Bank Details */
              <div className="current-bank-details">
                <div className="bank-detail-row">
                  <span className="bank-detail-label">Bank Name:</span>
                  <span className="bank-detail-value">{currentBankDetails.bankName}</span>
                </div>
                <div className="bank-detail-row">
                  <span className="bank-detail-label">Account Number:</span>
                  <span className="bank-detail-value">{currentBankDetails.accountNumber}</span>
                </div>
                <div className="bank-detail-row">
                  <span className="bank-detail-label">Routing/SWIFT Code:</span>
                  <span className="bank-detail-value">{currentBankDetails.routingCode}</span>
                </div>
                <div className="bank-detail-row">
                  <span className="bank-detail-label">Account Holder:</span>
                  <span className="bank-detail-value">{currentBankDetails.accountHolder}</span>
                </div>
                
                <button className="edit-bank-btn" onClick={handleBankEdit}>
                  Edit Bank Details
                </button>
              </div>
            ) : (
              /* Edit Bank Details Form */
              <div className="bank-form">
                <div className="bank-input-group">
                  <label className="bank-label">Bank Name</label>
                  <input 
                    type="text" 
                    name="bankName"
                    value={profileForm.bankName}
                    onChange={handleProfileFormChange}
                    placeholder="e.g, Bank of America"
                    className="bank-input"
                  />
                </div>
                
                <div className="bank-input-group">
                  <label className="bank-label">Account Number</label>
                  <input 
                    type="text" 
                    name="accountNumber"
                    value={profileForm.accountNumber}
                    onChange={handleProfileFormChange}
                    placeholder="Enter full account number"
                    className="bank-input"
                  />
                </div>
                
                <div className="bank-input-group">
                  <label className="bank-label">Routing/SWIFT Code</label>
                  <input 
                    type="text" 
                    name="routingCode"
                    value={profileForm.routingCode}
                    onChange={handleProfileFormChange}
                    placeholder="ABCOGHI"
                    className="bank-input"
                  />
                </div>
                
                <div className="bank-input-group">
                  <label className="bank-label">Account Holder</label>
                  <input 
                    type="text" 
                    name="accountHolder"
                    value={profileForm.accountHolder}
                    onChange={handleProfileFormChange}
                    placeholder="Account holder name"
                    className="bank-input"
                  />
                </div>
                
                <div className="bank-form-actions">
                  <button className="save-bank-btn" onClick={handleAddBankAccount}>
                    Save Bank Details
                  </button>
                  <button className="cancel-bank-btn" onClick={handleCancelBankEdit}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
            
            {bankMessage && (
              <div className="bank-success-message">
                {bankMessage}
              </div>
            )}
          </div>

          {/* Notification Settings */}
          <div className="settings-card-main">
            <h3>Notification Settings</h3>
            <div className="notification-options">
              <div className="notification-item">
                <label className="notification-label">
                  <input type="checkbox" defaultChecked className="notification-checkbox" />
                  <span className="checkbox-custom"></span>
                  Email me about status updates
                </label>
              </div>
              <div className="notification-item">
                <label className="notification-label">
                  <input type="checkbox" className="notification-checkbox" />
                  <span className="checkbox-custom"></span>
                  In-app notifications for approvals
                </label>
              </div>
            </div>
            
            <div className="currency-section">
              <label className="currency-label">Default Currency for Expenses:</label>
              <select className="currency-select">
                <option>CAD - Canadian Dollar</option>
                <option>USD - US Dollar</option>
                <option>EUR - Euro</option>
              </select>
            </div>
          </div>


        </div>
      </div>
    </section>
  );
};

export default EmployeeDashboard;