const { body } = require('express-validator');

const validators = {
    // User registration/creation validation
    userRegistration: [
        body('name')
            .trim()
            .isLength({ min: 20, max: 60 })
            .withMessage('Name must be between 20 and 60 characters'),

        body('email')
            .trim()
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email address'),

        body('password')
            .isLength({ min: 8, max: 16 })
            .withMessage('Password must be between 8 and 16 characters')
            .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/)
            .withMessage('Password must contain at least one uppercase letter and one special character'),

        body('address')
            .optional()
            .trim()
            .isLength({ max: 400 })
            .withMessage('Address must not exceed 400 characters'),
    ],

    // User creation by admin (includes role)
    adminUserCreation: [
        body('name')
            .trim()
            .isLength({ min: 20, max: 60 })
            .withMessage('Name must be between 20 and 60 characters'),

        body('email')
            .trim()
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email address'),

        body('password')
            .isLength({ min: 8, max: 16 })
            .withMessage('Password must be between 8 and 16 characters')
            .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/)
            .withMessage('Password must contain at least one uppercase letter and one special character'),

        body('address')
            .optional()
            .trim()
            .isLength({ max: 400 })
            .withMessage('Address must not exceed 400 characters'),

        body('role')
            .isIn(['admin', 'user', 'store_owner'])
            .withMessage('Role must be either admin, user, or store_owner'),
    ],

    // Store creation/update validation
    storeValidation: [
        body('name')
            .trim()
            .isLength({ min: 20, max: 60 })
            .withMessage('Store name must be between 20 and 60 characters'),

        body('email')
            .trim()
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email address'),

        body('address')
            .trim()
            .isLength({ min: 1, max: 400 })
            .withMessage('Address is required and must not exceed 400 characters'),
    ],

    // Rating validation
    ratingValidation: [
        body('store_id')
            .isInt({ min: 1 })
            .withMessage('Valid store ID is required'),

        body('rating')
            .isInt({ min: 1, max: 5 })
            .withMessage('Rating must be between 1 and 5'),
    ],

    // Password change validation
    passwordChange: [
        body('currentPassword')
            .notEmpty()
            .withMessage('Current password is required'),

        body('newPassword')
            .isLength({ min: 8, max: 16 })
            .withMessage('New password must be between 8 and 16 characters')
            .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/)
            .withMessage('New password must contain at least one uppercase letter and one special character'),
    ],

    // Login validation
    login: [
        body('email')
            .trim()
            .isEmail()
            .normalizeEmail()
            .withMessage('Please provide a valid email address'),

        body('password')
            .notEmpty()
            .withMessage('Password is required'),
    ],
};

module.exports = validators;
