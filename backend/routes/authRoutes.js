const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const validators = require('../utils/validators');
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');

// Public routes
router.post('/login', validators.login, validate, authController.login);
router.post('/register', validators.userRegistration, validate, authController.register);

// Protected routes
router.post('/change-password', auth, validators.passwordChange, validate, authController.changePassword);

module.exports = router;
