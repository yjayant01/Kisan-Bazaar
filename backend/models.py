from database import get_db_connection

class UserModel:
    @staticmethod
    def find_by_email(email):
        conn = get_db_connection()
        user = conn.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()
        conn.close()
        return dict(user) if user else None

    @staticmethod
    def find_by_id(user_id):
        conn = get_db_connection()
        user = conn.execute('SELECT id, name, email, phone, role FROM users WHERE id = ?', (user_id,)).fetchone()
        conn.close()
        return dict(user) if user else None

    @staticmethod
    def create(name, email, phone, password, role):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO users (name, email, phone, password, role)
            VALUES (?, ?, ?, ?, ?)
        ''', (name, email, phone, password, role))
        conn.commit()
        user_id = cursor.lastrowid
        conn.close()
        return UserModel.find_by_id(user_id)

class ProductModel:
    @staticmethod
    def get_all(search=None, category=None, location=None):
        conn = get_db_connection()
        query = '''
            SELECT p.*, u.name as farmer_name, u.phone as farmer_phone
            FROM products p
            JOIN users u ON p.farmer_id = u.id
            WHERE 1=1
        '''
        params = []

        if search:
            query += ' AND (p.name LIKE ? OR p.description LIKE ?)'
            params.extend([f'%{search}%', f'%{search}%'])

        if category and category.lower() != 'all':
            query += ' AND LOWER(p.category) = LOWER(?)'
            params.append(category)

        if location and location.lower() != 'all':
            query += ' AND LOWER(p.location) LIKE LOWER(?)'
            params.append(f'%{location}%')

        query += ' ORDER BY p.created_at DESC'
        products = conn.execute(query, params).fetchall()
        conn.close()
        return [dict(row) for row in products]

    @staticmethod
    def get_by_id(product_id):
        conn = get_db_connection()
        row = conn.execute('''
            SELECT p.*, u.name as farmer_name, u.phone as farmer_phone, u.email as farmer_email
            FROM products p
            JOIN users u ON p.farmer_id = u.id
            WHERE p.id = ?
        ''', (product_id,)).fetchone()
        conn.close()
        return dict(row) if row else None

    @staticmethod
    def get_by_farmer(farmer_id):
        conn = get_db_connection()
        products = conn.execute('''
            SELECT p.*, u.name as farmer_name
            FROM products p
            JOIN users u ON p.farmer_id = u.id
            WHERE p.farmer_id = ?
            ORDER BY p.created_at DESC
        ''', (farmer_id,)).fetchall()
        conn.close()
        return [dict(row) for row in products]

    @staticmethod
    def create(farmer_id, name, category, price, quantity, location, description, image):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO products (farmer_id, name, category, price, quantity, location, description, image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (farmer_id, name, category, price, quantity, location, description, image))
        conn.commit()
        product_id = cursor.lastrowid
        conn.close()
        return ProductModel.get_by_id(product_id)

    @staticmethod
    def update(product_id, name, category, price, quantity, location, description, image):
        conn = get_db_connection()
        conn.execute('''
            UPDATE products
            SET name = ?, category = ?, price = ?, quantity = ?, location = ?, description = ?, image = ?
            WHERE id = ?
        ''', (name, category, price, quantity, location, description, image, product_id))
        conn.commit()
        conn.close()
        return ProductModel.get_by_id(product_id)

    @staticmethod
    def delete(product_id):
        conn = get_db_connection()
        conn.execute('DELETE FROM products WHERE id = ?', (product_id,))
        conn.commit()
        conn.close()
        return True

class OrderModel:
    @staticmethod
    def create(product_id, customer_id, quantity, status='Pending'):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO orders (product_id, customer_id, quantity, status)
            VALUES (?, ?, ?, ?)
        ''', (product_id, customer_id, quantity, status))
        conn.commit()
        order_id = cursor.lastrowid
        conn.close()
        return order_id

    @staticmethod
    def get_by_customer(customer_id):
        conn = get_db_connection()
        orders = conn.execute('''
            SELECT o.*, p.name as product_name, p.price as product_price, p.image as product_image,
                   u.name as farmer_name, u.phone as farmer_phone, u.email as farmer_email, p.location
            FROM orders o
            JOIN products p ON o.product_id = p.id
            JOIN users u ON p.farmer_id = u.id
            WHERE o.customer_id = ?
            ORDER BY o.created_at DESC
        ''', (customer_id,)).fetchall()
        conn.close()
        return [dict(row) for row in orders]

    @staticmethod
    def get_by_farmer(farmer_id):
        conn = get_db_connection()
        orders = conn.execute('''
            SELECT o.*, p.name as product_name, p.price as product_price, p.image as product_image,
                   c.name as customer_name, c.phone as customer_phone, c.email as customer_email
            FROM orders o
            JOIN products p ON o.product_id = p.id
            JOIN users c ON o.customer_id = c.id
            WHERE p.farmer_id = ?
            ORDER BY o.created_at DESC
        ''', (farmer_id,)).fetchall()
        conn.close()
        return [dict(row) for row in orders]

    @staticmethod
    def update_status(order_id, status):
        conn = get_db_connection()
        conn.execute('UPDATE orders SET status = ? WHERE id = ?', (status, order_id))
        conn.commit()
        conn.close()
        return True
