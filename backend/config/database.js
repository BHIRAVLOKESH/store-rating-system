const mysql = require('mysql2/promise');
require('dotenv').config();

// Create MySQL connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'store_rating_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Test connection
pool.getConnection()
    .then(connection => {
        console.log('✓ Connected to MySQL database successfully');
        connection.release();
    })
    .catch(err => {
        console.error('✗ MySQL connection error:', err.message);
        console.error('Please ensure MySQL is running and credentials are correct in .env file');
    });

// Export query function compatible with mysql2/promise
module.exports = {
    query: (sql, params) => pool.execute(sql, params),
    close: () => pool.end()
};
