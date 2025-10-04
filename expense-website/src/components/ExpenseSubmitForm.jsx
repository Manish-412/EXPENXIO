import React, { useState } from 'react';
import expenseApi from '../services/expenseApi';
import AnimatedToast from './AnimatedToast';

export default function ExpenseSubmitForm({ onSubmitted }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Travel');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await expenseApi.create({ amount, category, date, description });
      onSubmitted && onSubmitted(res.data);
      setToast(true);
    } catch (err) {
      console.error(err);
      setToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="expense-submit" onSubmit={submit}>
      <h3>Submit Expense</h3>
      <input placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>Travel</option>
        <option>Meals</option>
        <option>Supplies</option>
      </select>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
      <div className="form-actions"><button disabled={loading}>{loading ? 'Submitting…' : 'Submit'}</button></div>

      <AnimatedToast open={toast} message={loading ? 'Submitting…' : 'Expense submitted'} onClose={() => setToast(false)} />
    </form>
  );
}
