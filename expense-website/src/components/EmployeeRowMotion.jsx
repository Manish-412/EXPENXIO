import React from 'react';
import './EmployeeRowMotion.css';

export default function EmployeeRowMotion({ employee, onSelect }) {
  return (
    <div className="employee-row" tabIndex={0} role="button" onClick={onSelect} onKeyDown={(e) => e.key === 'Enter' && onSelect()}>
      <div className="employee-avatar">{employee.first_name?.[0] || 'U'}</div>
      <div className="employee-meta">
        <div className="employee-name">{employee.first_name} {employee.last_name}</div>
        <div className="employee-email">{employee.email}</div>
      </div>
      <div className="employee-role">{employee.role || 'Employee'}</div>
    </div>
  );
}
