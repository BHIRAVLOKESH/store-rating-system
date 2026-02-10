const mysql = require('mysql2/promise');
require('dotenv').config();

const setupDatabase = async () => {
    console.log('Setting up MySQL database...');

    try {
        // Connect without database to create it
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        // Create database if it doesn't exist
        const dbName = process.env.DB_NAME || 'store_rating_db';
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        console.log(`✓ Database '${dbName}' created/verified successfully.`);

        await connection.end();
        console.log('✓ Setup completed successfully.');
    } catch (err) {
        console.error('❌ Error setting up database:', err.message);
        console.error('Please ensure MySQL is running and credentials in .env are correct.');
        process.exit(1);
    }
};

setupDatabase();
