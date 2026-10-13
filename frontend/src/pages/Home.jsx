import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { ShoppingBag, PlusCircle, ArrowRight, ShieldCheck, Truck, Users } from 'lucide-react';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await api.get('/products');
        // Pick first 4 products as featured
        setFeaturedProducts(response.data.slice(0, 4));
      } catch (err) {
        console.error('Error fetching featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-tag">
              <span>🌾 Direct Farm-to-Consumer Platform</span>
            </div>
            <h1 className="hero-title">
              Buy Fresh. Support Local Farmers.
            </h1>
            <p className="hero-subtitle">
              Connect directly with local farmers in your area. Purchase fresh vegetables, grains, fruits, and organic harvest with zero middlemen and 100% fair pricing.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary" style={{ backgroundColor: '#ffffff', color: '#1b5e20' }}>
                <ShoppingBag size={18} />
                Browse Products
              </Link>
              <Link to="/sell" className="btn btn-secondary" style={{ backgroundColor: 'transparent', color: '#ffffff', borderColor: '#ffffff' }}>
                <PlusCircle size={18} />
                Sell Your Product
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Truck size={28} />
              </div>
              <h3 className="feature-title">Fresh From The Farm</h3>
              <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>
                Produce is harvested directly by local farmers upon order, ensuring highest nutritional freshness and taste.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Users size={28} />
              </div>
              <h3 className="feature-title">No Middlemen Commission</h3>
              <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>
                Farmers receive genuine value for their hard work, while consumers get farm-fresh food at affordable wholesale rates.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <ShieldCheck size={28} />
              </div>
              <h3 className="feature-title">Locally Grown & Transparent</h3>
              <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>
                Know exactly who grows your food. View the farmer's name, village location, and contact them directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section style={{ padding: '20px 0 60px' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Fresh Harvest</h2>
              <p className="section-subtitle">Top-rated seasonal produce available today</p>
            </div>
            <Link to="/products" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              View All Products <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#6b7280' }}>
              <p>Loading fresh produce from local farms...</p>
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7280' }}>
              <p>No products listed yet. Be the first farmer to sell!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
