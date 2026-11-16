import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import { GoogleLogin } from '@react-oauth/google';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import LegalModal from '../components/LegalModal';
import BackToListings from '../components/BackToListings';
import SEO from '../components/SEO';
import './Auth.css';

function Register({ loginUser }) {
  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [pendingGoogleCredential, setPendingGoogleCredential] = useState(null);
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState('terms');
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(0);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const navigate = useNavigate();
  const { t } = useI18n();

  // 60-second countdown timer for Resend button
  useEffect(() => {
    let interval = null;
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, timer]);

  // Step 1: Send OTP to email
  const handleInitiateRegistration = async (e) => {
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

    if (!agreedToTerms) {
      setError(t('You must agree to the Terms of Service and Privacy Policy to register.'));
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch('/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      setStep('otp');
      setTimer(60);
      setSuccess(t('A 6-digit verification code has been sent to your email.'));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Verify OTP and complete account creation
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanOtp = otp.trim();
    if (cleanOtp.length !== 6) {
      setError(t('Please enter a valid 6-digit code'));
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await apiFetch('/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          otp: cleanOtp,
        }),
      });

      setSuccess(t('Email verified successfully! Welcome to Adera.'));

      if (loginUser) {
        loginUser(data);
      }

      setTimeout(() => {
        navigate('/');
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend OTP handler
  const handleResendOtp = async () => {
    if (timer > 0 || isResending) return;
    setError('');
    setSuccess('');
    setIsResending(true);

    try {
      await apiFetch('/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      setTimer(60);
      setSuccess(t('A new verification code has been sent to your email.'));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsResending(false);
    }
  };

  const executeGoogleAuth = async (credential, termsAccepted) => {
    setError('');
    setSuccess('');
    setIsSubmitting(true);
    try {
      const data = await apiFetch('/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credential,
          agreedToTerms: termsAccepted,
        }),
      });

      if (data?.requiresTerms) {
        // User authenticated with Google but is new and has not accepted terms yet
        setPendingGoogleCredential(credential);
        setPendingGoogleUser({
          name: data.name,
          email: data.email,
          picture: data.picture,
        });
        setError(
          t(
            'Please agree to the Terms of Service and Privacy Policy to complete your registration.'
          )
        );
        return;
      }

      setPendingGoogleCredential(null);
      setPendingGoogleUser(null);
      setSuccess(t('Google sign-in successful! Welcome to Adera.'));
      if (loginUser) loginUser({ ...data, isGoogle: true });
      setTimeout(() => {
        navigate('/');
      }, 900);
    } catch (err) {
      setError(err.message || t('Google sign-up failed. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    await executeGoogleAuth(credentialResponse.credential, agreedToTerms);
  };

  return (
    <section className="auth-page">
      <SEO
        title="Create an Account | AderaLink"
        description="Join AderaLink to list properties, rent houses and cars, or manage tenants in Ethiopia with zero commission friction."
      />
      <BackToListings fallbackTo="/" style={{ marginBottom: '20px' }} />
      <h2>{step === 'form' ? t('Register') : t('Verify Email')}</h2>

      {error && <div className="auth-error">{error}</div>}
      {success && (
        <div
          className="auth-error"
          style={{
            color: '#16a34a',
            borderColor: 'rgba(22, 163, 74, 0.3)',
            background: 'rgba(22, 163, 74, 0.1)',
          }}
        >
          {success}
        </div>
      )}

      {step === 'form' ? (
        /* STEP 1: Registration form */
        <form className="auth-form" onSubmit={handleInitiateRegistration}>
          <label>{t('Full Name')}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            required
          />

          <label>{t('Email')}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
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

          {pendingGoogleCredential && (
            <div className="google-pending-prompt">
              <div className="google-pending-user">
                {pendingGoogleUser?.picture && (
                  <img
                    src={pendingGoogleUser.picture}
                    alt=""
                    className="google-pending-avatar"
                  />
                )}
                <div>
                  <p className="google-pending-name">
                    {pendingGoogleUser?.name || pendingGoogleUser?.email}
                  </p>
                  <p className="google-pending-note">
                    {t('Google verified. Check the box below to complete registration:')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="primary-btn complete-google-btn"
                disabled={isSubmitting}
                onClick={() => {
                  setAgreedToTerms(true);
                  executeGoogleAuth(pendingGoogleCredential, true);
                }}
              >
                {isSubmitting ? t('Completing...') : t('Agree & Complete Registration')}
              </button>
            </div>
          )}

          <div className={`terms-checkbox-wrapper ${pendingGoogleCredential ? 'highlighted' : ''}`}>
            <label className="terms-checkbox-label">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setAgreedToTerms(checked);
                  if (checked && pendingGoogleCredential) {
                    executeGoogleAuth(pendingGoogleCredential, true);
                  }
                }}
                required
              />
              <span>
                {t('I agree to the')}{' '}
                <button
                  type="button"
                  className="legal-link-btn"
                  onClick={(e) => {
                    e.preventDefault();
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
                  onClick={(e) => {
                    e.preventDefault();
                    setLegalModalTab('privacy');
                    setLegalModalOpen(true);
                  }}
                >
                  {t('Privacy Policy')}
                </button>
              </span>
            </label>
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('Sending Code...') : t('Continue')}
          </button>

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
                text="signup_with"
                size="large"
              />
            </div>
          </div>
        </form>
      ) : (
        /* STEP 2: 6-Digit OTP Verification screen */
        <form className="auth-form" onSubmit={handleVerifyOtp}>
          <div className="otp-header-info">
            <p className="otp-subtitle">
              {t('We sent a 6-digit verification code to')}:<br />
              <span className="otp-email-highlight">{email}</span>
            </p>
          </div>

          <label>{t('Enter 6-Digit Code')}</label>
          <input
            type="text"
            className="otp-input-field"
            value={otp}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 6);
              setOtp(val);
            }}
            placeholder="······"
            maxLength={6}
            autoFocus
            required
          />

          <button type="submit" disabled={isSubmitting || otp.trim().length !== 6}>
            {isSubmitting ? t('Verifying...') : t('Verify & Create Account')}
          </button>

          <div className="otp-footer-actions">
            <button
              type="button"
              className="otp-resend-btn"
              onClick={handleResendOtp}
              disabled={timer > 0 || isResending}
            >
              {timer > 0
                ? `${t('Resend code in')} ${timer}s`
                : isResending
                ? t('Resending...')
                : t('Resend Code')}
            </button>

            <button
              type="button"
              className="otp-change-email-btn"
              onClick={() => {
                setStep('form');
                setError('');
                setSuccess('');
                setOtp('');
              }}
            >
              {t('Change email')}
            </button>
          </div>
        </form>
      )}

      {step === 'form' && (
        <p className="auth-switch">
          {t('Already have an account?')} <Link to="/login">{t('Sign in')}</Link>
        </p>
      )}

      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialTab={legalModalTab}
      />
    </section>
  );
}

export default Register;
