import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { MapPin, Phone, Mail, User, Package, Calendar, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, isCustomer } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Order Request state
  const [orderQuantity, setOrderQuantity] = useState('5 kg');
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      alert('Please login as a customer to place an order/request.');
      navigate('/login');
      return;
    }

    if (currentUser.role === 'farmer') {
      alert('You are currently logged in as a Farmer. Please log in with a Customer account to place orders.');
      return;
    }

    setOrderSubmitting(true);
    setError('');

    try {
      await api.post('/orders', {
        product_id: product.id,
        customer_id: currentUser.id,
        quantity: orderQuantity,
      });
      setOrderSuccess(true);
    } catch (err) {
      console.error(err);
      setError('Could not place order request. Please try again.');
    } finally {
      setOrderSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center', color: '#6b7280' }}>
        <p>Loading produce details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div className="alert alert-error" style={{ maxWidth: '500px', margin: '0 auto 20px' }}>
          {error || 'Product not found'}
        </div>
        <Link to="/products" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Back navigation */}
        <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#4b5563', fontWeight: '600', marginBottom: '24px' }}>
          <ArrowLeft size={18} /> Back to Products
        </Link>

        <div className="detail-grid">
          {/* Left: Product Image */}
          <div className="detail-image-box">
            <img
              src={product.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'}
              alt={product.name}
              className="detail-image"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80';
              }}
            />
          </div>

          {/* Right: Product Details & Purchase Form */}
          <div className="detail-content">
            <div>
              <span className="category-tag" style={{ position: 'static', display: 'inline-block', marginBottom: '10px' }}>
                {product.category}
              </span>
              <h1 style={{ fontSize: '2.2rem', fontWeight: '800', lineHeight: '1.2', marginBottom: '8px' }}>
                {product.name}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#6b7280', fontSize: '0.95rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={16} /> {product.location}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Package size={16} /> In Stock: <strong>{product.quantity}</strong>
                </span>
              </div>
            </div>

            <div style={{ background: '#f1f8e9', padding: '16px 20px', borderRadius: '12px', display: 'flex', alignItems: 'baseline', gap: '12px' }}>
              <span style={{ fontSize: '2rem', fontWeight: '800', color: '#1b5e20' }}>
                ₹{product.price}
              </span>
              <span style={{ color: '#2e7d32', fontWeight: '600' }}>
                per unit / kg (Direct Farm Price)
              </span>
            </div>

            {/* Description */}
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '8px' }}>About This Produce</h3>
              <p style={{ color: '#4b5563', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
                {product.description || 'Fresh and naturally cultivated local farm harvest. Direct from farm gate to your home.'}
              </p>
            </div>

            {/* Farmer Information Box */}
            <div className="farmer-contact-box">
              <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '12px', color: '#1b5e20' }}>
                Cultivated & Listed By
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.95rem', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <User size={16} color="#2e7d32" />
                  <strong>{product.farmer_name}</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#4b5563' }}>
                  <MapPin size={16} color="#2e7d32" />
                  <span>Farm Location: {product.location}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowContactModal(true)}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                <Phone size={16} /> Contact Farmer Directly
              </button>
            </div>

            {/* Order/Request Box */}
            <div style={{ background: '#ffffff', padding: '24px', borderRadius: '16px', border: '1.5px solid #2e7d32', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '12px' }}>
                Direct Farm Request / Order
              </h3>

              {orderSuccess ? (
                <div className="alert alert-success" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700' }}>
                    <CheckCircle2 size={20} /> Request Placed Successfully!
                  </div>
                  <p style={{ fontSize: '0.9rem', marginTop: '6px' }}>
                    Farmer {product.farmer_name} has received your order request and will contact you directly via phone to arrange delivery/pickup.
                  </p>
                  <Link to="/customer-dashboard" className="btn btn-primary btn-sm" style={{ marginTop: '10px' }}>
                    View in Customer Dashboard
                  </Link>
                </div>
              ) : (
                <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div className="form-group">
                    <label className="form-label">How much quantity do you need?</label>
                    <input
                      type="text"
                      className="form-input"
                      value={orderQuantity}
                      onChange={(e) => setOrderQuantity(e.target.value)}
                      placeholder="e.g. 5 kg, 2 crates, 10 kg"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={orderSubmitting}
                    style={{ width: '100%' }}
                  >
                    <Send size={16} />
                    {orderSubmitting ? 'Submitting Request...' : 'Send Purchase Request to Farmer'}
                  </button>
                  <span style={{ fontSize: '0.8rem', color: '#6b7280', textAlign: 'center' }}>
                    💡 Zero advance fee required. Pay directly upon inspection/delivery.
                  </span>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Contact Farmer Modal */}
        {showContactModal && (
          <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800' }}>Contact Farmer</h3>
                <button className="close-btn" onClick={() => setShowContactModal(false)}>×</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <p style={{ color: '#4b5563', fontSize: '0.95rem' }}>
                  You can call or message <strong>{product.farmer_name}</strong> directly for questions regarding bulk price, organic certificate, or self pickup.
                </p>

                <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Phone size={18} color="#2e7d32" />
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block' }}>Phone / WhatsApp</span>
                      <a href={`tel:${product.farmer_phone}`} style={{ fontWeight: '700', color: '#1b5e20', fontSize: '1.1rem' }}>
                        {product.farmer_phone || 'Contact not provided'}
                      </a>
                    </div>
                  </div>

                  {product.farmer_email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Mail size={18} color="#2e7d32" />
                      <div>
                        <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block' }}>Email Address</span>
                        <a href={`mailto:${product.farmer_email}`} style={{ fontWeight: '600', color: '#1f2937' }}>
                          {product.farmer_email}
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  className="btn btn-primary"
                  style={{ marginTop: '10px' }}
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
