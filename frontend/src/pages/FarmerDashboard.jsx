import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import ProductForm from '../components/ProductForm';
import {
  Plus,
  Edit2,
  Trash2,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Phone,
  MessageCircle,
  DollarSign,
  ArrowUpRight,
  Search,
  Filter,
  RotateCcw,
  SlidersHorizontal
} from 'lucide-react';

const FarmerDashboard = () => {
  const { currentUser, isFarmer } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('products'); // 'products' or 'orders'

  // Product Filters
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('all');
  const [productStockFilter, setProductStockFilter] = useState('all');
  const [productSort, setProductSort] = useState('newest');

  // Order Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderSort, setOrderSort] = useState('newest');

  // Modals
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (!isFarmer) {
      navigate('/customer-dashboard');
      return;
    }
    fetchFarmerData();
  }, [currentUser, isFarmer]);

  const fetchFarmerData = async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, ordersRes] = await Promise.all([
        api.get(`/farmers/${currentUser.id}/products`),
        api.get('/orders', { params: { farmer_id: currentUser.id } }),
      ]);
      setProducts(prodRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard records. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from your listings?`)) return;

    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setActionSuccess(`Product "${name}" deleted successfully.`);
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Could not delete product.');
    }
  };

  const handleUpdateProduct = async (formData) => {
    setIsSubmitting(true);
    try {
      const response = await api.put(`/products/${editingProduct.id}`, formData);
      setProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? response.data.product : p))
      );
      setEditingProduct(null);
      setActionSuccess('Produce details updated successfully!');
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to update produce details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateProduct = async (formData) => {
    setIsSubmitting(true);
    try {
      const response = await api.post('/products', {
        farmer_id: currentUser.id,
        ...formData,
      });
      setProducts((prev) => [response.data.product, ...prev]);
      setShowAddModal(false);
      setActionSuccess('New produce listed successfully on the market!');
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to list product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOrderStatusUpdate = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
      );
      setActionSuccess(`Order #${orderId} status set to "${newStatus}"`);
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to update order status');
    }
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    if (productCategory !== 'all') {
      if (p.category.toLowerCase() !== productCategory.toLowerCase()) return false;
    }
    if (productSearch.trim()) {
      const q = productSearch.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.location && p.location.toLowerCase().includes(q)) ||
        String(p.id).includes(q);
      if (!match) return false;
    }
    if (productStockFilter !== 'all') {
      const numMatch = (p.quantity || '').match(/\d+/);
      const stockNum = numMatch ? parseInt(numMatch[0]) : 0;
      if (productStockFilter === 'in_stock' && stockNum <= 0) return false;
      if (productStockFilter === 'low_stock' && (stockNum > 30 || stockNum <= 0)) return false;
      if (productStockFilter === 'high_stock' && stockNum <= 30) return false;
    }
    return true;
  }).sort((a, b) => {
    if (productSort === 'price_asc') return a.price - b.price;
    if (productSort === 'price_desc') return b.price - a.price;
    if (productSort === 'name_asc') return a.name.localeCompare(b.name);
    return b.id - a.id; // newest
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
        (o.contact_phone && o.contact_phone.includes(q)) ||
        (o.customer_phone && o.customer_phone.includes(q)) ||
        (o.delivery_address && o.delivery_address.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  }).sort((a, b) => {
    if (orderSort === 'oldest') return a.id - b.id;
    if (orderSort === 'amount_desc') return (b.total_price || 0) - (a.total_price || 0);
    if (orderSort === 'amount_asc') return (a.total_price || 0) - (b.total_price || 0);
    return b.id - a.id; // newest
  });

  if (!currentUser) return null;

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Welcome Header */}
        <div className="dashboard-header">
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Farmer Management Console
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', marginTop: '4px', color: '#0f172a' }}>
              Welcome back, {currentUser.name} 🌾
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Directly manage your harvest listings, set prices, and fulfill incoming customer orders
            </p>
          </div>

          <button onClick={() => setShowAddModal(true)} className="btn btn-primary btn-lg">
            <Plus size={20} /> Add New Harvest
          </button>
        </div>

        {/* Feedback alerts */}
        {actionSuccess && <div className="alert alert-success">{actionSuccess}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <Package size={26} />
            </div>
            <div>
              <div className="stat-value">{products.length}</div>
              <div className="stat-label">Active Harvest Listings</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#fefce8', color: '#ca8a04', borderColor: '#fef08a' }}>
              <Clock size={26} />
            </div>
            <div>
              <div className="stat-value">
                {orders.filter((o) => o.status === 'Pending').length}
              </div>
              <div className="stat-label">Pending Orders</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#e0e7ff', color: '#4338ca', borderColor: '#c7d2fe' }}>
              <CheckCircle2 size={26} />
            </div>
            <div>
              <div className="stat-value">
                {orders.filter((o) => o.status === 'Accepted' || o.status === 'Completed').length}
              </div>
              <div className="stat-label">Fulfilled Orders</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
          <button
            type="button"
            className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={18} /> My Listed Products ({products.length})
          </button>
          <button
            type="button"
            className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('orders')}
          >
            <Clock size={18} /> Customer Orders ({orders.length})
          </button>
        </div>

        {/* TAB 1: Listed Products */}
        {activeTab === 'products' && (
          <div>
            <div className="section-header">
              <div>
                <h2 className="section-title">My Harvest Inventory</h2>
                <p className="section-subtitle">Items currently visible to customers in your local area</p>
              </div>
            </div>

            {/* Filter Controls for Products */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '18px', alignItems: 'center' }}>
              <div style={{ flex: '1', minWidth: '220px', position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '11px', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search your listed produce..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '38px', margin: 0 }}
                />
              </div>

              <div style={{ minWidth: '150px' }}>
                <select
                  value={productCategory}
                  onChange={(e) => setProductCategory(e.target.value)}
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

              <div style={{ minWidth: '140px' }}>
                <select
                  value={productStockFilter}
                  onChange={(e) => setProductStockFilter(e.target.value)}
                  className="form-input"
                  style={{ margin: 0 }}
                >
                  <option value="all">All Stocks</option>
                  <option value="in_stock">In Stock</option>
                  <option value="low_stock">Low Stock (≤ 30)</option>
                  <option value="high_stock">High Stock (&gt; 30)</option>
                </select>
              </div>

              <div style={{ minWidth: '160px' }}>
                <select
                  value={productSort}
                  onChange={(e) => setProductSort(e.target.value)}
                  className="form-input"
                  style={{ margin: 0 }}
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name_asc">Name: A to Z</option>
                </select>
              </div>

              {(productSearch || productCategory !== 'all' || productStockFilter !== 'all' || productSort !== 'newest') && (
                <button
                  type="button"
                  onClick={() => {
                    setProductSearch('');
                    setProductCategory('all');
                    setProductStockFilter('all');
                    setProductSort('newest');
                  }}
                  className="btn btn-secondary btn-sm"
                  title="Reset all filters"
                >
                  <RotateCcw size={14} /> Clear
                </button>
              )}
            </div>

            <div style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '14px' }}>
              Showing <strong>{filteredProducts.length}</strong> of {products.length} produce items
            </div>

            {loading ? (
              <p style={{ color: '#64748b' }}>Loading inventory...</p>
            ) : filteredProducts.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price per Unit</th>
                      <th>Quantity</th>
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
                            style={{ width: '52px', height: '52px', borderRadius: '10px', objectFit: 'cover' }}
                          />
                          <div>
                            <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{p.name}</strong>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b' }}>
                              ID: #{p.id}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="category-tag" style={{ position: 'static' }}>{p.category}</span>
                        </td>
                        <td style={{ fontWeight: '800', color: '#15803d', fontSize: '1.1rem' }}>₹{p.price}</td>
                        <td style={{ fontWeight: '600' }}>{p.quantity}</td>
                        <td>{p.location}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button
                              onClick={() => setEditingProduct(p)}
                              className="btn btn-secondary btn-sm"
                              title="Edit Produce"
                            >
                              <Edit2 size={14} /> Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="btn btn-danger btn-sm"
                              title="Delete Produce"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : products.length > 0 ? (
              <div style={{ background: '#ffffff', padding: '40px 20px', borderRadius: '16px', textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
                No produce matches your filter criteria. Try adjusting or clearing the filters above.
              </div>
            ) : (
              <div style={{ background: '#ffffff', padding: '50px 20px', borderRadius: '16px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🌾</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '6px' }}>No produce listed yet</h3>
                <p style={{ color: '#64748b', marginBottom: '16px' }}>List your first harvested crop to connect directly with buyers.</p>
                <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
                  <Plus size={16} /> Add Your First Produce
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Customer Orders */}
        {activeTab === 'orders' && (
          <div>
            <div className="section-header">
              <div>
                <h2 className="section-title">Customer Orders</h2>
                <p className="section-subtitle">Direct orders placed by buyers for your produce</p>
              </div>
            </div>

            {/* Filter Controls for Orders */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '18px', alignItems: 'center' }}>
              <div style={{ flex: '1', minWidth: '220px', position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '11px', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search by buyer, produce, phone, order #, or address..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '38px', margin: 0 }}
                />
              </div>

              <div style={{ minWidth: '160px' }}>
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="form-input"
                  style={{ margin: 0 }}
                >
                  <option value="all">All Orders ({orders.length})</option>
                  <option value="Pending">Pending ({orders.filter((o) => o.status === 'Pending').length})</option>
                  <option value="Accepted">Accepted ({orders.filter((o) => o.status === 'Accepted').length})</option>
                  <option value="Completed">Completed ({orders.filter((o) => o.status === 'Completed').length})</option>
                  <option value="Cancelled">Cancelled ({orders.filter((o) => o.status === 'Cancelled').length})</option>
                </select>
              </div>

              <div style={{ minWidth: '150px' }}>
                <select
                  value={orderSort}
                  onChange={(e) => setOrderSort(e.target.value)}
                  className="form-input"
                  style={{ margin: 0 }}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="amount_desc">Amount: High to Low</option>
                  <option value="amount_asc">Amount: Low to High</option>
                </select>
              </div>

              {(orderSearch || orderStatusFilter !== 'all' || orderSort !== 'newest') && (
                <button
                  type="button"
                  onClick={() => {
                    setOrderSearch('');
                    setOrderStatusFilter('all');
                    setOrderSort('newest');
                  }}
                  className="btn btn-secondary btn-sm"
                  title="Reset all filters"
                >
                  <RotateCcw size={14} /> Clear
                </button>
              )}
            </div>

            <div style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '14px' }}>
              Showing <strong>{filteredOrders.length}</strong> of {orders.length} orders
            </div>

            {filteredOrders.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Produce Item</th>
                      <th>Buyer Details</th>
                      <th>Delivery Info</th>
                      <th>Qty & Amount</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((ord) => {
                      const rawPhone = (ord.contact_phone || ord.customer_phone || '').replace(/[^0-9]/g, '');
                      const phoneToShow = ord.contact_phone || ord.customer_phone || 'N/A';
                      const waLink = rawPhone
                        ? `https://wa.me/${rawPhone.startsWith('91') ? rawPhone : '91' + rawPhone}?text=Hello%20${encodeURIComponent(ord.customer_name || 'Customer')},%20regarding%20your%20order%20%23${ord.id}%20for%20${encodeURIComponent(ord.product_name)}%20on%20Kisan%20Bazaar.`
                        : null;

                      return (
                        <tr key={ord.id}>
                          <td><strong>#{ord.id}</strong></td>
                          <td>
                            <strong>{ord.product_name}</strong>
                          </td>
                          <td>
                            <div>
                              <strong style={{ display: 'block' }}>{ord.customer_name}</strong>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                                <a href={`tel:${phoneToShow}`} style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <Phone size={13} /> {phoneToShow}
                                </a>
                                {waLink && (
                                  <a href={waLink} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', color: '#25d366', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                                    <MessageCircle size={13} /> WhatsApp
                                  </a>
                                )}
                              </div>
                            </div>
                          </td>
                          <td style={{ maxWidth: '220px', fontSize: '0.85rem' }}>
                            <div style={{ color: '#334155' }}>{ord.delivery_address || 'Local pickup / standard'}</div>
                            <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '2px' }}>
                              Payment: {ord.payment_method || 'Cash on Delivery'}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: '700' }}>{ord.quantity} units</div>
                            <div style={{ color: '#15803d', fontWeight: '800', fontSize: '1rem' }}>
                              ₹{ord.total_price || (Number(ord.product_price || 0) * Number(ord.quantity || 1))}
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge ${ord.status}`}>{ord.status}</span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              {ord.status === 'Pending' && (
                                <button
                                  type="button"
                                  onClick={() => handleOrderStatusUpdate(ord.id, 'Accepted')}
                                  className="btn btn-primary btn-sm"
                                  title="Accept Order"
                                >
                                  Accept
                                </button>
                              )}
                              {ord.status === 'Accepted' && (
                                <button
                                  type="button"
                                  onClick={() => handleOrderStatusUpdate(ord.id, 'Completed')}
                                  className="btn btn-primary btn-sm"
                                  title="Mark Delivered / Completed"
                                >
                                  Mark Completed
                                </button>
                              )}
                              {ord.status !== 'Cancelled' && ord.status !== 'Completed' && (
                                <button
                                  type="button"
                                  onClick={() => handleOrderStatusUpdate(ord.id, 'Cancelled')}
                                  className="btn btn-secondary btn-sm"
                                  style={{ color: '#ef4444', borderColor: '#fecaca' }}
                                  title="Cancel Order"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : orders.length > 0 ? (
              <div style={{ background: '#ffffff', padding: '40px', borderRadius: '16px', textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
                No customer orders match the selected filter. Try adjusting your status or search keywords.
              </div>
            ) : (
              <div style={{ background: '#ffffff', padding: '40px', borderRadius: '16px', textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
                No customer orders received yet. When buyers place orders for your harvest, they will appear here.
              </div>
            )}
          </div>
        )}

        {/* Add Product Modal */}
        {showAddModal && (
          <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800' }}>List New Farm Harvest</h3>
                <button className="close-btn" onClick={() => setShowAddModal(false)}>×</button>
              </div>
              <ProductForm onSubmit={handleCreateProduct} isSubmitting={isSubmitting} />
            </div>
          </div>
        )}

        {/* Edit Product Modal */}
        {editingProduct && (
          <div className="modal-overlay" onClick={() => setEditingProduct(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800' }}>Edit Produce Details</h3>
                <button className="close-btn" onClick={() => setEditingProduct(null)}>×</button>
              </div>
              <ProductForm
                initialData={editingProduct}
                onSubmit={handleUpdateProduct}
                isSubmitting={isSubmitting}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerDashboard;
