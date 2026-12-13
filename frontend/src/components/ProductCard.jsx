import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, User, Package, ArrowRight, ShieldCheck, MessageCircle, ShoppingCart, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  // Clean phone number for WhatsApp
  const rawPhone = product.farmer_phone ? product.farmer_phone.replace(/[^0-9]/g, '') : '';
  const waUrl = rawPhone
    ? `https://wa.me/${rawPhone.startsWith('91') ? rawPhone : '91' + rawPhone}?text=Hello%20${encodeURIComponent(product.farmer_name || 'Farmer')},%20I%20am%20interested%20in%20your%20${encodeURIComponent(product.name)}%20on%20Kisan%20Bazaar.`
    : null;

  const handleQuickAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="product-card">
      <div className="product-image-container">
        <img
          src={product.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'}
          alt={product.name}
          className="product-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80';
          }}
        />
        <span className="category-tag">{product.category}</span>
        <span className="direct-farm-tag">Direct Farm</span>
      </div>

      <div className="product-body">
        <h3 className="product-name">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        <div className="product-meta">
          <div className="product-meta-item">
            <User size={15} color="#15803d" />
            <span style={{ fontWeight: '600', color: '#1e293b' }}>
              {product.farmer_name || 'Verified Farmer'}
            </span>
          </div>

          <div className="product-meta-item">
            <MapPin size={15} color="#64748b" />
            <span>{product.location}</span>
          </div>

          <div className="product-meta-item">
            <Package size={15} color="#64748b" />
            <span>Harvest Stock: <strong>{product.quantity}</strong></span>
          </div>
        </div>

        <div className="product-price-row">
          <div>
            <span style={{ fontSize: '0.78rem', color: '#64748b', display: 'block', textTransform: 'uppercase', fontWeight: '600' }}>
              Farm Price
            </span>
            <span className="product-price">₹{product.price}</span>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}> / unit</span>
          </div>

          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
              title="Chat on WhatsApp with Farmer"
              style={{ padding: '6px 10px' }}
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
          )}
        </div>

        <div className="card-actions" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            type="button"
            onClick={handleQuickAddToCart}
            className={`btn btn-sm ${added ? 'btn-secondary' : 'btn-primary'}`}
            style={{ width: '100%', borderColor: added ? '#15803d' : 'transparent', color: added ? '#15803d' : '#ffffff' }}
          >
            {added ? (
              <>
                <Check size={16} /> Added
              </>
            ) : (
              <>
                <ShoppingCart size={16} /> Add to Cart
              </>
            )}
          </button>

          <Link to={`/products/${product.id}`} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
            Details <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
