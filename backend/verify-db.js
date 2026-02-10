const db = require('./config/database');

const verifySetup = async () => {
    console.log('========================================');
    console.log('MySQL Database Verification');
    console.log('========================================\n');

    try {
        // Test connection
        console.log('1. Testing MySQL connection...');
        await db.query('SELECT 1');
        console.log('   ✅ MySQL connection successful\n');

        // Check tables
        console.log('2. Checking database tables...');
        const [tables] = await db.query('SHOW TABLES');
        console.log(`   ✅ Found ${tables.length} tables:`);
        tables.forEach(table => {
            const tableName = Object.values(table)[0];
            console.log(`      - ${tableName}`);
        });
        console.log('');

        // Check users
        console.log('3. Checking users...');
        const [users] = await db.query('SELECT id, name, email, role FROM users');
        console.log(`   ✅ Found ${users.length} users:`);
        users.forEach(user => {
            console.log(`      - ${user.name} (${user.email}) - Role: ${user.role}`);
        });
        console.log('');

        // Check stores
        console.log('4. Checking stores...');
        const [stores] = await db.query('SELECT id, name, email FROM stores');
        console.log(`   ✅ Found ${stores.length} stores:`);
        stores.forEach(store => {
            console.log(`      - ${store.name} (${store.email})`);
        });
        console.log('');

        // Check ratings
        console.log('5. Checking ratings...');
        const [ratings] = await db.query('SELECT COUNT(*) as count FROM ratings');
        console.log(`   ✅ Found ${ratings[0].count} ratings\n`);

        // Test store ratings view
        console.log('6. Testing store ratings view...');
        const [storeRatings] = await db.query('SELECT * FROM store_ratings_view LIMIT 3');
        console.log(`   ✅ Store ratings view working:`);
        storeRatings.forEach(sr => {
            console.log(`      - ${sr.store_name}: ${sr.average_rating} stars (${sr.total_ratings} ratings)`);
        });
        console.log('');

        console.log('========================================');
        console.log('✅ ALL CHECKS PASSED!');
        console.log('========================================\n');
        console.log('Your MySQL database is properly configured and ready to use.');
        console.log('\nDefault Login Credentials:');
        console.log('  Admin: admin@system.com / Admin@123');
        console.log('  Store Owner: techstore@example.com / Store@123');
        console.log('  User: john.smith@example.com / User@123');
        console.log('\nNext Steps:');
        console.log('  1. Stop the currently running start-app.bat (Ctrl+C)');
        console.log('  2. Restart it to use the new MySQL database');
        console.log('  3. Access the app at http://localhost:3000\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Verification failed:', error.message);
        console.error('\nPlease ensure:');
        console.error('  1. MySQL/XAMPP is running');
        console.error('  2. Credentials in .env are correct');
        console.error('  3. Database was created (npm run setup)');
        console.error('  4. Tables were migrated (npm run migrate)');
        console.error('  5. Data was seeded (npm run seed)\n');
        process.exit(1);
    }
};

verifySetup();
