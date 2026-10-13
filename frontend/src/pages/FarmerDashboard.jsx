import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import ProductForm from '../components/ProductForm';
import { Plus, Edit2, Trash2, Package, ShoppingBag, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const FarmerDashboard = () => {
  const { currentUser, isFarmer } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Editing state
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
      // 1. Fetch farmer's own products
      const prodRes = await api.get(`/farmers/${currentUser.id}/products`);
      setProducts(prodRes.data);

      // 2. Fetch incoming orders for this farmer
      const ordersRes = await api.get('/orders', {
        params: { farmer_id: currentUser.id },
      });
      setOrders(ordersRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard records. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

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
      setActionSuccess('Product details updated successfully!');
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to update product details.');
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
      setActionSuccess('New produce listed successfully!');
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to create product listing.');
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
      setActionSuccess(`Order #${orderId} marked as ${newStatus}`);
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to update order status');
    }
  };

  if (!currentUser) return null;

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Welcome Header */}
        <div className="dashboard-header">
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Farmer Management Console
            </span>
            <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginTop: '4px' }}>
              Welcome, {currentUser.name} 🌾
            </h1>
            <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>
              Manage your agricultural produce listings and customer order requests
            </p>
          </div>

          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            <Plus size={18} /> Add New Produce
          </button>
        </div>

        {/* Feedback alerts */}
        {actionSuccess && <div className="alert alert-success">{actionSuccess}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Stat Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <Package size={24} />
            </div>
            <div>
              <div className="stat-value">{products.length}</div>
              <div className="stat-label">Active Listings</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
              <Clock size={24} />
            </div>
            <div>
              <div className="stat-value">
                {orders.filter((o) => o.status === 'Pending').length}
              </div>
              <div className="stat-label">Pending Requests</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#e0e7ff', color: '#4338ca' }}>
              <CheckCircle size={24} />
            </div>
            <div>
              <div className="stat-value">
                {orders.filter((o) => o.status === 'Completed').length}
              </div>
              <div className="stat-label">Fulfilled Orders</div>
            </div>
          </div>
        </div>

        {/* Section 1: My Listed Products */}
        <div style={{ marginBottom: '50px' }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">My Listed Products</h2>
              <p className="section-subtitle">Products currently visible to local buyers</p>
            </div>
          </div>

          {loading ? (
            <p style={{ color: '#6b7280' }}>Loading products...</p>
          ) : products.length > 0 ? (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Location</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={p.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'}
                          alt={p.name}
                          style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }}
                        />
                        <div>
                          <strong>{p.name}</strong>
                          <span style={{ display: 'block', fontSize: '0.8rem', color: '#6b7280' }}>
                            ID: #{p.id}
                          </span>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td style={{ fontWeight: '700', color: '#166534' }}>₹{p.price}</td>
                      <td>{p.quantity}</td>
                      <td>{p.location}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="btn btn-secondary btn-sm"
                            title="Edit"
                          >
                            <Edit2 size={14} /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="btn btn-danger btn-sm"
                            title="Delete"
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
          ) : (
            <div style={{ background: '#ffffff', padding: '40px', borderRadius: '12px', textAlign: 'center', border: '1px solid #e5e7eb' }}>
              <p style={{ color: '#6b7280', marginBottom: '16px' }}>You haven't listed any farm produce yet.</p>
              <button onClick={() => setShowAddModal(true)} className="btn btn-primary btn-sm">
                <Plus size={16} /> Add Your First Product
              </button>
            </div>
          )}
        </div>

        {/* Section 2: Incoming Customer Orders/Requests */}
        <div>
          <div className="section-header">
            <div>
              <h2 className="section-title">Incoming Customer Requests</h2>
              <p className="section-subtitle">Direct purchase inquiries from nearby buyers</p>
            </div>
          </div>

          {orders.length > 0 ? (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Produce</th>
                    <th>Buyer Name & Contact</th>
                    <th>Requested Qty</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td><strong>#{ord.id}</strong></td>
                      <td>{ord.product_name}</td>
                      <td>
                        <div>
                          <strong>{ord.customer_name}</strong>
                          <span style={{ display: 'block', fontSize: '0.85rem', color: '#4b5563' }}>
                            📞 {ord.customer_phone}
                          </span>
                        </div>
                      </td>
                      <td>{ord.quantity}</td>
                      <td>
                        <span className={`status-badge ${ord.status}`}>{ord.status}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <select
                          className="form-select"
                          style={{ width: 'auto', display: 'inline-block', padding: '6px 10px', fontSize: '0.85rem' }}
                          value={ord.status}
                          onChange={(e) => handleOrderStatusUpdate(ord.id, e.target.value)}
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
          ) : (
            <div style={{ background: '#ffffff', padding: '30px', borderRadius: '12px', textAlign: 'center', border: '1px solid #e5e7eb', color: '#6b7280' }}>
              No purchase inquiries received yet.
            </div>
          )}
        </div>

        {/* Add Product Modal */}
        {showAddModal && (
          <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="modal-content" style={{ maxWidth: '650px' }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>Add New Farm Harvest</h3>
                <button className="close-btn" onClick={() => setShowAddModal(false)}>×</button>
              </div>
              <ProductForm onSubmit={handleCreateProduct} isSubmitting={isSubmitting} />
            </div>
          </div>
        )}

        {/* Edit Product Modal */}
        {editingProduct && (
          <div className="modal-overlay" onClick={() => setEditingProduct(null)}>
            <div className="modal-content" style={{ maxWidth: '650px' }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800' }}>Edit Produce Details</h3>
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
