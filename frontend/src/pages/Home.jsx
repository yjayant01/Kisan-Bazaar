import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { ShoppingBag, PlusCircle, ArrowRight, ShieldCheck, Truck, Users, Search, Sprout, HeartHandshake, CheckCircle2 } from 'lucide-react';

const CATEGORIES = [
  { name: 'Vegetables', icon: '🥦' },
  { name: 'Fruits', icon: '🍎' },
  { name: 'Grains', icon: '🌾' },
  { name: 'Pulses', icon: '🫘' },
  { name: 'Oilseeds', icon: '🌻' },
  { name: 'Dairy & Honey', icon: '🍯' },
  { name: 'Spices', icon: '🌶️' },
];

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await api.get('/products');
        setFeaturedProducts(response.data.slice(0, 4));
      } catch (err) {
        console.error('Error fetching featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/products?search=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-tag">
                <Sprout size={16} />
                <span>India's Local Farm-to-Kitchen Community</span>
              </div>

              <h1 className="hero-title">
                Buy Fresh. <span>Support Local Farmers.</span>
              </h1>

              <p className="hero-subtitle">
                Purchase farm-fresh vegetables, grains, fruits, and organic harvests directly from nearby farmers. Zero intermediaries, 100% fair price.
              </p>

              {/* Instant Hero Search Box */}
              <form onSubmit={handleHeroSearch} className="hero-search-box">
                <Search size={20} color="#64748b" />
                <input
                  type="text"
                  className="hero-search-input"
                  placeholder="Search tomatoes, wheat, organic mangoes, onions..."
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 22px' }}>
                  Search
                </button>
              </form>

              <div className="hero-actions">
                <Link to="/products" className="btn btn-secondary btn-lg" style={{ backgroundColor: '#ffffff', color: '#15803d', border: 'none' }}>
                  <ShoppingBag size={18} />
                  Explore Market
                </Link>
                <Link to="/sell" className="btn btn-secondary btn-lg" style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.35)' }}>
                  <PlusCircle size={18} />
                  Sell Your Harvest
                </Link>
              </div>
            </div>

            {/* Floating Trust Card */}
            <div className="hero-floating-card">
              <div className="floating-stat-item">
                <div className="stat-icon-circle">👨‍🌾</div>
                <div>
                  <strong style={{ fontSize: '1.1rem', display: 'block' }}>Verified Local Farmers</strong>
                  <span style={{ fontSize: '0.85rem', color: '#e2e8f0' }}>Direct connection via Phone & WhatsApp</span>
                </div>
              </div>

              <div className="floating-stat-item">
                <div className="stat-icon-circle">🌱</div>
                <div>
                  <strong style={{ fontSize: '1.1rem', display: 'block' }}>Harvested Fresh Today</strong>
                  <span style={{ fontSize: '0.85rem', color: '#e2e8f0' }}>Zero cold storage delay or chemical ripening</span>
                </div>
              </div>

              <div className="floating-stat-item">
                <div className="stat-icon-circle">💰</div>
                <div>
                  <strong style={{ fontSize: '1.1rem', display: 'block' }}>0% Middleman Margin</strong>
                  <span style={{ fontSize: '0.85rem', color: '#e2e8f0' }}>Fair income for farmers, wholesale rates for you</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Counter Banner */}
      <section className="stats-banner">
        <div className="container">
          <div className="stats-banner-grid">
            <div>
              <div className="banner-stat-value">100%</div>
              <div className="banner-stat-label">Direct Farm Produce</div>
            </div>
            <div>
              <div className="banner-stat-value">₹0</div>
              <div className="banner-stat-label">Middleman Commission</div>
            </div>
            <div>
              <div className="banner-stat-value">500+</div>
              <div className="banner-stat-label">Connected Local Farmers</div>
            </div>
            <div>
              <div className="banner-stat-value">2,500+</div>
              <div className="banner-stat-label">Happy Local Families</div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Quick Browse Bar */}
      <section style={{ padding: '36px 0 10px', background: '#f8fafc' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#1e293b' }}>
              Browse By Category
            </h3>
            <Link to="/products" style={{ color: '#15803d', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
              All Categories <ArrowRight size={14} />
            </Link>
          </div>

          <div className="category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className="pill-btn"
                onClick={() => navigate(`/products?category=${encodeURIComponent(cat.name)}`)}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section style={{ padding: '40px 0 60px' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Fresh Seasonal Harvest</h2>
              <p className="section-subtitle">Top organic produce harvested and ready for dispatch in your area</p>
            </div>
            <Link to="/products" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              View All Products <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
              <p>Connecting with local farms and loading harvest...</p>
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
              <p>No products listed yet. Be the first farmer to list your harvest!</p>
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 40px' }}>
            <span style={{ color: '#15803d', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Simple 3-Step Process
            </span>
            <h2 style={{ fontSize: '2.1rem', fontWeight: '800', marginTop: '6px' }}>
              How Kisan Bazaar Works
            </h2>
            <p style={{ color: '#64748b', fontSize: '1rem', marginTop: '8px' }}>
              We remove the complex mandi middleman network to create direct trust between growers and buyers.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '10px' }}>
                Farmer Lists Harvest
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: '1.6' }}>
                Farmers post their produce name, harvest location, available quantity, and set their own fair price per kg/unit.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">2</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '10px' }}>
                Customer Discovers & Connects
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: '1.6' }}>
                Nearby buyers browse seasonal fruits, vegetables, and grains. They can call or chat on WhatsApp directly with the farmer.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">3</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '10px' }}>
                Direct Delivery & Fair Pay
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: '1.6' }}>
                Produce is picked up or delivered fresh from the farm gate. Payment is made directly without commissions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Highlights Section */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <Truck size={28} />
              </div>
              <h3 className="feature-title">Maximum Freshness</h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                Food harvested directly from farms reaches your table in hours instead of days spent in wholesale transit.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <HeartHandshake size={28} />
              </div>
              <h3 className="feature-title">Empowering Farmers</h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                Farmers earn what they truly deserve. Better income enables investment into organic seeds and sustainable agriculture.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <ShieldCheck size={28} />
              </div>
              <h3 className="feature-title">Locality Transparency</h3>
              <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                Know the exact farm location, farmer's contact number, and cultivation practices behind what your family eats.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
