import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
import AnimateOnView from './components/AnimateOnView';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (loading) return <div className="dashboard-loading">Loading...</div>;
  if (!user) {
    window.location.href = '/';
    return null;
  }
  
  return (
    <div className="dash-root">
      <div className="dash-topbar-wrap">
        <div className="dash-topbar">
            <div className="dash-container">
              <div className="dash-left">
                <div className="dash-logo">
                  {/* logo image - place the provided file at public/expenxio-logo.png */}
                  <img src="/expenxio-logo.png" alt="Expenxio" className="dash-logo-img" />
                </div>
              </div>

              <div className="dash-center">
                <nav className="dash-links">
                  <a href="#capture">Capture</a>
                  <a href="#approvals">Approvals</a>
                  <a href="#integrations">Integrations</a>
                  <a href="#compliance">Compliance</a>
                  <a href="#reporting">Reporting</a>
                  <a href="#mobile">Mobile</a>
                </nav>
              </div>

              <div className="dash-right">
                <div className="dash-actions">
                  <button className="outline-btn" onClick={() => navigate('/login')}>Log in</button>
                  <button className="solid-btn">Get a demo</button>
                </div>
              </div>
            </div>
        </div>
      </div>

      <header className="dash-hero">
        <div className="dash-container dash-hero-inner">
          <AnimateOnView>
            <h1 className="hero-title">The smartest way to manage
              <span> business expenses</span>
            </h1>
          </AnimateOnView>

          <AnimateOnView>
            <p className="hero-sub">Expenxio is a smart expense management platform that helps multinational finance teams gain full control over all employee spending, ensure global compliance, and increase expense management efficiency by 4x.</p>
          </AnimateOnView>

          <div className="hero-cta">
            <AnimateOnView>
              <button className="primary-cta">Get a demo</button>
            </AnimateOnView>
          </div>
        </div>
      </header>

      <section className="dash-screens">
        <div className="dash-container dash-screens-inner">
          <AnimateOnView className="mock-phone-wrap">
            <div className="mock-phone"> </div>
          </AnimateOnView>
          <AnimateOnView className="mock-laptop-wrap">
            <div className="mock-laptop"> </div>
          </AnimateOnView>
        </div>
      </section>

      <section className="dash-features" id="product">
        <div className="dash-container features-inner">
          <h2 className="features-title">Platform features</h2>
          <p className="features-sub">Clear, focused capabilities designed to make expense management faster, compliant and more automated.</p>

          {/* Capture */}
          <div className="feature-section" id="capture">
            <AnimateOnView className="feature-content">
              <h3>Capture & OCR</h3>
              <p>Instant receipt capture with intelligent OCR extracts amount, VAT, merchant and date fields. Reduce manual entry and speed up expense submission.</p>
              <ul>
                <li>Auto-scan receipts from photos</li>
                <li>Multi-currency and VAT extraction</li>
                <li>Batch upload and auto-match</li>
              </ul>
            </AnimateOnView>
            <AnimateOnView className="feature-media"> 
              <div className="feature-media">Screenshot / mock image</div>
            </AnimateOnView>
          </div>

          {/* Approvals */}
          <div className="feature-section alt" id="approvals">
            <AnimateOnView className="feature-media"> 
              <div className="feature-media">Approval flow mock</div>
            </AnimateOnView>
            <AnimateOnView className="feature-content">
              <h3>Approvals & Policies</h3>
              <p>Configurable approval workflows and pre-submission policy checks enforce company rules and reduce exceptions.</p>
              <ul>
                <li>Multi-level approvals</li>
                <li>Policy checks before submission</li>
                <li>Auto-reminders and escalations</li>
              </ul>
            </AnimateOnView>
          </div>

          {/* Integrations */}
          <div className="feature-section" id="integrations">
            <AnimateOnView className="feature-content">
              <h3>Integrations</h3>
              <p>Seamlessly post approved spend to your accounting and ERP systems and sync user directories to keep data accurate.</p>
              <ul>
                <li>ERP & accounting connectors</li>
                <li>Single sign-on and HR sync</li>
                <li>Open API for custom integrations</li>
              </ul>
            </AnimateOnView>
            <AnimateOnView className="feature-media"> 
              <div className="feature-media">Integration mock</div>
            </AnimateOnView>
          </div>

          {/* Compliance */}
          <div className="feature-section alt" id="compliance">
            <AnimateOnView className="feature-media"> 
              <div className="feature-media">Compliance mock</div>
            </AnimateOnView>
            <AnimateOnView className="feature-content">
              <h3>Compliance & Controls</h3>
              <p>Built-in country rules, role-based access and detailed audit trails to keep operations compliant and auditable.</p>
              <ul>
                <li>VAT & tax handling</li>
                <li>Audit logs for every action</li>
                <li>Role and permission controls</li>
              </ul>
            </AnimateOnView>
          </div>

          {/* Reporting */}
          <div className="feature-section" id="reporting">
            <AnimateOnView className="feature-content">
              <h3>Reporting & Analytics</h3>
              <p>Dashboards and exports give finance real-time visibility on spend trends, policy violations and team performance.</p>
              <ul>
                <li>Custom dashboards</li>
                <li>Scheduled exports</li>
                <li>Drill-down transaction views</li>
              </ul>
            </AnimateOnView>
            <AnimateOnView className="feature-media"> 
              <div className="feature-media">Reporting mock</div>
            </AnimateOnView>
          </div>

          {/* Mobile */}
          <div className="feature-section alt" id="mobile">
            <AnimateOnView className="feature-media"> 
              <div className="feature-media">Mobile mock</div>
            </AnimateOnView>
            <AnimateOnView className="feature-content">
              <h3>Mobile App</h3>
              <p>Approve, capture and submit expenses on the go with offline capture and fast OCR on mobile devices.</p>
              <ul>
                <li>Quick capture & submit</li>
                <li>Approvals on mobile</li>
                <li>Offline-first capture</li>
              </ul>
            </AnimateOnView>
          </div>

        </div>
      </section>

      <div className="dash-newsbar">
          <div className="dash-container news-inner">
          <span>News: Expenxio acquires Semine, a European leader in accounts payable automation - <a href="#learn">learn more</a></span>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
