const { executeQuery, logAuditTrail } = require('../database');
const importQueue = require('../jobs/importJobQueue');

// List employees (basic)
const list = async (req, res) => {
  try {
    // Simple query - adjust columns to your schema
    const rows = await executeQuery('SELECT id, first_name, last_name, email, role, manager_id, team FROM employees LIMIT 100');
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('List employees error', error);
    res.status(500).json({ success: false, message: 'Failed to list employees' });
  }
};

const get = async (req, res) => {
  const id = req.params.id;
  try {
    const rows = await executeQuery('SELECT id, first_name, last_name, email, role, manager_id, team FROM employees WHERE id = ?', [id]);
    if (!rows || rows.length === 0) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Get employee error', error);
    res.status(500).json({ success: false, message: 'Failed to get employee' });
  }
};

const create = async (req, res) => {
  const { first_name, last_name, email, role, team, manager_id } = req.body;
  try {
    // Basic insert; use transactions in production
    const insert = 'INSERT INTO employees (first_name, last_name, email, role, team, manager_id, created_by) VALUES (?,?,?,?,?,?,?)';
    const result = await executeQuery(insert, [first_name, last_name, email, role || 'Employee', team || null, manager_id || null, req.user.userId]);
    await logAuditTrail(req.user.userId, 'EMPLOYEE_CREATE', JSON.stringify({ email }));
    res.status(201).json({ success: true, data: { id: result.insertId, email } });
  } catch (error) {
    console.error('Create employee error', error);
    res.status(500).json({ success: false, message: 'Failed to create employee' });
  }
};

const invite = async (req, res) => {
  const { email, role } = req.body;
  try {
    // Basic invite record - in production generate secure token and send email
    const insert = 'INSERT INTO invites (email, role, invited_by) VALUES (?, ?, ?)';
    const result = await executeQuery(insert, [email, role || 'Employee', req.user.userId]);
    await logAuditTrail(req.user.userId, 'EMPLOYEE_INVITE', JSON.stringify({ email }));
    res.status(201).json({ success: true, inviteId: result.insertId });
  } catch (error) {
    console.error('Invite error', error);
    res.status(500).json({ success: false, message: 'Failed to create invite' });
  }
};

const bulkImport = async (req, res) => {
  try {
    // For simplicity, accept JSON array in body as rows. In production handle multipart CSV upload and queue job.
    const rows = req.body.rows || [];
    const jobId = importQueue.enqueue(rows, req.user.userId);
    res.status(202).json({ success: true, jobId });
  } catch (error) {
    console.error('Bulk import error', error);
    res.status(500).json({ success: false, message: 'Failed to enqueue bulk import' });
  }
};

const bulkStatus = async (req, res) => {
  const jobId = req.params.jobId;
  const status = importQueue.status(jobId);
  if (!status) return res.status(404).json({ success: false, message: 'Job not found' });
  res.json({ success: true, status });
};

module.exports = { list, get, create, invite, bulkImport, bulkStatus };
