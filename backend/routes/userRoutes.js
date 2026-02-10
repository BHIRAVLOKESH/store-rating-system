const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const validators = require('../utils/validators');
const validate = require('../middleware/validate');
const { auth, authorize } = require('../middleware/auth');

// Admin only routes
router.get('/dashboard/stats', auth, authorize('admin'), userController.getDashboardStats);
router.get('/', auth, authorize('admin'), userController.getAllUsers);
router.get('/:id', auth, authorize('admin'), userController.getUserById);
router.post('/', auth, authorize('admin'), validators.adminUserCreation, validate, userController.createUser);
router.put('/:id', auth, authorize('admin'), userController.updateUser);
router.delete('/:id', auth, authorize('admin'), userController.deleteUser);

module.exports = router;
