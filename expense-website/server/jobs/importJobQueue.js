const { executeQuery } = require('../database');
const { v4: uuidv4 } = require('uuid');

const jobs = new Map();

function processJob(jobId) {
  const job = jobs.get(jobId);
  if (!job) return;
  job.status = 'processing';

  // simulate async processing
  setTimeout(async () => {
    try {
      const results = [];
      for (const row of job.rows) {
        // Simple validation
        if (!row.email) {
          results.push({ row, success: false, reason: 'Missing email' });
          continue;
        }
        // Insert into employees table (very basic)
        try {
          await executeQuery('INSERT INTO employees (first_name,last_name,email,role,team,created_by) VALUES (?,?,?,?,?,?)', [row.first_name || null, row.last_name || null, row.email, row.role || 'Employee', row.team || null, job.requestedBy]);
          results.push({ row, success: true });
        } catch (e) {
          results.push({ row, success: false, reason: e.message });
        }
      }

      job.status = 'completed';
      job.results = results;
    } catch (error) {
      job.status = 'failed';
      job.error = error.message;
    }
  }, 1200 + Math.min(8000, job.rows.length * 40));
}

module.exports = {
  enqueue: (rows, requestedBy) => {
    const jobId = uuidv4();
    jobs.set(jobId, { id: jobId, rows, requestedBy, status: 'queued', createdAt: Date.now() });
    // schedule processing
    setTimeout(() => processJob(jobId), 200);
    return jobId;
  },
  status: (jobId) => jobs.get(jobId)
};
