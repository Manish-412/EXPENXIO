import React, { useState } from 'react';
import axios from 'axios';
import AnimatedToast from './AnimatedToast';

export default function AddEmployeeForm({ onCreated }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Employee');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/employees', { first_name: firstName, last_name: lastName, email, role });
      setToast(true);
      onCreated && onCreated(res.data.data);
    } catch (err) {
      console.error(err);
      setToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="add-employee-form" onSubmit={submit}>
      <input placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
      <input placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
      <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option>Employee</option>
        <option>Manager</option>
        <option>Admin</option>
      </select>
      <button disabled={loading}>{loading ? 'Adding…' : 'Add employee'}</button>

      <AnimatedToast open={toast} message={loading ? 'Processing…' : 'Employee added / invite sent'} onClose={() => setToast(false)} />
    </form>
  );
}
