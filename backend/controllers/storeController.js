const bcrypt = require('bcryptjs');
const db = require('../config/database');

// Get all stores with ratings and filtering
const getAllStores = async (req, res) => {
    try {
        const { name, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;

        let query = `
      SELECT 
        s.id,
        s.name,
        s.email,
        s.address,
        s.owner_id,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;

        const params = [];

        // Apply filters
        if (name) {
            query += ` AND s.name LIKE ?`;
            params.push(`%${name}%`);
        }

        if (address) {
            query += ` AND s.address LIKE ?`;
            params.push(`%${address}%`);
        }

        query += ' GROUP BY s.id, s.name, s.email, s.address, s.owner_id';

        // Apply sorting
        const validSortColumns = ['name', 'email', 'address', 'average_rating'];
        const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'name';
        const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        // For alias sorting in MySQL, we can use alias name directly in ORDER BY
        query += ` ORDER BY ${sortColumn} ${order}`;

        const [rows] = await db.query(query, params);

        // Format the ratings to 2 decimal places
        const stores = rows.map(store => ({
            ...store,
            average_rating: parseFloat(store.average_rating).toFixed(2),
            total_ratings: parseInt(store.total_ratings)
        }));

        res.json({
            stores,
            count: stores.length
        });
    } catch (error) {
        console.error('Get stores error:', error);
        res.status(500).json({ error: 'Server error while fetching stores' });
    }
};

// Get stores with user's rating (for normal users)
const getStoresWithUserRating = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;

        let query = `
      SELECT 
        s.id,
        s.name,
        s.email,
        s.address,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings,
        ur.rating as user_rating,
        ur.id as user_rating_id
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = ?
      WHERE 1=1
    `;

        const params = [userId];

        // Apply filters
        if (name) {
            query += ` AND s.name LIKE ?`;
            params.push(`%${name}%`);
        }

        if (address) {
            query += ` AND s.address LIKE ?`;
            params.push(`%${address}%`);
        }

        query += ' GROUP BY s.id, s.name, s.email, s.address, ur.rating, ur.id';

        // Apply sorting
        const validSortColumns = ['name', 'address', 'average_rating'];
        const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'name';
        const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        query += ` ORDER BY ${sortColumn} ${order}`;

        const [rows] = await db.query(query, params);

        // Format the ratings
        const stores = rows.map(store => ({
            ...store,
            average_rating: parseFloat(store.average_rating).toFixed(2),
            total_ratings: parseInt(store.total_ratings),
            user_rating: store.user_rating || null
        }));

        res.json({
            stores,
            count: stores.length
        });
    } catch (error) {
        console.error('Get stores with user rating error:', error);
        res.status(500).json({ error: 'Server error while fetching stores' });
    }
};

// Get store by ID
const getStoreById = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(
            `SELECT 
        s.id,
        s.name,
        s.email,
        s.address,
        s.owner_id,
        u.name as owner_name,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN users u ON s.owner_id = u.id
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.id = ?
       GROUP BY s.id, s.name, s.email, s.address, s.owner_id, u.name`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Store not found' });
        }

        const store = {
            ...rows[0],
            average_rating: parseFloat(rows[0].average_rating).toFixed(2),
            total_ratings: parseInt(rows[0].total_ratings)
        };

        res.json(store);
    } catch (error) {
        console.error('Get store error:', error);
        res.status(500).json({ error: 'Server error while fetching store' });
    }
};

// Create new store (admin only)
const createStore = async (req, res) => {
    try {
        const { name, email, address, owner_email, owner_password } = req.body;

        // Check if store email already exists
        const [existingStore] = await db.query(
            'SELECT id FROM stores WHERE email = ?',
            [email]
        );

        if (existingStore.length > 0) {
            return res.status(400).json({ error: 'Store email already registered' });
        }

        // Check if owner email already exists
        const [existingOwner] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [owner_email]
        );

        let ownerId;

        if (existingOwner.length > 0) {
            // Use existing owner
            ownerId = existingOwner[0].id;
        } else {
            // Create new store owner
            const hashedPassword = await bcrypt.hash(owner_password, 10);
            const [ownerResult] = await db.query(
                `INSERT INTO users (name, email, password, address, role)
         VALUES (?, ?, ?, ?, 'store_owner')`,
                [name + ' Owner', owner_email, hashedPassword, address]
            );
            ownerId = ownerResult.insertId;
        }

        // Create store
        const [result] = await db.query(
            `INSERT INTO stores (owner_id, name, email, address)
       VALUES (?, ?, ?, ?)`,
            [ownerId, name, email, address]
        );

        const [newStore] = await db.query(
            'SELECT * FROM stores WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json({
            message: 'Store created successfully',
            store: newStore[0]
        });
    } catch (error) {
        console.error('Create store error:', error);
        res.status(500).json({ error: 'Server error while creating store' });
    }
};

// Update store
const updateStore = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, address } = req.body;

        // Check if exists
        const [check] = await db.query('SELECT id FROM stores WHERE id = ?', [id]);
        if (check.length === 0) {
            return res.status(404).json({ error: 'Store not found' });
        }

        let updates = [];
        let params = [];

        if (name) { updates.push('name = ?'); params.push(name); }
        if (email) { updates.push('email = ?'); params.push(email); }
        if (address) { updates.push('address = ?'); params.push(address); }

        if (updates.length > 0) {
            params.push(id);
            await db.query(
                `UPDATE stores SET ${updates.join(', ')} WHERE id = ?`,
                params
            );
        }

        const [updatedStore] = await db.query(
            'SELECT * FROM stores WHERE id = ?',
            [id]
        );

        res.json({
            message: 'Store updated successfully',
            store: updatedStore[0]
        });
    } catch (error) {
        console.error('Update store error:', error);
        res.status(500).json({ error: 'Server error while updating store' });
    }
};

// Delete store
const deleteStore = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM stores WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Store not found' });
        }

        res.json({ message: 'Store deleted successfully' });
    } catch (error) {
        console.error('Delete store error:', error);
        res.status(500).json({ error: 'Server error while deleting store' });
    }
};

// Get store ratings (for store owners)
const getStoreRatings = async (req, res) => {
    try {
        const userId = req.user.id;

        // Get store owned by this user
        const [storeRows] = await db.query(
            'SELECT id FROM stores WHERE owner_id = ?',
            [userId]
        );

        if (storeRows.length === 0) {
            return res.status(404).json({ error: 'No store found for this owner' });
        }

        const storeId = storeRows[0].id;

        // Get all ratings for this store with user details
        const [ratings] = await db.query(
            `SELECT 
        r.id,
        r.rating,
        r.created_at,
        u.id as user_id,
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
            storeId,
            averageRating: parseFloat(avgResult[0].average_rating).toFixed(2),
            totalRatings: ratings.length,
            ratings: ratings
        });
    } catch (error) {
        console.error('Get store ratings error:', error);
        res.status(500).json({ error: 'Server error while fetching store ratings' });
    }
};

module.exports = {
    getAllStores,
    getStoresWithUserRating,
    getStoreById,
    createStore,
    updateStore,
    deleteStore,
    getStoreRatings
};
