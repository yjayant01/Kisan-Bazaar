import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserCheck, AlertCircle } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/login', { email, password });
      const user = response.data.user;
      login(user);

      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'farmer') {
        navigate('/farmer-dashboard');
      } else {
        navigate('/products');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to login. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Helper for quick testing with sample accounts
  const fillSampleAccount = (sampleEmail, samplePassword = 'password123') => {
    setEmail(sampleEmail);
    setPassword(samplePassword);
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="auth-container">
        <div className="auth-header">
          <div style={{ display: 'inline-flex', padding: '12px', background: '#e8f5e9', borderRadius: '50%', color: '#2e7d32', marginBottom: '12px' }}>
            <LogIn size={28} />
          </div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Login to your Kisan Bazaar account</p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="e.g. ramesh@kisan.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '6px' }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Credentials Quick Box */}
        <div style={{ marginTop: '24px', padding: '14px', background: '#f9fafb', borderRadius: '10px', border: '1px dashed #d1d5db', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', marginBottom: '8px', color: '#374151' }}>
            <UserCheck size={16} color="#2e7d32" />
            <span>Quick College Demo Accounts:</span>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillSampleAccount('ramesh@kisan.com', 'password123')}
            >
              Farmer: Ramesh
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillSampleAccount('anita@gmail.com', 'password123')}
            >
              Customer: Anita
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ borderColor: '#818cf8', color: '#4338ca', backgroundColor: '#eef2ff' }}
              onClick={() => fillSampleAccount('admin@kisan.com', 'admin123')}
            >
              🛡️ Admin
            </button>
          </div>
          <p style={{ color: '#6b7280', fontSize: '0.75rem', marginTop: '6px' }}>
            Farmer & Customer: <code>password123</code> | Admin: <code>admin123</code>
          </p>
        </div>

        <div className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
