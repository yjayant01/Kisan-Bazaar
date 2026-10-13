import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'kisan_bazaar.db')

def get_db_connection():
    """Returns a SQLite database connection with row factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes tables and seeds initial data if database is empty."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('farmer', 'customer'))
        )
    ''')

    # Create products table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            farmer_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            quantity TEXT NOT NULL,
            location TEXT NOT NULL,
            description TEXT,
            image TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (farmer_id) REFERENCES users (id) ON DELETE CASCADE
        )
    ''')

    # Create orders table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER NOT NULL,
            customer_id INTEGER NOT NULL,
            quantity TEXT NOT NULL,
            status TEXT DEFAULT 'Pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
            FOREIGN KEY (customer_id) REFERENCES users (id) ON DELETE CASCADE
        )
    ''')

    conn.commit()

    # Check if data already exists
    cursor.execute('SELECT COUNT(*) FROM users')
    user_count = cursor.fetchone()[0]

    if user_count == 0:
        print("[INFO] Seeding initial database with sample farmers, customers, and products...")
        seed_data(cursor)
        conn.commit()
        print("[SUCCESS] Database successfully seeded!")

    conn.close()

def seed_data(cursor):
    """Populates the database with realistic sample records."""
    # 1. Seed Users (2 Farmers, 1 Customer)
    users = [
        ('Ramesh Kumar', 'ramesh@kisan.com', '+91 9876543210', 'password123', 'farmer'),
        ('Suresh Patel', 'suresh@kisan.com', '+91 9812345678', 'password123', 'farmer'),
        ('Anita Sharma', 'anita@gmail.com', '+91 9898989898', 'password123', 'customer')
    ]
    cursor.executemany('''
        INSERT INTO users (name, email, phone, password, role)
        VALUES (?, ?, ?, ?, ?)
    ''', users)

    # 2. Seed Products
    # Using reliable Unsplash agricultural imagery
    products = [
        (
            1,
            'Fresh Farm Tomatoes',
            'Vegetables',
            30.0,
            '120 kg',
            'Nashik, Maharashtra',
            'Naturally grown, pesticide-free ripe red tomatoes directly plucked this morning from our farm.',
            'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80'
        ),
        (
            1,
            'Organic Potatoes',
            'Vegetables',
            25.0,
            '250 kg',
            'Agra, Uttar Pradesh',
            'Freshly harvested organic medium-sized potatoes. Great for cooking and long storage.',
            'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80'
        ),
        (
            1,
            'Red Onions (Nashik Pyaz)',
            'Vegetables',
            35.0,
            '180 kg',
            'Lasalgaon, Maharashtra',
            'Crisp, pungently flavorful red onions sun-dried and ready for bulk distribution.',
            'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&auto=format&fit=crop&q=80'
        ),
        (
            1,
            'Golden Sharbati Wheat',
            'Grains',
            42.0,
            '500 kg',
            'Sehore, Madhya Pradesh',
            'Premium quality heavy golden Sharbati wheat grains, cleaned and bagged for sweet rotis.',
            'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80'
        ),
        (
            2,
            'Traditional Basmati Rice',
            'Grains',
            85.0,
            '350 kg',
            'Karnal, Haryana',
            'Aged long-grain aromatic Basmati paddy processed traditionally without chemical polishing.',
            'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80'
        ),
        (
            2,
            'Alphonso (Hapus) Mangoes',
            'Fruits',
            450.0,
            '60 dozen',
            'Ratnagiri, Maharashtra',
            'Authentic GI-tagged Ratnagiri Alphonso mangoes, sweet, juicy, and carbide-free tree ripened.',
            'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&auto=format&fit=crop&q=80'
        ),
        (
            2,
            'Pure Yellow Mustard Seeds',
            'Oilseeds',
            95.0,
            '90 kg',
            'Bharatpur, Rajasthan',
            'High oil yield yellow mustard seeds (Sarson), rich in natural aroma and zero adulteration.',
            'https://images.unsplash.com/photo-1628189679122-3860bb4f7287?w=600&auto=format&fit=crop&q=80'
        ),
        (
            1,
            'Green Farm Spinach (Palak)',
            'Vegetables',
            20.0,
            '70 bunches',
            'Pune, Maharashtra',
            'Tender dark green spinach harvested with roots intact to retain garden freshness.',
            'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&auto=format&fit=crop&q=80'
        )
    ]
    cursor.executemany('''
        INSERT INTO products (farmer_id, name, category, price, quantity, location, description, image)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', products)

    # 3. Seed Sample Orders
    orders = [
        (1, 3, '5 kg', 'Pending'),
        (5, 3, '10 kg', 'Accepted')
    ]
    cursor.executemany('''
        INSERT INTO orders (product_id, customer_id, quantity, status)
        VALUES (?, ?, ?, ?)
    ''', orders)

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully at:", DB_PATH)
