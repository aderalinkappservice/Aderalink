import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LuShieldCheck, LuLock, LuMail, LuEye, LuEyeOff, LuArrowRight } from 'react-icons/lu';
import { API_BASE_URL } from '../../api';
import { useI18n } from '../../i18n';
import BackToListings from '../../components/BackToListings';
import './AdminLogin.css';

export default function AdminLogin() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError(t('Please provide both email and password'));
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t('Invalid administrator credentials'));
      }

      // Store in dedicated admin storage
      localStorage.setItem('adminToken', data.token);
      localStorage.setItem(
        'adminUser',
        JSON.stringify({
          _id: data._id,
          name: data.name,
          email: data.email,
          role: 'admin',
        })
      );

      window.dispatchEvent(new Event('admin:login'));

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
        <BackToListings label={t('Back to Site')} to="/" style={{ marginBottom: '18px' }} />
        <div className="admin-login-header">
          <div className="admin-login-shield">
            <LuShieldCheck size={36} />
          </div>
          <h2>{t('Admin Security Portal')}</h2>
          <p>{t('Authorized personnel authentication only')}</p>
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

