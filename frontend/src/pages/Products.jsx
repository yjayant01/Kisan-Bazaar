import React, { useState, useEffect } from 'react';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { Search, Filter, RotateCcw } from 'lucide-react';

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Grains', 'Pulses', 'Oilseeds', 'Dairy & Honey', 'Other'];

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('');

  // Fetch products from backend with applied filters
  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category && category !== 'All') params.category = category;
      if (location.trim()) params.location = location.trim();

      const response = await api.get('/products', { params });
      setProducts(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend server. Please verify Flask is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category]); // Auto-refresh when category changes

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setLocation('');
    // Trigger re-fetch
    api.get('/products')
      .then((res) => setProducts(res.data))
      .catch((err) => console.error(err));
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Local Farm Market</h1>
            <p className="section-subtitle">
              Browse directly sourced farm produce available in your nearby region
            </p>
          </div>
          <span style={{ fontSize: '0.9rem', color: '#6b7280' }}>
            Showing <strong>{products.length}</strong> items
          </span>
        </div>

        {/* Filter Card */}
        <div className="filter-card">
          <form onSubmit={handleSearchSubmit} className="filter-grid">
            <div className="form-group">
              <label className="form-label">Search Produce</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search tomatoes, wheat, mangoes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Location / City</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Nashik, Agra"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
              <button type="submit" className="btn btn-primary" title="Search">
                <Search size={16} />
                Search
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-secondary"
                title="Reset Filters"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </form>
        </div>

        {/* Status Alerts */}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Product Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#6b7280' }}>
            <p>Loading produce catalog...</p>
          </div>
        ) : products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No produce matched your search</h3>
            <p style={{ color: '#6b7280', marginBottom: '16px' }}>Try adjusting your keywords or clearing the category filter.</p>
            <button onClick={handleReset} className="btn btn-primary">
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
