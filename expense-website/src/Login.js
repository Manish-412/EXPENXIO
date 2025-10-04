import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [serverStatus, setServerStatus] = useState('checking');

  // Check server status on component mount
  React.useEffect(() => {
    checkServerStatus();
    
    // Check for signup success message
    const urlParams = new URLSearchParams(window.location.search);
    const message = urlParams.get('message');
    if (message === 'signup-success') {
      setSuccess('Account created successfully! Please log in with your credentials.');
      // Clean up the URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const checkServerStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/health');
      if (response.ok) {
        setServerStatus('online');
      } else {
        setServerStatus('offline');
      }
    } catch (error) {
      setServerStatus('offline');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Store token in localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        setSuccess('Login successful! Redirecting...');
        
        // Check if this is first login
        setTimeout(() => {
          console.log('User logged in:', data.user);
          if (data.user.is_first_login) {
            navigate('/password-reset');
          } else {
            // Route based on user role
            if (data.user.role === 'Employee') {
              navigate('/employee-dashboard');
            } else if (data.user.role === 'Manager') {
              navigate('/manager');
            } else if (data.user.role === 'Finance') {
              navigate('/finance');
            } else if (data.user.role === 'Director') {
              navigate('/director');
            } else if (data.user.role === 'Admin') {
              navigate('/admin');
            } else {
              // Default fallback
              navigate('/dashboard');
            }
          }
        }, 900);
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Network error. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Navigation */}
      <nav className="navigation">
        <div className="nav-logo">
          <img src="/expenxio-logo.png" alt="EXPENXIO" className="nav-logo-img" />
          <span className="nav-logo-text">EXPENXIO</span>
        </div>
        <ul className="nav-links">
          <li><a href="#home">Home</a></li>
          <li><a href="#about">About Us</a></li>
          <li><a href="#help">Help</a></li>
          <li><a href="#employee" onClick={(e) => { e.preventDefault(); navigate('/my-expenses'); }}>Employee View</a></li>
        </ul>
      </nav>

      {/* Main Content */}
      <div className="main-content">
        {/* Left side - Company Info */}
        <div className="company-info">
          <div className="company-hero">
            <img src="/expenxio-logo.png" alt="EXPENXIO" className="company-hero-logo" />
            <h1 className="company-hero-title">EXPENXIO</h1>
            <p className="company-hero-subtitle">Enterprise Expense Management Solution</p>
          </div>

          <div className="contact-item">
            <div className="contact-icon email-icon"></div>
            <div className="contact-details">
              <h4>Support Email</h4>
              <p>support@expenxio.com</p>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-icon website-icon"></div>
            <div className="contact-details">
              <h4>Website</h4>
              <p>www.expenxio.com</p>
            </div>
          </div>

          <div className="contact-item">
            <div className="contact-icon address-icon"></div>
            <div className="contact-details">
              <h4>Headquarters</h4>
              <p>Enterprise Tower, Business District</p>
            </div>
          </div>
        </div>

        {/* Right side - Login Form */}
        <div className="login-section">
          <div className="login-form-container">
            <div className="login-header">
              <h2>Welcome Back</h2>
              <p className="login-subtitle">Sign in to your EXPENXIO account</p>
            </div>
            
            {/* Server Status Indicator */}
            <div className={`server-status ${serverStatus}`}>
              {serverStatus === 'checking' && '🔄 Checking server...'}
              {serverStatus === 'online' && '✅ Server connected'}
              {serverStatus === 'offline' && '❌ Server offline - Please start the backend'}
            </div>
            
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="email">Email Address :</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Enter your email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password :</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Enter your password"
                />
              </div>

              <div className="form-footer">
                <div className="security-notice">
                  <span className="security-icon">🔒</span>
                  <p>Your data is secured with enterprise-grade encryption</p>
                </div>
                <div className="signup-section">
                  <p>Don't have an account?</p>
                  <button 
                    type="button" 
                    className="signup-link"
                    onClick={() => navigate('/signup')}
                  >
                    Create Enterprise Account
                  </button>
                </div>
              </div>

              <button 
                type="submit" 
                className="login-button"
                disabled={loading}
              >
                {loading ? 'LOGGING IN...' : 'LOGIN'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;