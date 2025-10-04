import React from 'react';
import './EmployeeDetailDrawer.css';

export default function EmployeeDetailDrawer({ employee, onClose }) {
  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true">
      <div className="drawer">
        <button className="drawer-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="drawer-header">
          <div className="drawer-avatar">{employee.first_name?.[0]}</div>
          <div>
            <h3>{employee.first_name} {employee.last_name}</h3>
            <div className="muted">{employee.email}</div>
          </div>
        </div>

        <div className="drawer-body">
          <h4>Profile</h4>
          <p>Role: <strong>{employee.role || 'Employee'}</strong></p>
          <p>Manager: {employee.manager_name || '—'}</p>
          <p>Team: {employee.team || '—'}</p>

          <h4>Actions</h4>
          <div className="drawer-actions">
            <button className="outline-btn">Edit</button>
            <button className="solid-btn">Invite / Resend</button>
            <button className="outline-btn">Deactivate</button>
          </div>
        </div>
      </div>
    </div>
  );
}
