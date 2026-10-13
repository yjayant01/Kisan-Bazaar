import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Clock, Phone, MapPin, CheckCircle, ArrowRight } from 'lucide-react';

const CustomerDashboard = () => {
  const { currentUser, isCustomer } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    fetchCustomerOrders();
  }, [currentUser]);

  const fetchCustomerOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders', {
        params: { customer_id: currentUser.id },
      });
      setOrders(res.data);
    } catch (err) {
      console.error(err);
      setError('Could not load your orders. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return null;

  // Extract unique contacted farmers from orders
  const contactedFarmers = [];
  const farmerIds = new Set();
  orders.forEach((o) => {
    if (o.farmer_name && !farmerIds.has(o.farmer_name)) {
      farmerIds.add(o.farmer_name);
      contactedFarmers.push({
        name: o.farmer_name,
        phone: o.farmer_phone,
        email: o.farmer_email,
        location: o.location,
      });
    }
  });

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#4338ca', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Customer Portal
            </span>
            <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginTop: '4px' }}>
              Hello, {currentUser.name} 👋
            </h1>
            <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>
              Track your farm-direct purchase requests and connected local farmers
            </p>
          </div>

          <Link to="/products" className="btn btn-primary">
            <ShoppingBag size={18} /> Browse Farm Market
          </Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#e0e7ff', color: '#4338ca' }}>
              <ShoppingBag size={24} />
            </div>
            <div>
              <div className="stat-value">{orders.length}</div>
              <div className="stat-label">Total Requests</div>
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
              <div className="stat-label">Pending Approval</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#dcfce7', color: '#15803d' }}>
              <CheckCircle size={24} />
            </div>
            <div>
              <div className="stat-value">
                {orders.filter((o) => o.status === 'Accepted' || o.status === 'Completed').length}
              </div>
              <div className="stat-label">Accepted / Completed</div>
            </div>
          </div>
        </div>

        {/* My Requests / Orders Table */}
        <div style={{ marginBottom: '50px' }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">My Purchase Requests</h2>
              <p className="section-subtitle">Status of orders submitted directly to farmers</p>
            </div>
          </div>

          {loading ? (
            <p style={{ color: '#6b7280' }}>Loading your order history...</p>
          ) : orders.length > 0 ? (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Produce</th>
                    <th>Farmer Name</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Farmer Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td><strong>#{ord.id}</strong></td>
                      <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={ord.product_image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'}
                          alt={ord.product_name}
                          style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }}
                        />
                        <span>{ord.product_name}</span>
                      </td>
                      <td>{ord.farmer_name}</td>
                      <td><strong>{ord.quantity}</strong></td>
                      <td>₹{ord.product_price}</td>
                      <td>
                        <span className={`status-badge ${ord.status}`}>{ord.status}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <a
                          href={`tel:${ord.farmer_phone}`}
                          className="btn btn-secondary btn-sm"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Phone size={12} /> {ord.farmer_phone}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ background: '#ffffff', padding: '40px', borderRadius: '12px', textAlign: 'center', border: '1px solid #e5e7eb' }}>
              <p style={{ color: '#6b7280', marginBottom: '16px' }}>You haven't requested any farm produce yet.</p>
              <Link to="/products" className="btn btn-primary btn-sm">
                Explore Available Harvest
              </Link>
            </div>
          )}
        </div>

        {/* Connected / Contacted Farmers */}
        <div>
          <div className="section-header">
            <div>
              <h2 className="section-title">My Connected Local Farmers</h2>
              <p className="section-subtitle">Farmers you have interacted with or ordered from</p>
            </div>
          </div>

          {contactedFarmers.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {contactedFarmers.map((f, i) => (
                <div key={i} style={{ background: '#ffffff', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: 'var(--shadow-sm)' }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '6px' }}>{f.name}</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem', color: '#4b5563' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={14} color="#2e7d32" />
                      <span>{f.location || 'Local Farm'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Phone size={14} color="#2e7d32" />
                      <a href={`tel:${f.phone}`} style={{ color: '#1b5e20', fontWeight: '600' }}>
                        {f.phone}
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ background: '#ffffff', padding: '30px', borderRadius: '12px', textAlign: 'center', border: '1px solid #e5e7eb', color: '#6b7280' }}>
              No farmer connections yet. Browse produce and contact local sellers!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
