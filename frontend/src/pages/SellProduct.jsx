import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import ProductForm from '../components/ProductForm';
import { Sprout, LogIn, AlertCircle } from 'lucide-react';

const SellProduct = () => {
  const { currentUser, isFarmer } = useAuth();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleCreateProduct = async (formData) => {
    if (!currentUser) {
      setError('Please login or register as a Farmer to sell your produce.');
      return;
    }

    if (currentUser.role !== 'farmer') {
      setError('Only registered Farmers can list products. Your account is currently a Customer role.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await api.post('/products', {
        farmer_id: currentUser.id,
        name: formData.name,
        category: formData.category,
        price: formData.price,
        quantity: formData.quantity,
        location: formData.location,
        description: formData.description,
        image: formData.image,
      });

      setSuccess('Product successfully listed on Kisan Bazaar!');
      setTimeout(() => {
        navigate('/farmer-dashboard');
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to list product. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container" style={{ maxWidth: '720px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', padding: '12px', background: '#e8f5e9', borderRadius: '50%', color: '#2e7d32', marginBottom: '12px' }}>
            <Sprout size={32} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>List Your Fresh Farm Produce</h1>
          <p style={{ color: '#6b7280', fontSize: '1rem', marginTop: '6px' }}>
            Sell directly to local customers at fair prices without giving cuts to middlemen
          </p>
        </div>

        {!currentUser && (
          <div className="alert alert-error" style={{ marginBottom: '24px' }}>
            <AlertCircle size={20} />
            <div style={{ flex: 1 }}>
              <strong>Farmer Login Required: </strong>
              You need to sign in with a Farmer account to post products.
            </div>
            <Link to="/login" className="btn btn-secondary btn-sm">
              <LogIn size={14} /> Login
            </Link>
          </div>
        )}

        {currentUser && !isFarmer && (
          <div className="alert alert-error" style={{ marginBottom: '24px' }}>
            <AlertCircle size={20} />
            <div>
              <strong>Customer Account Detected: </strong>
              You are signed in as <strong>{currentUser.name} (Customer)</strong>. To list products, please register or sign in as a <strong>Farmer</strong>.
            </div>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div style={{ background: '#ffffff', padding: '32px', borderRadius: '16px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
          <ProductForm
            onSubmit={handleCreateProduct}
            isSubmitting={submitting}
          />
        </div>
      </div>
    </div>
  );
};

export default SellProduct;
