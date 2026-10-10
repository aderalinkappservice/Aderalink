import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import './Auth.css';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { t } = useI18n();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim() || !password) {
      setError(t('Please fill all required fields'));
      return;
    }

    if (password.length < 6) {
      setError(t('Password must be at least 6 characters long'));
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      setSuccess(t('Registration successful! Redirecting to login...'));
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <h2>{t('Register')}</h2>

      {error && <div className="auth-error">{error}</div>}
      {success && <div className="auth-error" style={{ color: '#16a34a', borderColor: 'rgba(22, 163, 74, 0.3)', background: 'rgba(22, 163, 74, 0.1)' }}>{success}</div>}

      <form className="auth-form" onSubmit={handleSubmit}>
        <label>{t('Full Name')}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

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
            minLength={6}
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
          {isSubmitting ? t('Creating Account...') : t('Create Account')}
        </button>
      </form>

      <p className="auth-switch">
        {t('Already have an account?')} <Link to="/login">{t('Sign in')}</Link>
      </p>
    </section>
  );
}

export default Register;
