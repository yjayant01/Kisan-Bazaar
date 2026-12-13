import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { 
  ShoppingBag, 
  Trash2, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  User, 
  ShieldCheck, 
  Truck, 
  AlertCircle 
} from 'lucide-react';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, clearCart, totalItems, totalQuantity, totalPrice } = useCart();
  const { currentUser, isFarmer } = useAuth();
  const navigate = useNavigate();

  // Delivery details form state
  const [deliveryName, setDeliveryName] = useState(currentUser?.name || '');
  const [deliveryPhone, setDeliveryPhone] = useState(currentUser?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    if (!currentUser) {
      alert('Please log in with your customer account to place an order.');
      navigate('/login');
      return;
    }

    if (isFarmer) {
      setError('You are currently signed in as a Farmer. Please log in with a Customer account to place orders.');
      return;
    }

    if (!deliveryAddress.trim()) {
      setError('Please provide your complete delivery address or locality.');
      return;
    }

    if (!deliveryPhone.trim()) {
      setError('Please provide a contact phone number for delivery.');
      return;
    }

    setSubmitting(true);

    try {
      // Map cart items into payload
      const orderItems = cart.map((item) => ({
        product_id: item.id,
        quantity: `${item.quantity} ${item.unit || 'kg'}`,
        total_price: Number((item.price * item.quantity).toFixed(2)),
      }));

      const payload = {
        customer_id: currentUser.id,
        delivery_address: deliveryAddress.trim(),
        contact_phone: deliveryPhone.trim(),
        payment_method: paymentMethod,
        items: orderItems,
      };

      const response = await api.post('/orders', payload);

      // Order placed successfully!
      setOrderSuccess({
        order_ids: response.data.order_ids || [response.data.order_id],
        count: cart.length,
        total: totalPrice,
        address: deliveryAddress.trim(),
        phone: deliveryPhone.trim(),
        paymentMethod: paymentMethod,
      });

      // Clear the shopping cart
      clearCart();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error || 'Failed to place order. Please check that the backend server is running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // 1. Order Success Screen
  if (orderSuccess) {
    return (
      <div style={{ padding: '60px 0 100px' }}>
        <div className="container" style={{ maxWidth: '680px' }}>
          <div style={{ background: '#ffffff', borderRadius: '20px', border: '2px solid #bbf7d0', padding: '40px 32px', textAlign: 'center', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ width: '70px', height: '70px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#15803d' }}>
              <CheckCircle2 size={42} />
            </div>

            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Order Confirmed
            </span>

            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#0f172a', margin: '8px 0 14px' }}>
              Thank You for Your Order!
            </h1>

            <p style={{ color: '#475569', fontSize: '1.05rem', lineHeight: '1.6', marginBottom: '24px' }}>
              Your order for <strong>{orderSuccess.count} farm produce items</strong> has been placed directly with the local farmers.
            </p>

            <div style={{ background: '#f8fafc', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '20px', textAlign: 'left', marginBottom: '28px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                <span style={{ color: '#64748b' }}>Order Reference ID(s):</span>
                <strong>#{orderSuccess.order_ids.join(', #')}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                <span style={{ color: '#64748b' }}>Total Payable (on Delivery):</span>
                <strong style={{ color: '#15803d', fontSize: '1.1rem' }}>₹{orderSuccess.total.toFixed(2)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                <span style={{ color: '#64748b' }}>Delivery Address:</span>
                <strong style={{ textAlign: 'right', maxWidth: '300px' }}>{orderSuccess.address}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Payment Mode:</span>
                <strong>{orderSuccess.paymentMethod}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/customer-dashboard" className="btn btn-primary btn-lg">
                View in My Orders
              </Link>
              <Link to="/products" className="btn btn-secondary btn-lg">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Empty Cart Screen
  if (cart.length === 0) {
    return (
      <div style={{ padding: '80px 0 100px' }}>
        <div className="container" style={{ maxWidth: '580px', textAlign: 'center' }}>
          <div style={{ background: '#ffffff', borderRadius: '24px', border: '1px solid #e2e8f0', padding: '60px 30px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ width: '84px', height: '84px', background: '#f0fdf4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#15803d' }}>
              <ShoppingBag size={44} />
            </div>

            <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0f172a', marginBottom: '8px' }}>
              Your Cart is Empty
            </h2>

            <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.6', marginBottom: '28px' }}>
              You haven't added any fresh vegetables, grains, or fruits to your cart yet. Browse our local farmer market to find fresh harvests!
            </p>

            <Link to="/products" className="btn btn-primary btn-lg">
              <ShoppingBag size={18} />
              Explore Farm Produce
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Active Cart with Checkout
  return (
    <div style={{ padding: '40px 0 90px' }}>
      <div className="container">
        {/* Navigation back */}
        <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#475569', fontWeight: '600', marginBottom: '20px' }}>
          <ArrowLeft size={18} /> Back to Produce Market
        </Link>

        <div className="section-header" style={{ marginBottom: '28px' }}>
          <div>
            <h1 className="section-title">Shopping Cart</h1>
            <p className="section-subtitle">
              Review your fresh farm harvest items and place your order directly
            </p>
          </div>
          <span style={{ fontSize: '0.95rem', color: '#15803d', fontWeight: '700', background: '#dcfce7', padding: '6px 16px', borderRadius: '20px', border: '1px solid #bbf7d0' }}>
            {totalItems} {totalItems === 1 ? 'Produce Item' : 'Produce Items'} ({totalQuantity} Units)
          </span>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="cart-grid">
          {/* Left Column: Cart Items List */}
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {cart.map((item) => {
                const itemTotal = (item.price * item.quantity).toFixed(2);

                return (
                  <div key={item.id} className="cart-item-card">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'}
                      alt={item.name}
                      className="cart-item-image"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80';
                      }}
                    />

                    <div className="cart-item-details">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                        <div>
                          <span className="category-tag" style={{ position: 'static', display: 'inline-block', marginBottom: '4px' }}>
                            {item.category}
                          </span>
                          <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', margin: '2px 0 4px' }}>
                            <Link to={`/products/${item.id}`}>{item.name}</Link>
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="cart-remove-btn"
                          title="Remove item from cart"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem', color: '#64748b', margin: '4px 0 12px' }}>
                        <span>Farmer: <strong>{item.farmer_name || 'Verified Farmer'}</strong></span>
                        <span>•</span>
                        <span>{item.location}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginTop: 'auto' }}>
                        {/* Quantity Stepper */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>Quantity:</span>
                          <div className="quantity-stepper">
                            <button
                              type="button"
                              className="quantity-btn"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            >
                              -
                            </button>
                            <input
                              type="number"
                              className="quantity-input"
                              value={item.quantity}
                              min="1"
                              onChange={(e) => updateQuantity(item.id, e.target.value)}
                            />
                            <button
                              type="button"
                              className="quantity-btn"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                          <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>
                            {item.unit || 'kg'}
                          </span>
                        </div>

                        {/* Price and Subtotal */}
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>
                            ₹{item.price} / {item.unit || 'kg'}
                          </span>
                          <strong style={{ fontSize: '1.3rem', color: '#15803d' }}>
                            ₹{itemTotal}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
              <Link to="/products" className="btn btn-secondary btn-sm">
                ← Continue Adding Produce
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="btn btn-secondary btn-sm"
                style={{ color: '#ef4444', borderColor: '#fecaca' }}
              >
                Clear Entire Cart
              </button>
            </div>
          </div>

          {/* Right Column: Checkout & Place Order Form */}
          <div>
            <div className="cart-checkout-box">
              <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0f172a', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                Delivery & Order Summary
              </h2>

              {/* Price Breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px', fontSize: '0.95rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span>Items Total ({totalQuantity} units):</span>
                  <strong>₹{totalPrice.toFixed(2)}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Truck size={16} color="#15803d" /> Local Farm Delivery:
                  </span>
                  <span style={{ color: '#15803d', fontWeight: '700' }}>FREE</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '2px dashed #cbd5e1', paddingTop: '12px', marginTop: '6px' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>
                    Total Payable:
                  </span>
                  <span style={{ fontSize: '1.8rem', fontWeight: '800', color: '#15803d' }}>
                    ₹{totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Checkout / Delivery Form */}
              <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {!currentUser && (
                  <div className="alert alert-error" style={{ padding: '10px 14px', fontSize: '0.88rem' }}>
                    <AlertCircle size={18} />
                    <div>
                      Please <strong><Link to="/login" style={{ textDecoration: 'underline' }}>Sign In</Link></strong> to complete your order.
                    </div>
                  </div>
                )}

                {currentUser && isFarmer && (
                  <div className="alert alert-error" style={{ padding: '10px 14px', fontSize: '0.88rem' }}>
                    <AlertCircle size={18} />
                    <div>
                      You are signed in as a <strong>Farmer</strong>. Please sign in with a Customer account to place orders.
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Recipient Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={deliveryName}
                    onChange={(e) => setDeliveryName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Delivery Phone Number *</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="e.g. +91 9898989898"
                    value={deliveryPhone}
                    onChange={(e) => setDeliveryPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Delivery Address / Locality *</label>
                  <textarea
                    rows="3"
                    className="form-textarea"
                    placeholder="Street, Apartment / House No., Village or City (e.g. Sector 4, Aligarh)"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="radio"
                      id="cod"
                      name="paymentMethod"
                      value="Cash on Delivery"
                      checked={paymentMethod === 'Cash on Delivery'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <label htmlFor="cod" style={{ fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer', flex: 1 }}>
                      Cash / Pay on Delivery (Direct to Farmer)
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitting || (currentUser && isFarmer)}
                  style={{ width: '100%', marginTop: '6px' }}
                >
                  {submitting ? 'Placing Your Order...' : `Place Order (₹${totalPrice.toFixed(2)})`}
                </button>

                <div style={{ textAlign: 'center', marginTop: '6px', fontSize: '0.8rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span>🛡️ Inspect your produce upon arrival and pay directly.</span>
                  <span>🌾 100% money goes directly to your local farmers.</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
