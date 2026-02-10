const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const validators = require('../utils/validators');
const validate = require('../middleware/validate');
const { auth, authorize } = require('../middleware/auth');

// Routes accessible by all authenticated users
router.get('/', auth, (req, res, next) => {
    // Normal users get stores with their ratings
    if (req.user.role === 'user') {
        return storeController.getStoresWithUserRating(req, res, next);
    }
    // Admin and store owners get all stores
    return storeController.getAllStores(req, res, next);
});

router.get('/:id', auth, storeController.getStoreById);

// Store owner specific routes
router.get('/owner/ratings', auth, authorize('store_owner'), storeController.getStoreRatings);

// Admin only routes
router.post('/', auth, authorize('admin'), validators.storeValidation, validate, storeController.createStore);
router.put('/:id', auth, authorize('admin'), storeController.updateStore);
router.delete('/:id', auth, authorize('admin'), storeController.deleteStore);

module.exports = router;
