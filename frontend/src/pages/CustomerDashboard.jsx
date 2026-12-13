import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Clock, Phone, MapPin, CheckCircle2, MessageCircle, ArrowRight, ShieldCheck } from 'lucide-react';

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
              Customer Order Portal
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', marginTop: '4px', color: '#0f172a' }}>
              Hello, {currentUser.name} 👋
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Track your farm-direct produce orders, delivery statuses, and connected growers
            </p>
          </div>

          <Link to="/products" className="btn btn-primary btn-lg">
            <ShoppingBag size={18} /> Browse Farm Market
          </Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#e0e7ff', color: '#4338ca', borderColor: '#c7d2fe' }}>
              <ShoppingBag size={24} />
            </div>
            <div>
              <div className="stat-value">{orders.length}</div>
              <div className="stat-label">Total Orders Placed</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#fefce8', color: '#ca8a04', borderColor: '#fef08a' }}>
              <Clock size={24} />
            </div>
            <div>
              <div className="stat-value">
                {orders.filter((o) => o.status === 'Pending').length}
              </div>
              <div className="stat-label">Pending Confirmation</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: '#dcfce7', color: '#15803d', borderColor: '#bbf7d0' }}>
              <CheckCircle2 size={24} />
            </div>
            <div>
              <div className="stat-value">
                {orders.filter((o) => o.status === 'Accepted' || o.status === 'Completed').length}
              </div>
              <div className="stat-label">Accepted / Completed Orders</div>
            </div>
          </div>
        </div>

        {/* My Requests / Orders Table */}
        <div style={{ marginBottom: '50px' }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">My Orders</h2>
              <p className="section-subtitle">Real-time status of orders placed directly with local farmers</p>
            </div>
          </div>

          {loading ? (
            <p style={{ color: '#64748b' }}>Loading your orders...</p>
          ) : orders.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {orders.map((ord) => {
                const rawPhone = ord.farmer_phone ? ord.farmer_phone.replace(/[^0-9]/g, '') : '';
                const waLink = rawPhone
                  ? `https://wa.me/${rawPhone.startsWith('91') ? rawPhone : '91' + rawPhone}?text=Hello%20${encodeURIComponent(ord.farmer_name || 'Farmer')},%20regarding%20my%20order%20#${ord.id}%20for%20${encodeURIComponent(ord.product_name)}%20on%20Kisan%20Bazaar.`
                  : null;

                // Stepper index
                const stepIdx = ord.status === 'Completed' ? 3 : ord.status === 'Accepted' ? 2 : 1;
                const orderAmount = ord.total_price > 0 ? ord.total_price.toFixed(2) : (ord.product_price * (parseFloat(ord.quantity) || 1)).toFixed(2);

                return (
                  <div key={ord.id} style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <img
                          src={ord.product_image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'}
                          alt={ord.product_name}
                          style={{ width: '56px', height: '56px', borderRadius: '12px', objectFit: 'cover' }}
                        />
                        <div>
                          <h4 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>{ord.product_name}</h4>
                          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Order #{ord.id}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#15803d' }}>
                          ₹{orderAmount}
                        </span>
                        <span className={`status-badge ${ord.status}`} style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                          {ord.status}
                        </span>
                      </div>
                    </div>

                    {/* Progress Stepper */}
                    {ord.status !== 'Cancelled' && (
                      <div style={{ margin: '20px 0 16px' }}>
                        <div className="order-stepper">
                          <div className={`stepper-step ${stepIdx >= 1 ? 'active' : ''}`}>
                            <div className="step-bubble">1</div>
                            <span className="step-label">Order Placed</span>
                          </div>
                          <div className={`stepper-step ${stepIdx >= 2 ? 'active' : ''}`}>
                            <div className="step-bubble">2</div>
                            <span className="step-label">Accepted</span>
                          </div>
                          <div className={`stepper-step ${stepIdx >= 3 ? 'active' : ''}`}>
                            <div className="step-bubble">3</div>
                            <span className="step-label">Delivered</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '12px' }}>
                      <div style={{ fontSize: '0.9rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div>
                          <span>Quantity: <strong>{ord.quantity}</strong></span>
                          <span style={{ margin: '0 8px' }}>•</span>
                          <span>Farmer: <strong>{ord.farmer_name}</strong></span>
                          <span style={{ margin: '0 8px' }}>•</span>
                          <span>Mode: <strong>{ord.payment_method || 'Pay on Delivery'}</strong></span>
                        </div>
                        {ord.delivery_address && (
                          <div style={{ fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={13} color="#15803d" />
                            <span>Deliver to: <strong>{ord.delivery_address}</strong></span>
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        {waLink && (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-whatsapp btn-sm"
                          >
                            <MessageCircle size={15} /> WhatsApp Farmer
                          </a>
                        )}
                        <a
                          href={`tel:${ord.farmer_phone}`}
                          className="btn btn-secondary btn-sm"
                        >
                          <Phone size={14} /> Call {ord.farmer_phone}
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ background: '#ffffff', padding: '50px 20px', borderRadius: '16px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🛒</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '6px' }}>No orders placed yet</h3>
              <p style={{ color: '#64748b', marginBottom: '18px' }}>Browse freshly listed produce, add items to cart, and place an order!</p>
              <Link to="/products" className="btn btn-primary">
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
              <p className="section-subtitle">Directory of farmers you have interacted with or ordered from</p>
            </div>
          </div>

          {contactedFarmers.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
              {contactedFarmers.map((f, i) => {
                const rawPhone = f.phone ? f.phone.replace(/[^0-9]/g, '') : '';
                const waLink = rawPhone ? `https://wa.me/${rawPhone.startsWith('91') ? rawPhone : '91' + rawPhone}` : null;

                return (
                  <div key={i} style={{ background: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <h4 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a' }}>{f.name}</h4>
                      <span style={{ fontSize: '0.75rem', color: '#15803d', background: '#dcfce7', padding: '3px 8px', borderRadius: '12px', fontWeight: '700' }}>
                        Farmer
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem', color: '#475569', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={15} color="#15803d" />
                        <span>{f.location || 'Local Farm'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Phone size={15} color="#15803d" />
                        <span>{f.phone}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      {waLink && (
                        <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm" style={{ flex: 1 }}>
                          <MessageCircle size={14} /> WhatsApp
                        </a>
                      )}
                      <a href={`tel:${f.phone}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                        <Phone size={14} /> Call
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ background: '#ffffff', padding: '30px', borderRadius: '16px', textAlign: 'center', border: '1px solid #e2e8f0', color: '#64748b' }}>
              No direct farmer connections yet. Browse produce and place an inquiry!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
