import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const pool = new Pool({
  user: 'pguser',
  host: 'localhost', 
  database: 'mypgdb',
  password: 'pgpassword',
  port: 5432,
});

async function initDB() {
  const client = await pool.connect();
  try {
    console.log('Connected to the database. Running initialization...');

    // 1. Create Users Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'admin',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Users table created or exists.');

    // 2. Create Menu Items Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price NUMERIC(10, 2) NOT NULL,
        rating NUMERIC(3, 1) DEFAULT 0.0,
        reviews INTEGER DEFAULT 0,
        image_url TEXT,
        category VARCHAR(100),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Menu_items table created or exists.');

    // 3. Seed initial Admin User IF it doesn't exist
    const { rows } = await client.query('SELECT * FROM users WHERE username = $1', ['admin']);
    if (rows.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await client.query(
        'INSERT INTO users (username, password, role) VALUES ($1, $2, $3)',
        ['admin', hashedPassword, 'admin']
      );
      console.log('Admin user seeded (Username: admin, Password: admin123)');
    } else {
      console.log('Admin user already exists.');
    }

    // 4. Seed initial Menu Items IF table is empty
    const menuItemsCheck = await client.query('SELECT COUNT(*) FROM menu_items');
    if (parseInt(menuItemsCheck.rows[0].count) === 0) {
      const mockBurgers = [
        ["Classic Cheeseburger", "Angus beef patty, cheddar cheese, fresh lettuce, tomato, onions, and our signature sauce.", 8.99, 4.8, 125, "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800&h=600", "Burgers"],
        ["Bacon Deluxe", "Double patty with crispy bacon strips, smoked gouda, BBQ sauce, and caramelized onions.", 10.99, 4.9, 85, "https://images.unsplash.com/photo-1594212264662-5cb0161498b5?auto=format&fit=crop&q=80&w=800&h=600", "Burgers"],
        ["Spicy Chicken", "Crispy fried chicken breast dipped in spicy buffalo sauce, coleslaw, and pickles.", 9.99, 4.6, 210, "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=800&h=600", "Burgers"],
        ["Veggie Supreme", "Black bean patty, avocado, arugula, tomato salsa, and vegan chipotle mayo.", 9.50, 4.7, 54, "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=800&h=600", "Burgers"],
        ["Mushroom Swiss", "Sautéed mushrooms, Swiss cheese, caramelized onions, and garlic aioli.", 11.50, 4.5, 92, "https://images.unsplash.com/photo-1586816001966-79b736744398?auto=format&fit=crop&q=80&w=800&h=600", "Burgers"]
      ];

      for (const burger of mockBurgers) {
        await client.query(
          'INSERT INTO menu_items (name, description, price, rating, reviews, image_url, category) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          burger
        );
      }
      console.log('Seeded initial mock menu_items.');
    }

    console.log('Database initialization complete!');
  } catch (error) {
    console.error('Error during database initialization:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

initDB();
