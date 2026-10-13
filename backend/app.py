import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from database import init_db
from models import UserModel, ProductModel, OrderModel

app = Flask(__name__)
# Enable CORS for all routes so React frontend on localhost:5173 can communicate seamlessly
CORS(app)

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'gif'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Serve uploaded images statically
@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# Initialize Database on Startup
with app.app_context():
    init_db()

# --- HEALTH CHECK ---
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "Kisan Bazaar API is running smoothly!"}), 200

# --- AUTHENTICATION APIS ---
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    phone = data.get('phone', '').strip()
    password = data.get('password', '').strip()
    role = data.get('role', 'customer').strip().lower()

    if not all([name, email, phone, password, role]):
        return jsonify({"error": "All fields are required"}), 400

    if role not in ['farmer', 'customer']:
        return jsonify({"error": "Role must be 'farmer' or 'customer'"}), 400

    if UserModel.find_by_email(email):
        return jsonify({"error": "An account with this email already exists"}), 409

    user = UserModel.create(name, email, phone, password, role)
    return jsonify({
        "message": "User registered successfully",
        "user": user
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '').strip()

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = UserModel.find_by_email(email)
    if not user or user['password'] != password:
        return jsonify({"error": "Invalid email or password"}), 401

    # Return safe user data without password
    safe_user = {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "phone": user["phone"],
        "role": user["role"]
    }
    return jsonify({
        "message": "Login successful",
        "user": safe_user
    }), 200

# --- PRODUCT APIS ---
@app.route('/api/products', methods=['GET'])
def get_products():
    search = request.args.get('search', '').strip()
    category = request.args.get('category', '').strip()
    location = request.args.get('location', '').strip()

    products = ProductModel.get_all(
        search=search if search else None,
        category=category if category else None,
        location=location if location else None
    )
    return jsonify(products), 200

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    product = ProductModel.get_by_id(product_id)
    if not product:
        return jsonify({"error": "Product not found"}), 404
    return jsonify(product), 200

@app.route('/api/products', methods=['POST'])
def create_product():
    data = request.get_json() or {}
    farmer_id = data.get('farmer_id')
    name = data.get('name', '').strip()
    category = data.get('category', '').strip()
    price = data.get('price')
    quantity = data.get('quantity', '').strip()
    location = data.get('location', '').strip()
    description = data.get('description', '').strip()
    image = data.get('image', '').strip()

    if not all([farmer_id, name, category, price, quantity, location]):
        return jsonify({"error": "Missing required product fields"}), 400

    try:
        price = float(price)
    except ValueError:
        return jsonify({"error": "Price must be a valid number"}), 400

    default_image = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'
    final_image = image if image else default_image

    product = ProductModel.create(
        farmer_id=int(farmer_id),
        name=name,
        category=category,
        price=price,
        quantity=quantity,
        location=location,
        description=description,
        image=final_image
    )
    return jsonify({
        "message": "Product created successfully",
        "product": product
    }), 201

@app.route('/api/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    existing = ProductModel.get_by_id(product_id)
    if not existing:
        return jsonify({"error": "Product not found"}), 404

    data = request.get_json() or {}
    name = data.get('name', existing['name']).strip()
    category = data.get('category', existing['category']).strip()
    price = data.get('price', existing['price'])
    quantity = data.get('quantity', existing['quantity']).strip()
    location = data.get('location', existing['location']).strip()
    description = data.get('description', existing['description']).strip()
    image = data.get('image', existing['image']).strip()

    try:
        price = float(price)
    except ValueError:
        return jsonify({"error": "Price must be a valid number"}), 400

    updated = ProductModel.update(
        product_id=product_id,
        name=name,
        category=category,
        price=price,
        quantity=quantity,
        location=location,
        description=description,
        image=image
    )
    return jsonify({
        "message": "Product updated successfully",
        "product": updated
    }), 200

@app.route('/api/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    existing = ProductModel.get_by_id(product_id)
    if not existing:
        return jsonify({"error": "Product not found"}), 404

    ProductModel.delete(product_id)
    return jsonify({"message": "Product deleted successfully"}), 200

@app.route('/api/farmers/<int:farmer_id>/products', methods=['GET'])
def get_farmer_products(farmer_id):
    products = ProductModel.get_by_farmer(farmer_id)
    return jsonify(products), 200

# --- ORDER / REQUEST APIS ---
@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.get_json() or {}
    product_id = data.get('product_id')
    customer_id = data.get('customer_id')
    quantity = data.get('quantity', '').strip()

    if not all([product_id, customer_id, quantity]):
        return jsonify({"error": "product_id, customer_id, and quantity are required"}), 400

    product = ProductModel.get_by_id(product_id)
    if not product:
        return jsonify({"error": "Product does not exist"}), 404

    order_id = OrderModel.create(
        product_id=int(product_id),
        customer_id=int(customer_id),
        quantity=quantity,
        status='Pending'
    )
    return jsonify({
        "message": "Order placed successfully! The farmer has been notified.",
        "order_id": order_id
    }), 201

@app.route('/api/orders', methods=['GET'])
def get_orders():
    customer_id = request.args.get('customer_id')
    farmer_id = request.args.get('farmer_id')

    if customer_id:
        orders = OrderModel.get_by_customer(int(customer_id))
    elif farmer_id:
        orders = OrderModel.get_by_farmer(int(farmer_id))
    else:
        return jsonify({"error": "customer_id or farmer_id query parameter is required"}), 400

    return jsonify(orders), 200

@app.route('/api/orders/<int:order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    data = request.get_json() or {}
    status = data.get('status', '').strip()

    if status not in ['Pending', 'Accepted', 'Completed', 'Cancelled']:
        return jsonify({"error": "Invalid status value"}), 400

    OrderModel.update_status(order_id, status)
    return jsonify({"message": f"Order status updated to '{status}'"}), 200

# --- FILE UPLOAD API ---
@app.route('/api/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({"error": "No file part in request"}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # Unique timestamp prefix
        import time
        unique_name = f"{int(time.time())}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_name)
        file.save(filepath)
        # Return full accessible URL path
        return jsonify({
            "url": f"http://127.0.0.1:5000/uploads/{unique_name}"
        }), 201
    else:
        return jsonify({"error": "File type not allowed. Use png, jpg, jpeg, webp, gif"}), 400

if __name__ == '__main__':
    print("[SERVER] Starting Kisan Bazaar Flask Backend on http://127.0.0.1:5000 ...")
    app.run(host='127.0.0.1', port=5000, debug=True)
