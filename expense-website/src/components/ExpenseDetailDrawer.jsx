import React, { useState } from 'react';
import './ExpenseDetailDrawer.css';
import expenseApi from '../services/expenseApi';

export default function ExpenseDetailDrawer({ expense, onClose, onUpdate }) {
  const [loading, setLoading] = useState(false);

  const requestEdit = async () => {
    // Simulate a request to update details or ask for info
    setLoading(true);
    try {
      const res = await expenseApi.update(expense.id, { note: 'Requesting more info' });
      onUpdate && onUpdate(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="expense-drawer-backdrop" role="dialog" aria-modal="true">
      <div className="expense-drawer">
        <button className="drawer-close" onClick={onClose}>✕</button>
        <h3>Expense Details</h3>
        <p><strong>Amount:</strong> {expense.amount}</p>
        <p><strong>Category:</strong> {expense.category}</p>
        <p><strong>Date:</strong> {expense.date}</p>
        <p><strong>Description:</strong> {expense.description}</p>
        <p><strong>Status:</strong> {expense.status}</p>

        <div className="drawer-actions">
          <button onClick={requestEdit} disabled={loading}>{loading ? 'Requesting…' : 'Request Info / Update'}</button>
        </div>
      </div>
    </div>
  );
}
