import re
from database import get_db_connection

STATE_MAP = {
    'up': 'uttar pradesh',
    'mp': 'madhya pradesh',
    'mh': 'maharashtra',
    'hr': 'haryana',
    'rj': 'rajasthan',
    'pb': 'punjab',
    'dl': 'delhi',
    'uk': 'uttarakhand',
    'wb': 'west bengal',
    'gj': 'gujarat',
}

def get_word_variants(word):
    """Generate root/stem variants for singular and plural matches."""
    variants = [word]
    if word.endswith('ies') and len(word) > 4:
        variants.append(word[:-3] + 'y')
    elif word.endswith('es') and len(word) > 3:
        variants.append(word[:-2])
        variants.append(word[:-1])
    elif word.endswith('s') and len(word) > 2:
        variants.append(word[:-1])
    # Check state abbreviations
    if word in STATE_MAP:
        variants.append(STATE_MAP[word])
    return list(dict.fromkeys(variants))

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

    @staticmethod
    def get_all(search=None, role=None):
        conn = get_db_connection()
        query = '''
            SELECT u.id, u.name, u.email, u.phone, u.role,
                   COUNT(DISTINCT p.id) as products_count,
                   COUNT(DISTINCT o.id) as orders_count
            FROM users u
            LEFT JOIN products p ON u.id = p.farmer_id
            LEFT JOIN orders o ON u.id = o.customer_id
            WHERE 1=1
        '''
        params = []
        if role and role.strip() and role.strip().lower() != 'all':
            query += ' AND LOWER(u.role) = ?'
            params.append(role.strip().lower())
        if search and search.strip():
            s = f"%{search.strip().lower()}%"
            query += ' AND (LOWER(u.name) LIKE ? OR LOWER(u.email) LIKE ? OR LOWER(u.phone) LIKE ?)'
            params.extend([s, s, s])
        query += ' GROUP BY u.id ORDER BY u.id DESC'
        users = conn.execute(query, params).fetchall()
        conn.close()
        return [dict(row) for row in users]

    @staticmethod
    def delete(user_id):
        conn = get_db_connection()
        conn.execute('DELETE FROM users WHERE id = ?', (user_id,))
        conn.commit()
        conn.close()
        return True

class ProductModel:
    @staticmethod
    def get_all(search=None, category=None, location=None, sort='newest'):
        conn = get_db_connection()
        query = '''
            SELECT p.*, u.name as farmer_name, u.phone as farmer_phone
            FROM products p
            JOIN users u ON p.farmer_id = u.id
            WHERE 1=1
        '''
        params = []

        # 1. Search filter: tokenized and matches across name, description, location, category, farmer
        if search and search.strip():
            clean_search = search.strip().lower()
            words = [w for w in re.split(r'[\s,._\-/]+', clean_search) if w]
            for word in words:
                variants = get_word_variants(word)
                sub_clauses = []
                for v in variants:
                    sub_clauses.append('LOWER(p.name) LIKE ?')
                    sub_clauses.append('LOWER(p.description) LIKE ?')
                    sub_clauses.append('LOWER(p.location) LIKE ?')
                    sub_clauses.append('LOWER(p.category) LIKE ?')
                    sub_clauses.append('LOWER(u.name) LIKE ?')
                    wildcard = f'%{v}%'
                    params.extend([wildcard, wildcard, wildcard, wildcard, wildcard])
                query += f' AND ({" OR ".join(sub_clauses)})'

        # 2. Category filter: supports singular/plural matching
        if category and category.strip() and category.strip().lower() != 'all':
            clean_category = category.strip().lower()
            cat_variants = get_word_variants(clean_category)
            sub_clauses = ['LOWER(p.category) LIKE ?' for _ in cat_variants]
            query += f' AND ({" OR ".join(sub_clauses)})'
            params.extend([f'%{c}%' for c in cat_variants])

        # 3. Location / City filter: tokenized and handles state abbreviations (e.g. "Aligarh UP")
        if location and location.strip() and location.strip().lower() != 'all':
            clean_location = location.strip().lower()
            loc_words = [w for w in re.split(r'[\s,._\-/]+', clean_location) if w]
            for w in loc_words:
                mapped_state = STATE_MAP.get(w, w)
                query += ' AND (LOWER(p.location) LIKE ? OR LOWER(p.location) LIKE ?)'
                params.extend([f'%{w}%', f'%{mapped_state}%'])

        # 4. Sorting
        if sort == 'price_asc':
            query += ' ORDER BY p.price ASC'
        elif sort == 'price_desc':
            query += ' ORDER BY p.price DESC'
        else:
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
    def create(product_id, customer_id, quantity, total_price=0.0, delivery_address='', contact_phone='', payment_method='Cash on Delivery', status='Pending'):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO orders (product_id, customer_id, quantity, total_price, delivery_address, contact_phone, payment_method, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (product_id, customer_id, quantity, total_price, delivery_address, contact_phone, payment_method, status))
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
    def get_by_farmer(farmer_id, status=None, search=None):
        conn = get_db_connection()
        query = '''
            SELECT o.*, p.name as product_name, p.price as product_price, p.image as product_image,
                   c.name as customer_name, c.phone as customer_phone, c.email as customer_email
            FROM orders o
            JOIN products p ON o.product_id = p.id
            JOIN users c ON o.customer_id = c.id
            WHERE p.farmer_id = ?
        '''
        params = [farmer_id]
        if status and status.strip() and status.strip().lower() != 'all':
            query += ' AND LOWER(o.status) = ?'
            params.append(status.strip().lower())
        if search and search.strip():
            s = f"%{search.strip().lower()}%"
            query += ' AND (LOWER(p.name) LIKE ? OR LOWER(c.name) LIKE ? OR CAST(o.id AS TEXT) LIKE ? OR LOWER(o.delivery_address) LIKE ?)'
            params.extend([s, s, s, s])
        query += ' ORDER BY o.created_at DESC'
        orders = conn.execute(query, params).fetchall()
        conn.close()
        return [dict(row) for row in orders]

    @staticmethod
    def get_all(status=None, search=None):
        conn = get_db_connection()
        query = '''
            SELECT o.*, p.name as product_name, p.price as product_price, p.image as product_image,
                   p.location as product_location,
                   f.name as farmer_name, f.phone as farmer_phone, f.email as farmer_email,
                   c.name as customer_name, c.phone as customer_phone, c.email as customer_email
            FROM orders o
            JOIN products p ON o.product_id = p.id
            JOIN users f ON p.farmer_id = f.id
            JOIN users c ON o.customer_id = c.id
            WHERE 1=1
        '''
        params = []
        if status and status.strip() and status.strip().lower() != 'all':
            query += ' AND LOWER(o.status) = ?'
            params.append(status.strip().lower())
        if search and search.strip():
            s = f"%{search.strip().lower()}%"
            query += ' AND (LOWER(p.name) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(f.name) LIKE ? OR CAST(o.id AS TEXT) LIKE ? OR LOWER(o.delivery_address) LIKE ?)'
            params.extend([s, s, s, s, s])
        query += ' ORDER BY o.created_at DESC'
        orders = conn.execute(query, params).fetchall()
        conn.close()
        return [dict(row) for row in orders]

    @staticmethod
    def update_status(order_id, status):
        conn = get_db_connection()
        conn.execute('UPDATE orders SET status = ? WHERE id = ?', (status, order_id))
        conn.commit()
        conn.close()
        return True

class AdminModel:
    @staticmethod
    def get_stats():
        conn = get_db_connection()
        users = conn.execute('''
            SELECT
                COUNT(*) as total_users,
                SUM(CASE WHEN role = 'farmer' THEN 1 ELSE 0 END) as farmers_count,
                SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) as customers_count,
                SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins_count
            FROM users
        ''').fetchone()

        products = conn.execute('''
            SELECT
                COUNT(*) as total_products,
                COUNT(DISTINCT category) as categories_count,
                COUNT(DISTINCT location) as locations_count,
                COALESCE(ROUND(AVG(price), 2), 0.0) as avg_price
            FROM products
        ''').fetchone()

        orders = conn.execute('''
            SELECT
                COUNT(*) as total_orders,
                SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending_orders,
                SUM(CASE WHEN status = 'Accepted' THEN 1 ELSE 0 END) as accepted_orders,
                SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed_orders,
                SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) as cancelled_orders,
                COALESCE(ROUND(SUM(total_price), 2), 0.0) as total_revenue
            FROM orders
        ''').fetchone()

        recent_orders = conn.execute('''
            SELECT o.id, o.quantity, o.total_price, o.status, o.created_at,
                   p.name as product_name,
                   c.name as customer_name,
                   f.name as farmer_name
            FROM orders o
            JOIN products p ON o.product_id = p.id
            JOIN users c ON o.customer_id = c.id
            JOIN users f ON p.farmer_id = f.id
            ORDER BY o.created_at DESC
            LIMIT 6
        ''').fetchall()

        recent_products = conn.execute('''
            SELECT p.id, p.name, p.category, p.price, p.location, p.created_at,
                   u.name as farmer_name
            FROM products p
            JOIN users u ON p.farmer_id = u.id
            ORDER BY p.created_at DESC
            LIMIT 6
        ''').fetchall()

        conn.close()

        return {
            "users": dict(users) if users else {},
            "products": dict(products) if products else {},
            "orders": dict(orders) if orders else {},
            "recent_orders": [dict(r) for r in recent_orders],
            "recent_products": [dict(r) for r in recent_products]
        }
