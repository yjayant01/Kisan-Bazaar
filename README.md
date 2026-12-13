# 🌾 Kisan Bazaar — Direct Farm-to-Consumer Marketplace

A full-stack college project connecting local farmers directly with nearby customers to buy fresh agricultural harvest without middlemen.

---

## 📌 Project Overview
- **Goal:** Enable farmers to list their harvested vegetables, grains, fruits, etc., and allow local customers to discover, order, and contact farmers directly.
- **Frontend:** React.js (built with Vite for fast performance), React Router, Axios, Lucide Icons, clean CSS.
- **Backend:** Python with Flask, Flask-CORS, Werkzeug.
- **Database:** SQLite3 (Local file-based, zero setup needed, preloaded with realistic sample data).
- **Session:** Role-based authentication (`farmer` and `customer`) stored in `localStorage`.

---

## 📂 Project Directory Structure

```text
Kisan Bazaar/
├── backend/
│   ├── app.py              # Flask server and REST API routes
│   ├── database.py         # SQLite connection, table schemas, and seed data
│   ├── models.py           # Database query models for Users, Products, Orders
│   ├── requirements.txt    # Python dependencies (Flask, flask-cors, etc.)
│   ├── kisan_bazaar.db     # SQLite database file (created automatically)
│   └── uploads/            # Folder for storing uploaded product photos
│
├── frontend/
│   ├── index.html          # HTML entry point with Google Fonts
│   ├── vite.config.js      # Vite build configuration
│   ├── package.json        # Frontend dependencies & scripts
│   └── src/
│       ├── api.js          # Centralized Axios configuration for Flask API
│       ├── main.jsx        # React root entry file
│       ├── App.jsx         # App router and master layout
│       ├── styles.css      # Agricultural green themed CSS styling
│       ├── context/
│       │   ├── AuthContext.jsx   # User login/logout and session management
│       │   └── CartContext.jsx   # Shopping cart state, counter badge, & localStorage sync
│       ├── components/
│       │   ├── Navbar.jsx        # Navigation bar with role badges & Cart badge
│       │   ├── Footer.jsx        # Footer with project details
│       │   ├── ProductCard.jsx   # Produce card with price, stock, quick Add to Cart
│       │   └── ProductForm.jsx   # Form to Add & Edit produce with presets
│       └── pages/
│           ├── Home.jsx              # Hero banner, features & featured produce
│           ├── Products.jsx          # Catalog with search, category & location filters
│           ├── ProductDetails.jsx    # Produce details, Add to Cart & Buy Now checkout
│           ├── Cart.jsx              # Shopping cart & direct order placement with address
│           ├── SellProduct.jsx       # Produce listing page for farmers
│           ├── Login.jsx             # User login with quick demo credentials
│           ├── Register.jsx          # Registration with Farmer/Customer role
│           ├── FarmerDashboard.jsx   # Product inventory & incoming customer orders with filters
│           ├── CustomerDashboard.jsx # Order tracker & connected farmers directory
│           ├── AdminDashboard.jsx    # System Administrator panel (users, listings, orders, metrics)
│           └── About.jsx             # Project background and problem statement
└── README.md
```

---

## ⚙️ Installation & Setup (Step-by-Step for Beginners)

### 1. Prerequisites
Ensure you have the following installed on your computer:
- **Python** (version 3.8 or higher) — check with `python --version`
- **Node.js** (version 18 or higher) — check with `node -v`

---

### 2. Backend Setup (Flask + SQLite)

1. Open a terminal or Command Prompt, and navigate to the `backend` folder:
   ```bash
   cd "backend"
   ```

2. (Optional but recommended) Create and activate a Python virtual environment:
   - On Windows:
     ```bash
     python -m venv venv
     .\venv\Scripts\activate
     ```
   - On Mac/Linux:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Initialize and seed the SQLite database:
   ```bash
   python database.py
   ```
   *(This creates `kisan_bazaar.db` with 8+ sample products, 2 farmers, and 1 customer).*

5. Start the Flask Backend Server:
   ```bash
   python app.py
   ```
   The backend will run on: **`http://127.0.0.1:5000`**

---

### 3. Frontend Setup (React.js + Vite)

1. Open a **second terminal window** (keep the backend terminal running!).
2. Navigate to the `frontend` folder:
   ```bash
   cd "frontend"
   ```

3. Install the frontend dependencies:
   ```bash
   npm install
   ```

4. Start the React development server:
   ```bash
   npm run dev
   ```
5. Open your browser and go to: **`http://localhost:5173`**

---

## 🔑 Pre-Configured Demo Accounts for Testing

| Role | Email | Password | What You Can Test |
| :--- | :--- | :--- | :--- |
| **Farmer** | `ramesh@kisan.com` | `password123` | Add Produce, Edit Produce, Delete Produce, Filter Products & Orders, Fulfill Orders |
| **Farmer** | `suresh@kisan.com` | `password123` | View listed Mangoes, Rice, Mustard; manage harvest listings & orders |
| **Customer** | `anita@gmail.com` | `password123` | Browse catalog, Filter by Category/City, Add to Cart, Direct Place Order, View Order History |
| **Administrator** | `admin@kisan.com` | `admin123` | View platform analytics, Manage & delete users, Moderate produce, Supervise all orders |

*(You can also click **Register** to create any new Farmer or Customer account).*

---

## 🌐 REST API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/register` | Register a new user (`farmer`, `customer`, or `admin`) |
| `POST` | `/api/login` | Authenticate user and return session data |
| `GET` | `/api/products` | Get products (supports `?search=`, `?category=`, `?location=`) |
| `GET` | `/api/products/<id>` | Get complete details of a single product with farmer info |
| `POST` | `/api/products` | Create a new produce listing (Farmer only) |
| `PUT` | `/api/products/<id>` | Update an existing produce listing |
| `DELETE` | `/api/products/<id>` | Delete a produce listing |
| `GET` | `/api/farmers/<id>/products` | Retrieve all produce listed by a specific farmer |
| `POST` | `/api/orders` | Direct order checkout (multi-item cart or single product) with address, phone & COD |
| `GET` | `/api/orders` | Retrieve orders (filtered by `?customer_id=`, `?farmer_id=`, `?status=`, `?search=`, or all for Admin) |
| `PUT` | `/api/orders/<id>/status` | Update order status (`Pending`, `Accepted`, `Completed`, `Cancelled`) |
| `GET` | `/api/admin/stats` | System metrics: users by role, active listings, revenue, order totals |
| `GET` | `/api/admin/users` | List all users (supports `?search=` and `?role=`) |
| `DELETE` | `/api/admin/users/<id>` | Remove a user account and associated records |
| `POST` | `/api/upload` | Upload a product photo to the backend server |

---

## 🎓 College Viva / Project Presentation Points

- **Why SQLite?** SQLite is self-contained, serverless, zero-configuration, and stores data in a single local `.db` file, making it ideal for college demonstrations without paying for cloud databases.
- **Why REST API?** Decouples the React frontend from the Flask backend, allowing either side to be scaled, modified, or tested independently.
- **Why CORS is required?** Because the frontend runs on port `5173` and Flask runs on port `5000`. `flask-cors` enables the browser to make cross-origin requests safely.
- **How does Farmer-to-Consumer direct link help?** Eliminates the 30-50% cut traditionally taken by commission middlemen, leading to lower prices for customers and higher profits for farmers.
