import React, { useState } from 'react';
import axios from 'axios';
import AnimatedToast from './AnimatedToast';

export default function InviteModal({ onClose }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Employee');
  const [toast, setToast] = useState(false);

  const send = async () => {
    try {
      await axios.post('/api/employees/invite', { email, role });
      setToast(true);
    } catch (e) {
      setToast(true);
    }
  };

  return (
    <div className="modal">
      <div className="modal-body">
        <h3>Invite employee</h3>
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option>Employee</option>
          <option>Manager</option>
        </select>
        <div className="modal-actions">
          <button onClick={send}>Send invite</button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>

      <AnimatedToast open={toast} message={'Invite sent'} onClose={() => setToast(false)} />
    </div>
  );
}
