// LoginSignup.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginSignup.css';

// Make sure this line is correct
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const LoginSignup = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // ✅ FIXED: Use 'register' not 'signup'
    const endpoint = isLogin ? 'login' : 'register';
    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : { name: formData.name, email: formData.email, password: formData.password };

    // Log the request for debugging
    const url = `${API_BASE}/auth/${endpoint}`;
    console.log('📤 Sending to:', url);
    console.log('📦 Payload:', payload);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      console.log('📥 Response status:', res.status);
      
      const data = await res.json();
      console.log('📄 Response data:', data);

      if (!res.ok) {
        throw new Error(data.message || `${isLogin ? 'Login' : 'Signup'} failed`);
      }

      // Store token and user data
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Redirect based on role
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('❌ Error:', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="loginsignup">
      <div className="loginsignup-container">
        <h1>{isLogin ? 'Login' : 'Sign Up'}</h1>

        <form onSubmit={handleSubmit} className="loginsignup-fields">
          {!isLogin && (
            <input
              type="text"
              name="name"
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          )}
          <input
            type="email"
            name="email"
            placeholder="Email address"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <div className="password-wrapper" style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              style={{ width: '100%', paddingRight: '50px', boxSizing: 'border-box' }}
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                cursor: 'pointer',
                fontSize: '13px',
                color: '#666',
                userSelect: 'none',
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </span>
          </div>

          {error && <p className="loginsignup-error" style={{ color: 'red' }}>{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Continue'}
          </button>
        </form>

        <p className="loginsignup-toggle">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <span 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            style={{ cursor: 'pointer', color: '#ff4141' }}
          >
            {isLogin ? 'Sign up here' : 'Login here'}
          </span>
        </p>

        <div className="loginsignup-agree">
          <input type="checkbox" required />
          <p>By continuing, I agree to the terms of use & privacy policy.</p>
        </div>

        {/* Debug info */}
        <div style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
          API URL: {API_BASE}
        </div>
      </div>
    </div>
  );
};

export default LoginSignup;