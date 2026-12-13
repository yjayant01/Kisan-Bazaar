import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Users,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Search,
  Filter,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

const AdminDashboard = () => {
  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'products' | 'orders'

  // User Filter State
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  // Product Filter State
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');

  // Order Filter State
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchAllAdminData();
  }, [currentUser, isAdmin]);

  const fetchAllAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, prodRes, ordersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/products'),
        api.get('/orders')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setProducts(prodRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch administrator data. Ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId, userName, role) => {
    if (role === 'admin') {
      alert('Administrator accounts cannot be deleted.');
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete user "${userName}" and all associated data?`)) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setSuccessMsg(`User "${userName}" was removed successfully.`);
      setTimeout(() => setSuccessMsg(''), 3000);
      // Refresh stats and dependent items
      fetchAllAdminData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to delete user.');
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!window.confirm(`Are you sure you want to delete produce listing "${productName}"?`)) {
      return;
    }

    try {
      await api.delete(`/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setSuccessMsg(`Product "${productName}" was deleted successfully.`);
      setTimeout(() => setSuccessMsg(''), 3000);
      fetchAllAdminData();
    } catch (err) {
      console.error(err);
      setError('Failed to delete produce listing.');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      setSuccessMsg(`Order #${orderId} status changed to "${newStatus}"`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to update order status.');
    }
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
    if (userSearch.trim()) {
      const q = userSearch.toLowerCase();
      const match =
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone && u.phone.includes(q)) ||
        String(u.id).includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    if (productCategoryFilter !== 'all') {
      if (p.category.toLowerCase() !== productCategoryFilter.toLowerCase()) return false;
    }
    if (productSearch.trim()) {
      const q = productSearch.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        (p.farmer_name && p.farmer_name.toLowerCase().includes(q)) ||
        (p.location && p.location.toLowerCase().includes(q)) ||
        String(p.id).includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'all') {
      if (o.status.toLowerCase() !== orderStatusFilter.toLowerCase()) return false;
    }
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      const match =
        String(o.id).includes(q) ||
        (o.product_name && o.product_name.toLowerCase().includes(q)) ||
        (o.customer_name && o.customer_name.toLowerCase().includes(q)) ||
        (o.farmer_name && o.farmer_name.toLowerCase().includes(q)) ||
        (o.delivery_address && o.delivery_address.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  if (!currentUser || !isAdmin) return null;

  return (
    <div style={{ padding: '40px 0 90px' }}>
      <div className="container">
        {/* Admin Header */}
        <div className="dashboard-header" style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '24px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#eef2ff', color: '#4338ca', padding: '4px 12px', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: '800', marginBottom: '8px' }}>
              <ShieldAlert size={14} />
              SYSTEM ADMINISTRATOR CONSOLE
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#0f172a', margin: '4px 0' }}>
              Platform Overview & Management
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Monitor users, supervise harvest listings, review direct orders, and oversee farm sales
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={fetchAllAdminData}
              className="btn btn-secondary btn-sm"
              disabled={loading}
              title="Refresh all records from SQLite database"
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh Data
            </button>
          </div>
        </div>

        {/* Feedback alerts */}
        {successMsg && <div className="alert alert-success" style={{ marginTop: '20px' }}>{successMsg}</div>}
        {error && <div className="alert alert-error" style={{ marginTop: '20px' }}>{error}</div>}

        {/* Key Platform Metric Cards */}
        <div className="stats-grid" style={{ marginTop: '28px' }}>
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#e0e7ff', color: '#4338ca', borderColor: '#c7d2fe' }}>
              <Users size={26} />
            </div>
            <div>
              <div className="stat-value">{stats?.users?.total_users ?? users.length}</div>
              <div className="stat-label">Total Registered Users</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                🌾 {stats?.users?.farmers_count ?? 0} Farmers &bull; 🛒 {stats?.users?.customers_count ?? 0} Customers
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#dcfce7', color: '#15803d', borderColor: '#bbf7d0' }}>
              <Package size={26} />
            </div>
            <div>
              <div className="stat-value">{stats?.products?.total_products ?? products.length}</div>
              <div className="stat-label">Active Harvest Listings</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                Across {stats?.products?.categories_count ?? 0} Categories in {stats?.products?.locations_count ?? 0} Locations
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#fefce8', color: '#ca8a04', borderColor: '#fef08a' }}>
              <ShoppingBag size={26} />
            </div>
            <div>
              <div className="stat-value">{stats?.orders?.total_orders ?? orders.length}</div>
              <div className="stat-label">Customer Orders Placed</div>
              <div style={{ fontSize: '0.78rem', color: '#ca8a04', fontWeight: '700', marginTop: '4px' }}>
                ⏳ {stats?.orders?.pending_orders ?? 0} Pending Fulfillment
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#f3e8ff', color: '#7e22ce', borderColor: '#e9d5ff' }}>
              <DollarSign size={26} />
            </div>
            <div>
              <div className="stat-value">
                ₹{Number(stats?.orders?.total_revenue ?? 0).toLocaleString()}
              </div>
              <div className="stat-label">Platform Gross Sales</div>
              <div style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: '700', marginTop: '4px' }}>
                ✓ {stats?.orders?.completed_orders ?? 0} Orders Delivered
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '36px', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('overview')}
          >
            <TrendingUp size={18} /> System Overview
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={18} /> User Management ({users.length})
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={18} /> All Produce Listings ({products.length})
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingBag size={18} /> All Customer Orders ({orders.length})
          </button>
        </div>

        {/* TAB 1: SYSTEM OVERVIEW */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
            {/* Recent Orders Card */}
            <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a' }}>Recent Direct Orders</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  style={{ background: 'none', border: 'none', color: '#15803d', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  View All <ChevronRight size={16} />
                </button>
              </div>

              {orders.slice(0, 5).length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {orders.slice(0, 5).map((ord) => (
                    <div key={ord.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.95rem' }}>{ord.product_name}</strong>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          Buyer: {ord.customer_name} &bull; Qty: {ord.quantity}
                        </span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: '800', color: '#15803d' }}>₹{ord.total_price || (ord.product_price * (parseFloat(ord.quantity) || 1))}</div>
                        <span className={`status-badge ${ord.status}`} style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>No orders placed yet.</p>
              )}
            </div>

            {/* Recent Harvest Additions Card */}
            <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a' }}>Latest Produce Listings</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  style={{ background: 'none', border: 'none', color: '#15803d', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  View All <ChevronRight size={16} />
                </button>
              </div>

              {products.slice(0, 5).length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {products.slice(0, 5).map((p) => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
                      <img
                        src={p.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'}
                        alt={p.name}
                        style={{ width: '44px', height: '44px', borderRadius: '8px', objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ display: 'block', fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</strong>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {p.farmer_name} &bull; {p.location}
                        </span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong style={{ color: '#15803d' }}>₹{p.price}</strong>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b' }}>{p.quantity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>No products listed yet.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div>
            <div className="section-header">
              <div>
                <h2 className="section-title">Registered User Accounts</h2>
                <p className="section-subtitle">Manage farmers, local buyers, and administrative logins</p>
              </div>
            </div>

            {/* Filter Bar for Users */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
              <div style={{ flex: '1', minWidth: '240px', position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '11px', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search by name, email, phone or ID..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '38px', margin: 0 }}
                />
              </div>

              <div style={{ minWidth: '180px' }}>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="form-input"
                  style={{ margin: 0 }}
                >
                  <option value="all">All Roles ({users.length})</option>
                  <option value="farmer">Farmers ({users.filter((u) => u.role === 'farmer').length})</option>
                  <option value="customer">Customers ({users.filter((u) => u.role === 'customer').length})</option>
                  <option value="admin">Administrators ({users.filter((u) => u.role === 'admin').length})</option>
                </select>
              </div>

              {(userSearch || userRoleFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => { setUserSearch(''); setUserRoleFilter('all'); }}
                  className="btn btn-secondary btn-sm"
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '12px' }}>
              Showing <strong>{filteredUsers.length}</strong> of {users.length} accounts
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Activity</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td><strong>#{u.id}</strong></td>
                      <td>
                        <strong style={{ color: '#0f172a' }}>{u.name}</strong>
                        {u.id === currentUser.id && (
                          <span style={{ marginLeft: '6px', fontSize: '0.72rem', background: '#eef2ff', color: '#4338ca', padding: '2px 6px', borderRadius: '4px' }}>
                            You
                          </span>
                        )}
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#475569' }}>
                          <Mail size={14} color="#64748b" /> {u.email}
                        </span>
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <Phone size={14} color="#15803d" /> {u.phone}
                        </span>
                      </td>
                      <td>
                        <span className={`role-badge ${u.role}`} style={u.role === 'admin' ? { background: '#eef2ff', color: '#4338ca', borderColor: '#c7d2fe' } : {}}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {u.role === 'farmer' && <span>{u.products_count ?? 0} Listed Items</span>}
                        {u.role === 'customer' && <span>{u.orders_count ?? 0} Orders Placed</span>}
                        {u.role === 'admin' && <span>System Access</span>}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {u.role !== 'admin' ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.name, u.role)}
                            className="btn btn-danger btn-sm"
                            title="Delete User Account"
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Protected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PRODUCE LISTINGS MANAGEMENT */}
        {activeTab === 'products' && (
          <div>
            <div className="section-header">
              <div>
                <h2 className="section-title">All Farm Produce Listings</h2>
                <p className="section-subtitle">Catalog items listed by registered farmers on the public marketplace</p>
              </div>
            </div>

            {/* Filter Bar for Products */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
              <div style={{ flex: '1', minWidth: '240px', position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '11px', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search by produce name, farmer, or location..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '38px', margin: 0 }}
                />
              </div>

              <div style={{ minWidth: '180px' }}>
                <select
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  className="form-input"
                  style={{ margin: 0 }}
                >
                  <option value="all">All Categories</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Grains & Cereals">Grains & Cereals</option>
                  <option value="Dairy & Poultry">Dairy & Poultry</option>
                  <option value="Spices">Spices</option>
                </select>
              </div>

              {(productSearch || productCategoryFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => { setProductSearch(''); setProductCategoryFilter('all'); }}
                  className="btn btn-secondary btn-sm"
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '12px' }}>
              Showing <strong>{filteredProducts.length}</strong> of {products.length} produce listings
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Harvest Stock</th>
                    <th>Farmer Name</th>
                    <th>Location</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={p.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'}
                          alt={p.name}
                          style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }}
                        />
                        <div>
                          <strong style={{ color: '#0f172a' }}>{p.name}</strong>
                          <span style={{ display: 'block', fontSize: '0.78rem', color: '#64748b' }}>Item #{p.id}</span>
                        </div>
                      </td>
                      <td>
                        <span className="category-tag" style={{ position: 'static' }}>{p.category}</span>
                      </td>
                      <td style={{ fontWeight: '800', color: '#15803d' }}>₹{p.price}</td>
                      <td>{p.quantity}</td>
                      <td>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>{p.farmer_name}</strong>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{p.farmer_phone}</span>
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}>
                          <MapPin size={13} color="#64748b" /> {p.location}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <a
                            href={`/products/${p.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            title="View on Store"
                          >
                            <ExternalLink size={13} />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="btn btn-danger btn-sm"
                            title="Delete Listing (Admin Moderation)"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ALL CUSTOMER ORDERS MANAGEMENT */}
        {activeTab === 'orders' && (
          <div>
            <div className="section-header">
              <div>
                <h2 className="section-title">Platform Direct Orders</h2>
                <p className="section-subtitle">Real-time orders placed across all registered farmers and customers</p>
              </div>
            </div>

            {/* Filter Bar for Orders */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
              <div style={{ flex: '1', minWidth: '240px', position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '11px', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search by order ID, buyer, farmer, produce, address..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '38px', margin: 0 }}
                />
              </div>

              <div style={{ minWidth: '180px' }}>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="form-input"
                  style={{ margin: 0 }}
                >
                  <option value="all">All Statuses ({orders.length})</option>
                  <option value="Pending">Pending ({orders.filter((o) => o.status === 'Pending').length})</option>
                  <option value="Accepted">Accepted ({orders.filter((o) => o.status === 'Accepted').length})</option>
                  <option value="Completed">Completed ({orders.filter((o) => o.status === 'Completed').length})</option>
                  <option value="Cancelled">Cancelled ({orders.filter((o) => o.status === 'Cancelled').length})</option>
                </select>
              </div>

              {(orderSearch || orderStatusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => { setOrderSearch(''); setOrderStatusFilter('all'); }}
                  className="btn btn-secondary btn-sm"
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '12px' }}>
              Showing <strong>{filteredOrders.length}</strong> of {orders.length} platform orders
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Produce Item</th>
                    <th>Buyer & Contact</th>
                    <th>Farmer & Origin</th>
                    <th>Delivery Address</th>
                    <th>Amount (₹)</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Admin Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td><strong>#{ord.id}</strong></td>
                      <td>
                        <strong>{ord.product_name}</strong>
                        <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b' }}>Qty: {ord.quantity}</span>
                      </td>
                      <td>
                        <strong>{ord.customer_name}</strong>
                        <span style={{ display: 'block', fontSize: '0.8rem', color: '#15803d' }}>
                          {ord.contact_phone || ord.customer_phone}
                        </span>
                      </td>
                      <td>
                        <strong>{ord.farmer_name}</strong>
                        <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b' }}>{ord.farmer_phone}</span>
                      </td>
                      <td style={{ maxWidth: '200px', fontSize: '0.82rem', color: '#334155' }}>
                        <div>{ord.delivery_address || 'Local farm pickup'}</div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{ord.payment_method || 'COD'}</span>
                      </td>
                      <td style={{ fontWeight: '800', color: '#15803d', fontSize: '1rem' }}>
                        ₹{ord.total_price || (ord.product_price * (parseFloat(ord.quantity) || 1))}
                      </td>
                      <td>
                        <span className={`status-badge ${ord.status}`}>{ord.status}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                          style={{
                            fontSize: '0.8rem',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Accepted">Accepted</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
