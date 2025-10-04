import React, { useEffect, useState } from 'react';
import ExpenseSubmitForm from './ExpenseSubmitForm';
import ExpenseList from './ExpenseList';
import ExpenseDetailDrawer from './ExpenseDetailDrawer';
import expenseApi from '../services/expenseApi';
import './MyExpenses.css';

export default function MyExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await expenseApi.list();
        if (!mounted) return;
        setExpenses(res.data || []);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => (mounted = false);
  }, []);

  const handleSubmit = (expense) => {
    setExpenses((s) => [expense, ...s]);
  };

  const handleUpdate = (updated) => {
    setExpenses((s) => s.map((e) => (e.id === updated.id ? updated : e)));
  };

  return (
    <div className="my-expenses container">
      <h2>My Expenses</h2>
      <p className="muted">Submit expenses, view status, and track approvals.</p>

      <div className="expenses-grid">
        <div className="expenses-col">
          <ExpenseSubmitForm onSubmitted={handleSubmit} />
          <BulkStubHint />
        </div>

        <div className="expenses-col">
          {loading ? <div>Loading …</div> : <ExpenseList expenses={expenses} onSelect={(e) => setSelected(e)} />}
        </div>
      </div>

      {selected && <ExpenseDetailDrawer expense={selected} onClose={() => setSelected(null)} onUpdate={handleUpdate} />}
    </div>
  );
}

function BulkStubHint() {
  return (
    <div className="bulk-hint">
      <strong>Bulk upload</strong>
      <p>Need bulk submission? Use the Admin bulk import tool or contact finance.</p>
    </div>
  );
}
