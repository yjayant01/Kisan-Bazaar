import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { MapPin, Phone, Mail, User, Package, ArrowLeft, CheckCircle2, MessageCircle, ShieldCheck, Truck, Clock, ShoppingCart, Zap, Check } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, isFarmer } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Interactive quantity state (numeric count + unit)
  const [numericQty, setNumericQty] = useState(2);
  const [unitType, setUnitType] = useState('kg');
  const [addedNotice, setAddedNotice] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
        // Deduce default unit if mentioned
        if (response.data.quantity?.toLowerCase().includes('dozen')) {
          setUnitType('dozen');
        } else if (response.data.quantity?.toLowerCase().includes('bunch')) {
          setUnitType('bunch');
        } else if (response.data.quantity?.toLowerCase().includes('unit')) {
          setUnitType('units');
        } else {
          setUnitType('kg');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load produce details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, numericQty, unitType);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
  };

  const handleBuyNow = () => {
    addToCart(product, numericQty, unitType);
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center', color: '#64748b' }}>
        <p style={{ fontSize: '1.2rem' }}>Connecting with farm and loading produce...</p>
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

  // Clean phone number for WhatsApp
  const rawPhone = product.farmer_phone ? product.farmer_phone.replace(/[^0-9]/g, '') : '';
  const waUrl = rawPhone
    ? `https://wa.me/${rawPhone.startsWith('91') ? rawPhone : '91' + rawPhone}?text=Hello%20${encodeURIComponent(product.farmer_name || 'Farmer')},%20I%20am%20interested%20in%20your%20${encodeURIComponent(product.name)}%20(${numericQty}%20${unitType})%20on%20Kisan%20Bazaar.`
    : null;

  const estimatedTotal = (product.price * numericQty).toFixed(2);

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Back navigation */}
        <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#475569', fontWeight: '600', marginBottom: '24px' }}>
          <ArrowLeft size={18} /> Back to Harvest Market
        </Link>

        <div className="detail-grid">
          {/* Left: Product Image */}
          <div>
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
              <span className="direct-farm-tag" style={{ top: '16px', right: '16px', fontSize: '0.8rem', padding: '6px 12px' }}>
                100% Farm Direct
              </span>
            </div>

            {/* Quality & Trust Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginTop: '16px' }}>
              <div style={{ background: '#ffffff', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={20} color="#15803d" />
                <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Naturally Grown</span>
              </div>
              <div style={{ background: '#ffffff', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Truck size={20} color="#15803d" />
                <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Farm Gate Delivery</span>
              </div>
            </div>
          </div>

          {/* Right: Product Details & Cart / Order Section */}
          <div className="detail-content">
            <div>
              <span className="category-tag" style={{ position: 'static', display: 'inline-block', marginBottom: '10px' }}>
                {product.category}
              </span>

              <h1 style={{ fontSize: '2.4rem', fontWeight: '800', lineHeight: '1.2', marginBottom: '10px', color: '#0f172a' }}>
                {product.name}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', color: '#64748b', fontSize: '0.95rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <MapPin size={16} color="#15803d" /> {product.location}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Package size={16} color="#15803d" /> Available Stock: <strong>{product.quantity}</strong>
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div style={{ background: '#f0fdf4', padding: '18px 24px', borderRadius: '14px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'baseline', gap: '14px' }}>
              <span style={{ fontSize: '2.4rem', fontWeight: '800', color: '#14532d' }}>
                ₹{product.price}
              </span>
              <span style={{ color: '#166534', fontWeight: '700', fontSize: '1.05rem' }}>
                per {unitType} (Direct Farm Price)
              </span>
            </div>

            {/* Description */}
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '8px' }}>Produce Description</h3>
              <p style={{ color: '#475569', lineHeight: '1.8', whiteSpace: 'pre-line' }}>
                {product.description || 'Freshly cultivated natural produce grown locally and plucked straight from farm soil. No artificial ripening chemicals or long storage delays.'}
              </p>
            </div>

            {/* Direct Add to Cart & Order Placement Box */}
            <div style={{ background: '#ffffff', padding: '26px', borderRadius: '18px', border: '2px solid #15803d', boxShadow: 'var(--shadow-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
                  Order Produce
                </h3>
                <span style={{ fontSize: '0.8rem', background: '#fefce8', color: '#a16207', padding: '4px 12px', borderRadius: '12px', fontWeight: '700' }}>
                  Pay on Delivery
                </span>
              </div>

              {addedNotice && (
                <div className="alert alert-success" style={{ marginBottom: '16px', padding: '12px 16px' }}>
                  <CheckCircle2 size={20} />
                  <div style={{ flex: 1 }}>
                    <strong>Added {numericQty} {unitType} to Cart!</strong>
                  </div>
                  <Link to="/cart" className="btn btn-primary btn-sm" style={{ padding: '4px 12px' }}>
                    View Cart
                  </Link>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Quantity & Live Subtotal */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <label className="form-label" style={{ marginBottom: '6px' }}>Select Quantity</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="quantity-stepper">
                        <button
                          type="button"
                          className="quantity-btn"
                          onClick={() => setNumericQty(Math.max(1, numericQty - 1))}
                        >
                          -
                        </button>
                        <input
                          type="number"
                          className="quantity-input"
                          value={numericQty}
                          min="1"
                          onChange={(e) => setNumericQty(Math.max(1, parseInt(e.target.value) || 1))}
                        />
                        <button
                          type="button"
                          className="quantity-btn"
                          onClick={() => setNumericQty(numericQty + 1)}
                        >
                          +
                        </button>
                      </div>
                      <span style={{ fontWeight: '700', color: '#475569' }}>
                        {unitType}
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block' }}>Subtotal:</span>
                    <strong style={{ fontSize: '1.8rem', color: '#15803d' }}>₹{estimatedTotal}</strong>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="btn btn-secondary btn-lg"
                    style={{ borderColor: '#15803d', color: '#15803d' }}
                  >
                    <ShoppingCart size={20} />
                    Add to Cart
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="btn btn-primary btn-lg"
                  >
                    <Zap size={20} />
                    Buy Now
                  </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748b', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                  <span>✓ Free local farm delivery</span>
                  <span>✓ Cash or UPI on delivery</span>
                </div>
              </div>
            </div>

            {/* Farmer Contact Box */}
            <div className="farmer-contact-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div>
                  <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#15803d', fontWeight: '700' }}>
                    Cultivated & Listed By
                  </span>
                  <h4 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>
                    {product.farmer_name}
                  </h4>
                </div>
                <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={14} /> Verified Local Farmer
                </span>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                    style={{ flex: 1 }}
                  >
                    <MessageCircle size={18} /> Chat on WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setShowContactModal(true)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  <Phone size={16} /> Call Farmer
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Farmer Modal */}
        {showContactModal && (
          <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 style={{ fontSize: '1.3rem', fontWeight: '800' }}>Farmer Contact Information</h3>
                <button className="close-btn" onClick={() => setShowContactModal(false)}>×</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <p style={{ color: '#475569', fontSize: '0.95rem' }}>
                  Contact <strong>{product.farmer_name}</strong> directly for questions regarding self-pickup, bulk orders, or farm visits.
                </p>

                <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Phone size={20} color="#15803d" />
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>Phone Number</span>
                      <a href={`tel:${product.farmer_phone}`} style={{ fontWeight: '800', color: '#14532d', fontSize: '1.2rem' }}>
                        {product.farmer_phone || 'Not provided'}
                      </a>
                    </div>
                  </div>

                  {product.farmer_email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Mail size={20} color="#15803d" />
                      <div>
                        <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>Email</span>
                        <a href={`mailto:${product.farmer_email}`} style={{ fontWeight: '600', color: '#0f172a' }}>
                          {product.farmer_email}
                        </a>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <MapPin size={20} color="#15803d" />
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>Farm Location</span>
                      <span style={{ fontWeight: '600' }}>{product.location}</span>
                    </div>
                  </div>
                </div>

                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp"
                    style={{ width: '100%' }}
                  >
                    <MessageCircle size={18} /> Open WhatsApp Chat
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  className="btn btn-secondary"
                  style={{ width: '100%' }}
                >
                  Close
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
