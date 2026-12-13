import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, PlusCircle, User, LogOut, LayoutDashboard, Info, Menu, X, ShieldCheck, ShoppingCart } from 'lucide-react';

const Navbar = () => {
  const { currentUser, logout, isFarmer, isCustomer, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="nav-brand" onClick={closeMenu}>
          <span style={{ fontSize: '1.8rem' }}>🌾</span>
          <div>
            <span>Kisan Bazaar</span>
            <span className="brand-badge">Direct Farm</span>
          </div>
        </Link>

        {/* Mobile Menu Toggle Button */}
        <button
          className="mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        <nav>
          <ul className={`nav-links ${mobileMenuOpen ? 'open' : ''}`}>
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu} end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                <ShoppingBag size={18} />
                Produce Market
              </NavLink>
            </li>
            <li>
              <NavLink to="/cart" className={({ isActive }) => `nav-link cart-nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <ShoppingCart size={18} />
                  <span>Cart</span>
                  {totalItems > 0 && (
                    <span className="cart-badge">{totalItems}</span>
                  )}
                </div>
              </NavLink>
            </li>
            <li>
              <NavLink to="/sell" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                <PlusCircle size={18} />
                Sell Produce
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
                <Info size={18} />
                About
              </NavLink>
            </li>

            {currentUser ? (
              <li className="nav-user">
                {isAdmin ? (
                  <NavLink to="/admin" className="btn btn-secondary btn-sm" style={{ borderColor: '#818cf8', color: '#4338ca', backgroundColor: '#eef2ff' }} onClick={closeMenu}>
                    <ShieldCheck size={16} />
                    Admin Panel
                  </NavLink>
                ) : isFarmer ? (
                  <NavLink to="/farmer-dashboard" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                    <LayoutDashboard size={16} />
                    Farmer Console
                  </NavLink>
                ) : (
                  <NavLink to="/customer-dashboard" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                    <LayoutDashboard size={16} />
                    My Orders
                  </NavLink>
                )}

                <span className={`role-badge ${currentUser.role}`} style={isAdmin ? { backgroundColor: '#eef2ff', color: '#4338ca', borderColor: '#c7d2fe' } : {}}>
                  <ShieldCheck size={13} />
                  {currentUser.role === 'admin' ? 'Admin' : currentUser.name.split(' ')[0]}
                </span>

                <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Logout">
                  <LogOut size={16} />
                  <span style={{ display: mobileMenuOpen ? 'inline' : 'none' }}>Logout</span>
                </button>
              </li>
            ) : (
              <li className="nav-user">
                <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                  <User size={16} />
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register Free
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
