import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { GoogleLogin } from '@react-oauth/google';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import LegalModal from '../components/LegalModal';
import BackToListings from '../components/BackToListings';
import SEO from '../components/SEO';
import './Auth.css';

function Login({ loginUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState('terms');
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useI18n();

  const from = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError(t('Please fill all required fields'));
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (loginUser) loginUser(data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setIsSubmitting(true);
    try {
      const data = await apiFetch('/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credential: credentialResponse.credential,
          agreedToTerms: true,
        }),
      });
      if (loginUser) loginUser({ ...data, isGoogle: true });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || t('Google sign-in failed. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <SEO
        title="Sign In | AderaLink"
        description="Sign in to your AderaLink account to manage listings, connect with landlords, and save bookmarked properties."
      />
      <BackToListings fallbackTo="/" style={{ marginBottom: '20px' }} />
      <h2>{t('Login')}</h2>

      {error && <div className="auth-error">{error}</div>}

      <form className="auth-form" onSubmit={handleSubmit}>
        <label>{t('Email')}</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>{t('Password')}</label>
        <div className="password-input-wrapper">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="password-toggle-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t('Hide password') : t('Show password')}
            title={showPassword ? t('Hide password') : t('Show password')}
          >
            {showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
          </button>
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('Signing in...') : t('Sign In')}
        </button>
      </form>

      <div className="google-auth-container">
        <div className="auth-divider">
          <span>{t('OR')}</span>
        </div>
        <div className="google-btn-wrapper">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError(t('Google sign-in was unsuccessful'))}
            shape="rectangular"
            theme="filled_black"
            text="signin_with"
            size="large"
          />
        </div>
        <p className="login-terms-note">
          {t('By continuing, you agree to AderaLink’s')}{' '}
          <button
            type="button"
            className="legal-link-btn"
            onClick={() => {
              setLegalModalTab('terms');
              setLegalModalOpen(true);
            }}
          >
            {t('Terms of Service')}
          </button>{' '}
          {t('and')}{' '}
          <button
            type="button"
            className="legal-link-btn"
            onClick={() => {
              setLegalModalTab('privacy');
              setLegalModalOpen(true);
            }}
          >
            {t('Privacy Policy')}
          </button>
          .
        </p>
      </div>

      <p className="auth-switch">
        {t('New here?')} <Link to="/register">{t('Create an account')}</Link>
      </p>

      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalModalTab}
      />
    </section>
  );
}

export default Login;
