import React, { useState } from 'react';
import './CreateUserForm.css';

const CreateUserForm = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'Employee',
    department: '',
    employeeId: '',
    managerId: '',
    financeId: '',
    directorId: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [users, setUsers] = useState([]);

  const roles = [
    { value: 'Admin', label: 'Administrator' },
    { value: 'Director', label: 'Director' },
    { value: 'Finance', label: 'Finance Manager' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Employee', label: 'Employee' }
  ];

  const departments = [
    'Finance',
    'Human Resources',
    'Information Technology',
    'Marketing',
    'Sales',
    'Operations',
    'Legal',
    'Customer Service'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // If role is changing, clear the ID fields
    if (name === 'role') {
      setFormData(prev => ({
        ...prev,
        [name]: value,
        employeeId: '',
        managerId: '',
        financeId: '',
        directorId: ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const userData = {
        ...formData,
        isFirstLogin: false // Manual password means user can log in directly
      };

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/create-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userData)
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: `User created successfully! ${formData.firstName} ${formData.lastName} can now log in with the provided credentials.`
        });
        
        // Reset form
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          role: 'Employee',
          department: '',
          employeeId: '',
          managerId: '',
          financeId: '',
          directorId: ''
        });
        
        // Refresh user list
        fetchUsers();
      } else {
        setMessage({
          type: 'error',
          text: result.message || 'Failed to create user'
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Network error. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  React.useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="create-user-container">
      <div className="create-user-header">
        <h2>User Management</h2>
        <p>Create new users and manage existing accounts for EXPENXIO - Enterprise Expense Management Solution</p>
        
        {/* Project Information Section */}
        <div className="project-info-banner">
          <div className="project-features">
            <div className="feature-item">
              <span className="feature-icon">👥</span>
              <span>Multi-Role User Management</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔐</span>
              <span>Secure Authentication</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📊</span>
              <span>Role-Based Access Control</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🏢</span>
              <span>Enterprise-Grade Solution</span>
            </div>
          </div>
        </div>
      </div>

      <div className="user-management-grid">
        {/* Create User Form */}
        <div className="create-user-form-section">
          <h3>Create New User</h3>
          
          {message.text && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="create-user-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name *</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter first name"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="lastName">Last Name *</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter last name"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="user@company.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                placeholder="Enter password for the user"
                minLength="6"
              />
              <small className="password-hint">Minimum 6 characters</small>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="role">Role *</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                >
                  {roles.map(role => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="department">Department</label>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Conditional ID Fields */}
            {(formData.role === 'Employee' || formData.role === 'Manager' || formData.role === 'Finance' || formData.role === 'Director') && (
              <div className="form-row">
                {formData.role === 'Employee' && (
                  <div className="form-group">
                    <label htmlFor="employeeId">Employee ID *</label>
                    <input
                      type="text"
                      id="employeeId"
                      name="employeeId"
                      value={formData.employeeId}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., EMP001, E12345"
                      pattern="[A-Za-z0-9]+"
                      title="Employee ID should contain only letters and numbers"
                    />
                    <small className="field-hint">Unique identifier for the employee</small>
                  </div>
                )}
                
                {formData.role === 'Manager' && (
                  <div className="form-group">
                    <label htmlFor="managerId">Manager ID *</label>
                    <input
                      type="text"
                      id="managerId"
                      name="managerId"
                      value={formData.managerId}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., MGR001, M12345"
                      pattern="[A-Za-z0-9]+"
                      title="Manager ID should contain only letters and numbers"
                    />
                    <small className="field-hint">Unique identifier for the manager</small>
                  </div>
                )}
                
                {formData.role === 'Finance' && (
                  <div className="form-group">
                    <label htmlFor="financeId">Finance ID *</label>
                    <input
                      type="text"
                      id="financeId"
                      name="financeId"
                      value={formData.financeId}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., FIN001, F12345"
                      pattern="[A-Za-z0-9]+"
                      title="Finance ID should contain only letters and numbers"
                    />
                    <small className="field-hint">Unique identifier for the finance manager</small>
                  </div>
                )}
                
                {formData.role === 'Director' && (
                  <div className="form-group">
                    <label htmlFor="directorId">Director ID *</label>
                    <input
                      type="text"
                      id="directorId"
                      name="directorId"
                      value={formData.directorId}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., DIR001, D12345"
                      pattern="[A-Za-z0-9]+"
                      title="Director ID should contain only letters and numbers"
                    />
                    <small className="field-hint">Unique identifier for the director</small>
                  </div>
                )}
                
                {/* Empty div to maintain form-row layout when only one field is shown */}
                {(formData.role === 'Employee' || formData.role === 'Manager' || formData.role === 'Finance' || formData.role === 'Director') && (
                  <div className="form-group"></div>
                )}
              </div>
            )}

            <button 
              type="submit" 
              className="create-user-btn"
              disabled={loading}
            >
              {loading ? 'Creating User...' : 'Create User'}
            </button>
          </form>
        </div>

        {/* Users List */}
        <div className="users-list-section">
          <h3>Existing Users</h3>
          <div className="users-list">
            {users.length === 0 ? (
              <div className="no-users">
                <p>No users found. Create your first user!</p>
              </div>
            ) : (
              users.map(user => (
                <div key={user.id} className="user-card">
                  <div className="user-info">
                    <h4>{user.name}</h4>
                    <p className="user-email">{user.email}</p>
                    <span className={`user-role ${user.role?.toLowerCase()}`}>
                      {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                    </span>
                    {user.employee_id && (
                      <p className="user-id">Employee ID: {user.employee_id}</p>
                    )}
                    {user.manager_id && (
                      <p className="user-id">Manager ID: {user.manager_id}</p>
                    )}
                  </div>
                  <div className="user-status">
                    <span className={`status-badge ${user.is_active ? 'active' : 'inactive'}`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
      {/* Project Information Footer */}
      <div className="project-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>EXPENXIO - Enterprise Expense Management</h4>
            <p>Streamline your organization's expense management with our comprehensive solution featuring role-based user management, automated approvals, and real-time reporting.</p>
          </div>
          
          <div className="footer-contact">
            <div className="contact-item">
              <div className="contact-icon email-icon">📧</div>
              <div className="contact-details">
                <h5>Support Email</h5>
                <p>support@expenxio.com</p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon website-icon">🌐</div>
              <div className="contact-details">
                <h5>Website</h5>
                <p>www.expenxio.com</p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon address-icon">📍</div>
              <div className="contact-details">
                <h5>Headquarters</h5>
                <p>Enterprise Tower, Business District</p>
              </div>
            </div>
          </div>
          
          <div className="footer-features">
            <h5>Key Features</h5>
            <ul>
              <li>✅ Three-tier approval workflow (Employee → Manager → Admin)</li>
              <li>✅ Role-based dashboard access with unique ID management</li>
              <li>✅ Comprehensive expense tracking with receipt uploads</li>
              <li>✅ Real-time expense status monitoring and notifications</li>
              <li>✅ Enterprise-grade security with JWT authentication</li>
              <li>✅ Detailed reporting and analytics for decision making</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateUserForm;