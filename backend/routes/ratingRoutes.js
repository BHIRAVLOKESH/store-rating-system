const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const validators = require('../utils/validators');
const validate = require('../middleware/validate');
const { auth, authorize } = require('../middleware/auth');

// Normal user routes
router.post('/', auth, authorize('user'), validators.ratingValidation, validate, ratingController.submitRating);
router.get('/user/store/:storeId', auth, authorize('user'), ratingController.getUserRating);

// Public routes (authenticated)
router.get('/store/:storeId', auth, ratingController.getStoreRatings);

// Admin only routes
router.delete('/:id', auth, authorize('admin'), ratingController.deleteRating);

module.exports = router;
