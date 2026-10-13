import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, User, Package } from 'lucide-react';

const ProductCard = ({ product }) => {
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
      </div>

      <div className="product-body">
        <h3 className="product-name">{product.name}</h3>

        <div className="product-meta">
          <div className="product-meta-item">
            <User size={14} />
            <span>{product.farmer_name || 'Local Farmer'}</span>
          </div>
          <div className="product-meta-item">
            <MapPin size={14} />
            <span>{product.location}</span>
          </div>
        </div>

        <div className="product-meta-item" style={{ marginBottom: '10px', color: '#4b5563', fontSize: '0.85rem' }}>
          <Package size={14} />
          <span>Available: <strong>{product.quantity}</strong></span>
        </div>

        <div className="product-price-row">
          <div>
            <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block' }}>Direct Farm Price</span>
            <span className="product-price">₹{product.price}</span>
          </div>
        </div>

        <div className="card-actions">
          <Link to={`/products/${product.id}`} className="btn btn-primary" style={{ width: '100%' }}>
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
