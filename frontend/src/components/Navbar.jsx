import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, ShoppingBag, PlusCircle, User, LogOut, LayoutDashboard, Info } from 'lucide-react';

const Navbar = () => {
  const { currentUser, logout, isFarmer, isCustomer } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="nav-brand">
          <span className="brand-icon">🌾</span>
          <span>Kisan Bazaar</span>
        </Link>

        <nav>
          <ul className="nav-links">
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <ShoppingBag size={18} />
                Products
              </NavLink>
            </li>
            <li>
              <NavLink to="/sell" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <PlusCircle size={18} />
                Sell Your Product
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <Info size={18} />
                About
              </NavLink>
            </li>

            {currentUser ? (
              <li className="nav-user">
                {isFarmer ? (
                  <NavLink to="/farmer-dashboard" className="btn btn-secondary btn-sm">
                    <LayoutDashboard size={16} />
                    Farmer Dashboard
                  </NavLink>
                ) : (
                  <NavLink to="/customer-dashboard" className="btn btn-secondary btn-sm">
                    <LayoutDashboard size={16} />
                    My Dashboard
                  </NavLink>
                )}

                <span className={`role-badge ${currentUser.role}`}>
                  {currentUser.name.split(' ')[0]} ({currentUser.role})
                </span>

                <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Logout">
                  <LogOut size={16} />
                </button>
              </li>
            ) : (
              <li className="nav-user">
                <Link to="/login" className="btn btn-secondary btn-sm">
                  <User size={16} />
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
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
