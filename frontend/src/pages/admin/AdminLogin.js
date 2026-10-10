import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LuShieldCheck, LuLock, LuMail, LuEye, LuEyeOff, LuArrowRight, LuKey } from 'react-icons/lu';
import { API_BASE_URL } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n';
import './AdminLogin.css';

export default function AdminLogin() {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillMockCredentials = () => {
    setEmail('admin@home.et');
    setPassword('adminpassword123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError(t('Please provide both email and password'));
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('Invalid email or password'));
      }

      // Check if user has admin privileges
      const roles = Array.isArray(data.role) ? data.role : [data.role];
      if (!roles.includes('admin')) {
        throw new Error(
          t('Access Denied: This account does not possess administrator privileges.')
        );
      }

      // Log in and store token/user
      login(data);

      // Navigate to admin portal
      navigate('/admin-portal', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-login-shield">
            <LuShieldCheck size={36} />
          </div>
          <h2>{t('Admin Security Portal')}</h2>
          <p>{t('Authorized personnel authentication only')}</p>
        </div>

        {/* Mock Credentials Quick-Fill Banner */}
        <div className="admin-mock-banner">
          <div className="mock-banner-info">
            <div className="mock-badge">
              <LuKey size={14} /> {t('Default Mock Credentials')}
            </div>
            <p>
              Email: <code>admin@home.et</code>
              <br />
              Password: <code>adminpassword123</code>
            </p>
          </div>
          <button
            type="button"
            className="fill-mock-btn"
            onClick={fillMockCredentials}
          >
            {t('Auto-Fill')}
          </button>
        </div>

        {error && <div className="admin-login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="admin-form-group">
            <label htmlFor="admin-email">{t('Admin Email')}</label>
            <div className="admin-input-wrap">
              <LuMail size={18} className="admin-input-icon" />
              <input
                id="admin-email"
                type="email"
                placeholder="admin@home.et"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="admin-form-group">
            <label htmlFor="admin-password">{t('Admin Password')}</label>
            <div className="admin-input-wrap">
              <LuLock size={18} className="admin-input-icon" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="admin-pw-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
                aria-label={showPassword ? t('Hide password') : t('Show password')}
              >
                {showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="admin-login-submit"
            disabled={loading}
          >
            {loading ? (
              <span>{t('Authenticating...')}</span>
            ) : (
              <>
                <span>{t('Access Admin Dashboard')}</span>
                <LuArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/" className="back-to-site-link">
            &larr; {t('Return to Public Website')}
          </Link>
        </div>
      </div>
    </div>
  );
}

