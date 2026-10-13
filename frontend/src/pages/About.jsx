import React from 'react';
import { Sprout, Users, Award, ShieldCheck, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div style={{ padding: '50px 0 80px' }}>
      <div className="container" style={{ maxWidth: '850px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span style={{ color: '#2e7d32', fontWeight: '700', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            About The Project
          </span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginTop: '6px' }}>
            🌾 Kisan Bazaar
          </h1>
          <p style={{ color: '#4b5563', fontSize: '1.1rem', marginTop: '10px', lineHeight: '1.7' }}>
            A full-stack agricultural marketplace designed to empower local farmers by providing a direct, transparent sales channel to customers in their community.
          </p>
        </div>

        <div style={{ background: '#ffffff', padding: '36px', borderRadius: '16px', border: '1px solid #e5e7eb', marginBottom: '30px', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '14px', color: '#1b5e20' }}>
            Problem Statement & Objective
          </h2>
          <p style={{ color: '#4b5563', lineHeight: '1.8', marginBottom: '16px' }}>
            In traditional agricultural supply chains, farmers often sell their crops to multiple layers of intermediaries and wholesale commission agents (mandis). As a result, farmers receive merely a fraction of the final retail price, while end consumers pay inflated rates for days-old produce.
          </p>
          <p style={{ color: '#4b5563', lineHeight: '1.8' }}>
            <strong>Kisan Bazaar</strong> solves this challenge by eliminating the middlemen. Local farmers list their produce at fair prices, and neighborhood buyers can discover fresh harvest, communicate directly, and submit order requests without fees.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            <div style={{ color: '#2e7d32', marginBottom: '10px' }}><Sprout size={28} /></div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '6px' }}>Direct Sourcing</h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Freshly harvested vegetables, fruits, and grains straight from farm gate to consumer.</p>
          </div>

          <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            <div style={{ color: '#2e7d32', marginBottom: '10px' }}><HeartHandshake size={28} /></div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '6px' }}>Fair Farmer Income</h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Farmers decide their own prices, receiving 100% of their earnings.</p>
          </div>

          <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            <div style={{ color: '#2e7d32', marginBottom: '10px' }}><ShieldCheck size={28} /></div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '6px' }}>Local Community</h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Strengthens local economy, reduces transport emissions, and promotes healthier eating.</p>
          </div>
        </div>

        <div style={{ background: '#f1f8e9', padding: '30px', borderRadius: '16px', textAlign: 'center', border: '1px solid #c8e6c9' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#1b5e20', marginBottom: '10px' }}>
            Ready to experience fresh local produce?
          </h3>
          <p style={{ color: '#2e7d32', marginBottom: '20px' }}>
            Browse currently listed seasonal produce or register as a farmer to sell your harvest today.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/products" className="btn btn-primary">Browse Marketplace</Link>
            <Link to="/register" className="btn btn-secondary">Register Now</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
