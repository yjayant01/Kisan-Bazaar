import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <span>🌾 Kisan Bazaar</span>
            </div>
            <p style={{ maxWidth: '360px', color: '#9ca3af', fontSize: '0.95rem' }}>
              Connecting local farmers directly with neighborhood customers. Fresh produce, zero middlemen, fair prices for farmers and healthier food for families.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', marginBottom: '14px', fontSize: '1.05rem' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
              <li><Link to="/" style={{ color: '#9ca3af' }}>Home</Link></li>
              <li><Link to="/products" style={{ color: '#9ca3af' }}>All Products</Link></li>
              <li><Link to="/sell" style={{ color: '#9ca3af' }}>Sell Produce</Link></li>
              <li><Link to="/about" style={{ color: '#9ca3af' }}>About Project</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', marginBottom: '14px', fontSize: '1.05rem' }}>College Project Info</h4>
            <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '6px' }}>
              <strong>Tech Stack:</strong> React.js, Python Flask, SQLite3
            </p>
            <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>
              Empowering local Indian agriculture through direct digital commerce.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Kisan Bazaar - College Full-Stack Web Development Project.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
