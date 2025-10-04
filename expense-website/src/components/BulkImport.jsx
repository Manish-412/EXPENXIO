import React, { useState } from 'react';
import axios from 'axios';

export default function BulkImport() {
  const [rowsText, setRowsText] = useState('[{"email":"test@example.com","first_name":"Test"}]');
  const [jobId, setJobId] = useState(null);
  const [status, setStatus] = useState(null);

  const submit = async () => {
    try {
      const rows = JSON.parse(rowsText);
      const res = await axios.post('/api/employees/bulk', { rows });
      setJobId(res.data.jobId);
      poll(res.data.jobId);
    } catch (e) {
      console.error(e);
    }
  };

  const poll = async (id) => {
    setStatus('queued');
    const t = setInterval(async () => {
      const r = await axios.get(`/api/employees/bulk/status/${id}`);
      setStatus(r.data.status.status);
      if (['completed', 'failed'].includes(r.data.status.status)) clearInterval(t);
    }, 900);
  };

  return (
    <div className="bulk-import">
      <h3>Bulk import (JSON)</h3>
      <textarea rows={6} value={rowsText} onChange={(e) => setRowsText(e.target.value)} />
      <div>
        <button onClick={submit}>Start import</button>
        {jobId && <span>Job: {jobId} — Status: {status}</span>}
      </div>
    </div>
  );
}
