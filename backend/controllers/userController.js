const bcrypt = require('bcryptjs');
const db = require('../config/database');

// Get all users with filtering and sorting
const getAllUsers = async (req, res) => {
    try {
        const { name, email, address, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;

        let query = 'SELECT id, name, email, address, role, created_at FROM users WHERE 1=1';
        const params = [];

        // Apply filters
        if (name) {
            query += ` AND name LIKE ?`;
            params.push(`%${name}%`);
        }

        if (email) {
            query += ` AND email LIKE ?`;
            params.push(`%${email}%`);
        }

        if (address) {
            query += ` AND address LIKE ?`;
            params.push(`%${address}%`);
        }

        if (role) {
            query += ` AND role = ?`;
            params.push(role);
        }

        // Apply sorting
        const validSortColumns = ['name', 'email', 'address', 'role', 'created_at'];
        const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'name';
        const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        // MySQL allows dynamic ORDER BY but need to be careful with injection. 
        // Since we whitelist columns, it's safe.
        query += ` ORDER BY ${sortColumn} ${order}`;

        const [rows] = await db.query(query, params);

        res.json({
            users: rows,
            count: rows.length
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ error: 'Server error while fetching users' });
    }
};

// Get user by ID with store rating if store owner
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const [userRows] = await db.query(
            'SELECT id, name, email, address, role, created_at FROM users WHERE id = ?',
            [id]
        );

        if (userRows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = userRows[0];

        // If store owner, get their store rating
        if (user.role === 'store_owner') {
            const [storeRows] = await db.query(
                `SELECT s.id, s.name, s.email, s.address, 
                COALESCE(AVG(r.rating), 0) as average_rating,
                COUNT(r.id) as total_ratings
         FROM stores s
         LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.owner_id = ?
         GROUP BY s.id, s.name, s.email, s.address`,
                [id]
            );

            if (storeRows.length > 0) {
                user.store = storeRows[0];
            }
        }

        res.json(user);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Server error while fetching user' });
    }
};

// Create new user (admin only)
const createUser = async (req, res) => {
    try {
        const { name, email, password, address, role } = req.body;

        // Check if user already exists
        const [existingUser] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const [result] = await db.query(
            `INSERT INTO users (name, email, password, address, role)
       VALUES (?, ?, ?, ?, ?)`,
            [name, email, hashedPassword, address, role]
        );

        // Fetch created user
        const [newUser] = await db.query(
            'SELECT id, name, email, address, role, created_at FROM users WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json({
            message: 'User created successfully',
            user: newUser[0]
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ error: 'Server error while creating user' });
    }
};

// Update user
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, address } = req.body;

        // Check if user exists
        const [check] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
        if (check.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Construct dynamic update query
        let updates = [];
        let params = [];

        if (name) {
            updates.push('name = ?');
            params.push(name);
        }
        if (email) {
            updates.push('email = ?');
            params.push(email);
        }
        if (address) {
            updates.push('address = ?');
            params.push(address);
        }

        if (updates.length > 0) {
            params.push(id);
            await db.query(
                `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
                params
            );
        }

        const [updatedUser] = await db.query(
            'SELECT id, name, email, address, role FROM users WHERE id = ?',
            [id]
        );

        res.json({
            message: 'User updated successfully',
            user: updatedUser[0]
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Server error while updating user' });
    }
};

// Delete user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM users WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Server error while deleting user' });
    }
};

// Get dashboard statistics (admin only)
const getDashboardStats = async (req, res) => {
    try {
        const [usersCount] = await db.query('SELECT COUNT(*) as count FROM users');
        const [storesCount] = await db.query('SELECT COUNT(*) as count FROM stores');
        const [ratingsCount] = await db.query('SELECT COUNT(*) as count FROM ratings');

        res.json({
            totalUsers: usersCount[0].count,
            totalStores: storesCount[0].count,
            totalRatings: ratingsCount[0].count
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ error: 'Server error while fetching statistics' });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getDashboardStats
};
