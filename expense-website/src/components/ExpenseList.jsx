import React from 'react';

export default function ExpenseList({ expenses = [], onSelect }) {
  if (!expenses.length) return <div>No expenses yet</div>;

  return (
    <div className="expense-list">
      {expenses.map((e) => (
        <div key={e.id} className="expense-row" onClick={() => onSelect(e)} role="button" tabIndex={0}>
          <div className="expense-amount">{e.amount}</div>
          <div className="expense-meta">
            <div className="expense-cat">{e.category}</div>
            <div className="expense-date muted">{e.date}</div>
          </div>
          <div className={`expense-status status-${e.status?.toLowerCase() || 'pending'}`}>{e.status || 'Pending'}</div>
        </div>
      ))}
    </div>
  );
}
