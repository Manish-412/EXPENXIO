import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Signup.css';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    workEmail: '',
    password: '',
    confirmPassword: '',
    country: '',
    baseCurrency: 'USD'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Currency options
  const currencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr' }
  ];

  // Countries list (simplified)
  const countries = [
    'United States', 'United Kingdom', 'Canada', 'Australia', 
    'Germany', 'France', 'India', 'Japan', 'Switzerland', 
    'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Finland',
    'Spain', 'Italy', 'Brazil', 'Mexico', 'Argentina',
    'South Africa', 'Singapore', 'Hong Kong', 'New Zealand'
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setError('Full name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!formData.workEmail.trim()) {
      setError('Work email is required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (!formData.country) {
      setError('Country is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.workEmail, // Use work email as primary email
          password: formData.password,
          country: formData.country,
          baseCurrency: formData.baseCurrency,
          personalEmail: formData.email // Store personal email separately
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Enterprise account created successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/?message=signup-success');
        }, 2000);
      } else {
        setError(data.message || 'Signup failed');
      }
    } catch (error) {
      console.error('Signup error:', error);
      setError('Network error. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-background">
        <div className="signup-content">
          <div className="signup-form-container">
            <div className="signup-header">
              <img src="/expenxio-logo.png" alt="Expenxio" style={{height:48,marginBottom:12}} />
              <h1>Establish Your Enterprise</h1>
              <p>One Admin per company</p>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <form onSubmit={handleSubmit} className="signup-form">
              <div className="form-group">
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Full Name"
                  className="signup-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Email"
                  className="signup-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  id="workEmail"
                  name="workEmail"
                  value={formData.workEmail}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Work Email"
                  className="signup-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Password"
                  className="signup-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Confirm password"
                  className="signup-input"
                />
              </div>

              <div className="form-group country-currency-group">
                <div className="country-select">
                  <select
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="signup-select"
                  >
                    <option value="">Country / Base Currency</option>
                    {countries.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                  <div className="globe-icon">🌍</div>
                </div>
              </div>

              <div className="form-group currency-group">
                <select
                  name="baseCurrency"
                  value={formData.baseCurrency}
                  onChange={handleChange}
                  disabled={loading}
                  className="signup-select currency-select"
                >
                  {currencies.map(currency => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name} ({currency.symbol})
                    </option>
                  ))}
                </select>
                <div className="currency-note">
                  Selecting this sets No base currency.
                </div>
              </div>

              <button 
                type="submit" 
                className="signup-button"
                disabled={loading}
              >
                {loading ? (
                  <span className="loading-text">
                    <span className="loading-icon">↗</span>
                    Creating...
                  </span>
                ) : (
                  <span className="button-text">
                    <span className="arrow-icon">↗</span>
                    Secure Signup
                  </span>
                )}
              </button>
            </form>

            <div className="signup-footer">
              <p>Already have an account? 
                <button 
                  type="button" 
                  className="login-link"
                  onClick={() => navigate('/')}
                >
                  Sign In
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;