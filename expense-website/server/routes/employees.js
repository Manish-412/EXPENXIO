const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { verifyToken } = require('../controllers/authController');

// List employees
router.get('/', verifyToken, employeeController.list);

// Get single
router.get('/:id', verifyToken, employeeController.get);

// Create employee (admin/HR)
router.post('/', verifyToken, employeeController.create);

// Invite
router.post('/invite', verifyToken, employeeController.invite);

// Bulk import
router.post('/bulk', verifyToken, employeeController.bulkImport);

// Job status
router.get('/bulk/status/:jobId', verifyToken, employeeController.bulkStatus);

module.exports = router;
