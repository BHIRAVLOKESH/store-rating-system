const db = require('../config/database');

// Submit or update rating
const submitRating = async (req, res) => {
    try {
        const { store_id, rating } = req.body;
        const userId = req.user.id;

        // Check if store exists
        const [storeCheck] = await db.query(
            'SELECT id FROM stores WHERE id = ?',
            [store_id]
        );

        if (storeCheck.length === 0) {
            return res.status(404).json({ error: 'Store not found' });
        }

        // Check if user already rated this store
        const [existingRating] = await db.query(
            'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
            [userId, store_id]
        );

        let result;
        let message;
        let ratingId;

        if (existingRating.length > 0) {
            // Update existing rating
            const [updateResult] = await db.query(
                `UPDATE ratings 
         SET rating = ?
         WHERE user_id = ? AND store_id = ?`,
                [rating, userId, store_id]
            );
            message = 'Rating updated successfully';
            ratingId = existingRating[0].id;
        } else {
            // Insert new rating
            const [insertResult] = await db.query(
                `INSERT INTO ratings (user_id, store_id, rating)
         VALUES (?, ?, ?)`,
                [userId, store_id, rating]
            );
            message = 'Rating submitted successfully';
            ratingId = insertResult.insertId;
        }

        // Fetch the rating
        const [finalRating] = await db.query(
            'SELECT id, user_id, store_id, rating, created_at, updated_at FROM ratings WHERE id = ?',
            [ratingId]
        );

        res.json({
            message,
            rating: finalRating[0]
        });
    } catch (error) {
        console.error('Submit rating error:', error);
        res.status(500).json({ error: 'Server error while submitting rating' });
    }
};

// Get user's rating for a specific store
const getUserRating = async (req, res) => {
    try {
        const { storeId } = req.params;
        const userId = req.user.id;

        const [rows] = await db.query(
            'SELECT id, rating, created_at, updated_at FROM ratings WHERE user_id = ? AND store_id = ?',
            [userId, storeId]
        );

        if (rows.length === 0) {
            return res.json({ rating: null });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Get user rating error:', error);
        res.status(500).json({ error: 'Server error while fetching rating' });
    }
};

// Get all ratings for a store
const getStoreRatings = async (req, res) => {
    try {
        const { storeId } = req.params;

        const [rows] = await db.query(
            `SELECT 
        r.id,
        r.rating,
        r.created_at,
        r.updated_at,
        u.name as user_name,
        u.email as user_email
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = ?
       ORDER BY r.created_at DESC`,
            [storeId]
        );

        // Get average rating
        const [avgResult] = await db.query(
            'SELECT COALESCE(AVG(rating), 0) as average_rating FROM ratings WHERE store_id = ?',
            [storeId]
        );

        res.json({
            averageRating: parseFloat(avgResult[0].average_rating).toFixed(2),
            totalRatings: rows.length,
            ratings: rows
        });
    } catch (error) {
        console.error('Get store ratings error:', error);
        res.status(500).json({ error: 'Server error while fetching ratings' });
    }
};

// Delete rating (admin only)
const deleteRating = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM ratings WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Rating not found' });
        }

        res.json({ message: 'Rating deleted successfully' });
    } catch (error) {
        console.error('Delete rating error:', error);
        res.status(500).json({ error: 'Server error while deleting rating' });
    }
};

module.exports = {
    submitRating,
    getUserRating,
    getStoreRatings,
    deleteRating
};
