import React, { useEffect, useState } from 'react';
import EmployeeRowMotion from './EmployeeRowMotion';
import EmployeeDetailDrawer from './EmployeeDetailDrawer';
import employeeApi from '../services/employeeApi';
import AnimateOnView from './AnimateOnView';
import AddEmployeeForm from './AddEmployeeForm';
import InviteModal from './InviteModal';
import BulkImport from './BulkImport';

export default function EmployeeDirectory() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await employeeApi.list();
        if (!mounted) return;
        setEmployees(res.data || []);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => (mounted = false);
  }, []);

  return (
    <div className="employee-directory container">
      <h2>Employee Directory</h2>
      <p className="muted">Manage employees, invite new users, and view profiles.</p>

      <div className="employee-actions">
        <AddEmployeeForm onCreated={(emp) => setEmployees((s) => [emp, ...s])} />
        <InviteModal />
        <BulkImport />
      </div>

      {loading && <div>Loading employees…</div>}

      <div className="employee-list">
        {employees.map((e) => (
          <AnimateOnView key={e.id} className="employee-row-wrap">
            <EmployeeRowMotion employee={e} onSelect={() => setSelected(e)} />
          </AnimateOnView>
        ))}
      </div>

      {selected && <EmployeeDetailDrawer employee={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
