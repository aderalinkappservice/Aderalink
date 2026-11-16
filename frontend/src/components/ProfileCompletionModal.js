import { useState, useEffect } from 'react';
import { LuX, LuPhone, LuMapPin, LuUser, LuShieldCheck } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import { apiFetch } from '../api';
import LocationSetter from './LocationSetter';
import './ProfileCompletionModal.css';

const extractLocalPhone = (phoneValue) => {
  if (!phoneValue) return '';
  const digits = String(phoneValue).replace(/\D/g, '');
  if (digits.startsWith('251')) {
    return digits.slice(3, 12);
  }
  if (digits.length > 9) {
    return digits.slice(-9);
  }
  return digits;
};

export default function ProfileCompletionModal() {
  const { user, token, updateUser } = useAuth();
  const { t } = useI18n();

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [locationDetails, setLocationDetails] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isGoogle = Boolean(
    user?.isGoogle ||
      user?.googleId ||
      (user?.avatar && user.avatar.includes('googleusercontent.com'))
  );

  useEffect(() => {
    if (!user || !token) {
      setIsOpen(false);
      return;
    }

    const userId = user._id || user.id || 'current';
    const dismissedKey = `profilePromptDismissed_${userId}`;
    const wasDismissed = sessionStorage.getItem(dismissedKey) === 'true';
    const justSignedIn = sessionStorage.getItem('justSignedIn') === 'true';

    // Check if phone or location is missing
    const hasPhone = Boolean(user.phone && String(user.phone).trim());
    const hasLocation = Boolean(
      (user.location && typeof user.location === 'object' && (user.location.region || user.location.formatted)) ||
      (typeof user.location === 'string' && user.location.trim())
    );
    const isMissingInfo = !hasPhone || !hasLocation;

    if (justSignedIn && isMissingInfo && !wasDismissed) {
      setName(user.name || '');
      setPhone(extractLocalPhone(user.phone || ''));
      setLocationDetails(
        typeof user.location === 'object' && user.location ? user.location : null
      );
      setIsOpen(true);
    }
  }, [user, token]);

  const handleDismiss = () => {
    if (user) {
      const userId = user._id || user.id || 'current';
      sessionStorage.setItem(`profilePromptDismissed_${userId}`, 'true');
    }
    sessionStorage.removeItem('justSignedIn');
    setIsOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanedPhone = phone.trim().replace(/\D/g, '');
    if (cleanedPhone && cleanedPhone.length !== 9) {
      setError(t('Phone number must be 9 digits.'));
      return;
    }

    setIsSubmitting(true);
    try {
      const fullPhone = cleanedPhone ? `+251${cleanedPhone}` : undefined;
      const payload = {};

      if (fullPhone) {
        payload.phone = fullPhone;
      }

      if (locationDetails) {
        payload.location = locationDetails;
      }

      // Name is only sent for non-Google users if changed
      if (!isGoogle && name.trim()) {
        payload.name = name.trim();
      }

      const updated = await apiFetch('/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (updateUser) {
        updateUser({
          ...user,
          ...updated,
          isGoogle,
        });
      }

      handleDismiss();
    } catch (err) {
      setError(err.message || t('Failed to update profile. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="profile-prompt-overlay" role="dialog" aria-modal="true">
      <div className="profile-prompt-modal">
        {/* Top Close Button (Skippable) */}
        <button
          type="button"
          className="profile-prompt-close-btn"
          onClick={handleDismiss}
          aria-label={t('Skip for now')}
          title={t('Skip for now')}
        >
          <LuX size={20} />
        </button>

        {/* Modal Header */}
        <div className="profile-prompt-header">
          <div className="profile-prompt-badge">
            <LuShieldCheck size={16} />
            <span>{t('Welcome')}</span>
          </div>
          <h2 className="profile-prompt-title">{t('Complete Your Profile')}</h2>
          <p className="profile-prompt-subtitle">
            {t(
              'Help landlords and tenants connect with you faster by adding your phone number and location.'
            )}
          </p>
        </div>

        {error && <div className="profile-prompt-error">{error}</div>}

        {/* Profile Completion Form */}
        <form className="profile-prompt-form" onSubmit={handleSubmit}>
          {/* Non-Google users only: Name input */}
          {!isGoogle && (
            <div className="profile-prompt-field">
              <label htmlFor="prompt-name" className="profile-prompt-label">
                <LuUser size={15} />
                <span>{t('Full Name')}</span>
              </label>
              <input
                id="prompt-name"
                type="text"
                className="profile-prompt-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('Your Name')}
              />
            </div>
          )}

          {/* Phone Number Field */}
          <div className="profile-prompt-field">
            <label htmlFor="prompt-phone" className="profile-prompt-label">
              <LuPhone size={15} />
              <span>{t('Phone Number')}</span>
            </label>
            <div className="profile-prompt-phone-wrap">
              <span className="profile-prompt-phone-prefix">+251</span>
              <input
                id="prompt-phone"
                type="tel"
                inputMode="numeric"
                className="profile-prompt-input profile-prompt-phone-input"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))
                }
                placeholder={t('9-digit number')}
              />
            </div>
            <span className="profile-prompt-hint">
              {t('e.g. 911 234 567')}
            </span>
          </div>

          {/* Location Field using LocationSetter */}
          <div className="profile-prompt-field">
            <label className="profile-prompt-label">
              <LuMapPin size={15} />
              <span>{t('Your Location')}</span>
            </label>
            <LocationSetter
              value={locationDetails || user?.location || ''}
              onChange={setLocationDetails}
              showSummary={true}
            />
          </div>

          {/* Action Buttons: Save & Continue VS Skip */}
          <div className="profile-prompt-actions">
            <button
              type="button"
              className="profile-prompt-skip-btn"
              onClick={handleDismiss}
              disabled={isSubmitting}
            >
              {t('Skip for now')}
            </button>
            <button
              type="submit"
              className="profile-prompt-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? t('Saving...') : t('Save & Continue')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
