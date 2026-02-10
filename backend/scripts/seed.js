const bcrypt = require('bcryptjs');
const db = require('../config/database');

const seedData = async () => {
  try {
    console.log('Starting MySQL database seeding...');

    // Hash password for all users
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    const storePassword = await bcrypt.hash('Store@123', 10);
    const userPassword = await bcrypt.hash('User@123', 10);

    // Insert admin user
    await db.query(`
      INSERT IGNORE INTO users (name, email, password, address, role)
      VALUES (?, ?, ?, ?, ?)
    `, ['System Administrator', 'admin@system.com', hashedPassword, '123 Admin Street, City', 'admin']);
    console.log('✓ Admin user created');

    // Insert store owners
    await db.query(`
      INSERT IGNORE INTO users (name, email, password, address, role)
      VALUES 
      (?, ?, ?, ?, ?),
      (?, ?, ?, ?, ?),
      (?, ?, ?, ?, ?)
    `, [
      'Tech Store Owner', 'techstore@example.com', storePassword, '456 Tech Avenue, Silicon Valley', 'store_owner',
      'Fashion Store Owner', 'fashionstore@example.com', storePassword, '789 Fashion Boulevard, New York', 'store_owner',
      'Food Store Owner', 'foodstore@example.com', storePassword, '321 Culinary Lane, Chicago', 'store_owner'
    ]);
    console.log('✓ Store owner users created');

    // Insert normal users
    await db.query(`
      INSERT IGNORE INTO users (name, email, password, address, role)
      VALUES 
        (?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?)
    `, [
      'John Michael Smith', 'john.smith@example.com', userPassword, '111 Oak Street, Los Angeles', 'user',
      'Sarah Elizabeth Johnson', 'sarah.johnson@example.com', userPassword, '222 Pine Avenue, Miami', 'user',
      'Michael Robert Williams', 'michael.williams@example.com', userPassword, '333 Maple Drive, Seattle', 'user'
    ]);
    console.log('✓ Normal users created');

    // Get IDs needed for relationships
    const [users] = await db.query("SELECT id, email, role FROM users");

    const techOwner = users.find(u => u.email === 'techstore@example.com');
    const fashionOwner = users.find(u => u.email === 'fashionstore@example.com');
    const foodOwner = users.find(u => u.email === 'foodstore@example.com');

    // Insert stores
    if (techOwner) {
      await db.query(`
        INSERT IGNORE INTO stores (owner_id, name, email, address)
        VALUES (?, ?, ?, ?)
      `, [techOwner.id, 'TechHub Electronics Store', 'contact@techhub.com', '456 Tech Avenue, Silicon Valley, CA 94025']);
    }

    if (fashionOwner) {
      await db.query(`
        INSERT IGNORE INTO stores (owner_id, name, email, address)
        VALUES (?, ?, ?, ?)
      `, [fashionOwner.id, 'Elite Fashion Boutique', 'contact@elitefashion.com', '789 Fashion Boulevard, New York, NY 10001']);
    }

    if (foodOwner) {
      await db.query(`
        INSERT IGNORE INTO stores (owner_id, name, email, address)
        VALUES (?, ?, ?, ?)
      `, [foodOwner.id, 'Gourmet Food Market', 'contact@gourmetfood.com', '321 Culinary Lane, Chicago, IL 60601']);
    }
    console.log('✓ Stores created');

    // Get store IDs
    const [stores] = await db.query("SELECT id, email FROM stores");
    const techStore = stores.find(s => s.email === 'contact@techhub.com');
    const fashionStore = stores.find(s => s.email === 'contact@elitefashion.com');
    const foodStore = stores.find(s => s.email === 'contact@gourmetfood.com');

    // Get normal users
    const normalUsers = users.filter(u => u.role === 'user');

    // Insert sample ratings
    if (normalUsers.length >= 3 && stores.length >= 3) {
      await db.query(`
        INSERT IGNORE INTO ratings (user_id, store_id, rating)
        VALUES 
          (?, ?, 5),
          (?, ?, 4),
          (?, ?, 5)
      `, [
        normalUsers[0].id, techStore.id,
        normalUsers[1].id, fashionStore.id,
        normalUsers[2].id, foodStore.id
      ]);
      console.log('✓ Sample ratings created');
    }

    console.log('\n✅ MySQL seeding completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
};

seedData();
