import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import ProductCard from '../components/ProductCard';
import { Search, Filter, RotateCcw, ArrowUpDown } from 'lucide-react';

const CATEGORIES = [
  { name: 'All', icon: '🧺' },
  { name: 'Vegetables', icon: '🥦' },
  { name: 'Fruits', icon: '🍎' },
  { name: 'Grains', icon: '🌾' },
  { name: 'Pulses', icon: '🫘' },
  { name: 'Oilseeds', icon: '🌻' },
  { name: 'Dairy & Honey', icon: '🍯' },
  { name: 'Spices', icon: '🌶️' },
  { name: 'Other', icon: '📦' }
];

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize from URL params if present
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';
  const initialLocation = searchParams.get('location') || searchParams.get('city') || '';
  const initialSort = searchParams.get('sort') || 'newest';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState(initialLocation);
  const [sortBy, setSortBy] = useState(initialSort);

  // Fetch products from backend with applied filters
  const fetchProducts = async (currentFilters = null) => {
    setLoading(true);
    setError('');
    try {
      const activeSearch = currentFilters?.search !== undefined ? currentFilters.search : search;
      const activeCategory = currentFilters?.category !== undefined ? currentFilters.category : category;
      const activeLocation = currentFilters?.location !== undefined ? currentFilters.location : location;
      const activeSort = currentFilters?.sortBy !== undefined ? currentFilters.sortBy : sortBy;

      const params = {};
      const trimmedSearch = activeSearch ? activeSearch.trim() : '';
      const trimmedCat = activeCategory ? activeCategory.trim() : '';
      const trimmedLoc = activeLocation ? activeLocation.trim() : '';

      if (trimmedSearch) params.search = trimmedSearch;
      if (trimmedCat && trimmedCat.toLowerCase() !== 'all') params.category = trimmedCat;
      if (trimmedLoc && trimmedLoc.toLowerCase() !== 'all') {
        params.location = trimmedLoc;
        params.city = trimmedLoc;
      }
      if (activeSort) params.sort = activeSort;

      const response = await api.get('/products', { params });
      setProducts(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the backend server. Please verify Flask is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  // Sync state and fetch when URL params change
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCategory = searchParams.get('category') || 'All';
    const urlLocation = searchParams.get('location') || searchParams.get('city') || '';
    const urlSort = searchParams.get('sort') || 'newest';

    setSearch(urlSearch);
    setCategory(urlCategory);
    setLocation(urlLocation);
    setSortBy(urlSort);

    fetchProducts({
      search: urlSearch,
      category: urlCategory,
      location: urlLocation,
      sortBy: urlSort,
    });
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    const newParams = {};
    const trimmedSearch = search.trim();
    const trimmedCat = category.trim();
    const trimmedLoc = location.trim();

    if (trimmedSearch) newParams.search = trimmedSearch;
    if (trimmedCat && trimmedCat.toLowerCase() !== 'all') newParams.category = trimmedCat;
    if (trimmedLoc && trimmedLoc.toLowerCase() !== 'all') newParams.location = trimmedLoc;
    if (sortBy && sortBy !== 'newest') newParams.sort = sortBy;

    setSearchParams(newParams);
    fetchProducts({
      search: trimmedSearch,
      category: trimmedCat,
      location: trimmedLoc,
      sortBy: sortBy,
    });
  };

  const handleCategoryPillClick = (catName) => {
    setCategory(catName);
    const newParams = {};
    const trimmedSearch = search.trim();
    const trimmedLoc = location.trim();

    if (trimmedSearch) newParams.search = trimmedSearch;
    if (catName && catName.toLowerCase() !== 'all') newParams.category = catName;
    if (trimmedLoc && trimmedLoc.toLowerCase() !== 'all') newParams.location = trimmedLoc;
    if (sortBy && sortBy !== 'newest') newParams.sort = sortBy;

    setSearchParams(newParams);
    fetchProducts({
      search: trimmedSearch,
      category: catName,
      location: trimmedLoc,
      sortBy: sortBy,
    });
  };

  const handleCategorySelectChange = (newCat) => {
    setCategory(newCat);
    const newParams = {};
    const trimmedSearch = search.trim();
    const trimmedLoc = location.trim();

    if (trimmedSearch) newParams.search = trimmedSearch;
    if (newCat && newCat.toLowerCase() !== 'all') newParams.category = newCat;
    if (trimmedLoc && trimmedLoc.toLowerCase() !== 'all') newParams.location = trimmedLoc;
    if (sortBy && sortBy !== 'newest') newParams.sort = sortBy;

    setSearchParams(newParams);
    fetchProducts({
      search: trimmedSearch,
      category: newCat,
      location: trimmedLoc,
      sortBy: sortBy,
    });
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    const newParams = {};
    const trimmedSearch = search.trim();
    const trimmedCat = category.trim();
    const trimmedLoc = location.trim();

    if (trimmedSearch) newParams.search = trimmedSearch;
    if (trimmedCat && trimmedCat.toLowerCase() !== 'all') newParams.category = trimmedCat;
    if (trimmedLoc && trimmedLoc.toLowerCase() !== 'all') newParams.location = trimmedLoc;
    if (newSort && newSort !== 'newest') newParams.sort = newSort;

    setSearchParams(newParams);
    fetchProducts({
      search: trimmedSearch,
      category: trimmedCat,
      location: trimmedLoc,
      sortBy: newSort,
    });
  };

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setLocation('');
    setSortBy('newest');
    setSearchParams({});
    fetchProducts({
      search: '',
      category: 'All',
      location: '',
      sortBy: 'newest',
    });
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Local Harvest Market</h1>
            <p className="section-subtitle">
              Fresh produce directly harvested by local farmers in your region
            </p>
          </div>
          <span style={{ fontSize: '0.95rem', color: '#64748b', fontWeight: '600', background: '#ffffff', padding: '6px 14px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
            Showing <strong>{products.length}</strong> items
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="category-pills" style={{ marginBottom: '20px' }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={`pill-btn ${category.toLowerCase() === cat.name.toLowerCase() ? 'active' : ''}`}
              onClick={() => handleCategoryPillClick(cat.name)}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Detailed Search & Filter Bar */}
        <div className="filter-card">
          <form onSubmit={handleSearchSubmit} className="filter-grid">
            <div className="form-group">
              <label className="form-label">Search Keyword</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Tomato, Wheat, Mango..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => handleCategorySelectChange(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Location / City</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Aligarh, Agra, Nashik"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Sort Order</label>
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
              >
                <option value="newest">Latest Harvest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" className="btn btn-primary" title="Apply Search">
                <Search size={16} /> Search
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-secondary"
                title="Reset All Filters"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </form>
        </div>

        {/* Content Display */}
        {error ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', background: '#fff1f2', borderRadius: '18px', border: '1.5px solid #fecdd3', margin: '20px 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>⚠️</div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '8px', color: '#9f1239' }}>
              Backend Connection Error
            </h3>
            <p style={{ color: '#be123c', marginBottom: '18px', maxWidth: '500px', margin: '0 auto 18px' }}>
              {error}
            </p>
            <button onClick={() => fetchProducts()} className="btn btn-primary">
              Retry Connection
            </button>
          </div>
        ) : loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#64748b' }}>
            <p style={{ fontSize: '1.1rem' }}>Loading fresh harvest catalog...</p>
          </div>
        ) : products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#ffffff', borderRadius: '18px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🌾</div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '8px', color: '#0f172a' }}>
              No Produce Found
            </h3>
            <p style={{ color: '#64748b', marginBottom: '20px', maxWidth: '440px', margin: '0 auto 20px' }}>
              {search || (location && location !== 'All') || (category && category !== 'All') ? (
                <>
                  No harvest found matching{' '}
                  {search && <strong>"{search}" </strong>}
                  {location && location !== 'All' && <span>in <strong>"{location}"</strong> </span>}
                  {category && category !== 'All' && <span>under <strong>"{category}"</strong></span>}.
                </>
              ) : (
                'No items currently match the selected criteria.'
              )}
            </p>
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
