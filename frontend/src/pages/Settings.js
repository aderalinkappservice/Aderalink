import { useEffect, useState } from 'react';
import { apiFetch, API_BASE_URL } from '../api';
import { useI18n } from '../i18n';
import './Settings.css';

const COUNTRY_CODE = '+251';

function extractLocalPhone(phoneValue) {
  if (!phoneValue) return '';
  const digits = phoneValue.replace(/\D/g, '');
  if (digits.startsWith('251')) {
    return digits.slice(3, 12);
  }
  if (digits.length > 9) {
    return digits.slice(-9);
  }
  return digits;
}

function Settings({ user, token, onUpdateUser }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [status, setStatus] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setPhone(extractLocalPhone(user?.phone || ''));
    setAvatar(user?.avatar || '');
    setAvatarPreview(user?.avatar || '');
  }, [user]);

  const handleSelectAvatar = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatus(t('Please select an image file.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setStatus(t('Image must be under 5MB.'));
      return;
    }

    setIsUploadingAvatar(true);
    setStatus(t('Uploading...'));

    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);

    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch(`${API_BASE_URL}/users/avatar`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'x-lang': localStorage.getItem('lang') === 'am' ? 'am' : 'en',
        },
        body: formData,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || t('Failed to upload avatar'));
      }

      setAvatar(data.url);
      setAvatarPreview(data.url);
      if (onUpdateUser && user) {
        onUpdateUser({ ...user, avatar: data.url });
      }
      setStatus(t('Profile settings saved.'));
    } catch (err) {
      setStatus(err.message);
      setAvatarPreview(user?.avatar || '');
    } finally {
      setIsUploadingAvatar(false);
      URL.revokeObjectURL(localPreview);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    setAvatarPreview('');
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!onUpdateUser || !user) return;

    if (phone && phone.length !== 9) {
      setStatus(t('Phone number must be 9 digits.'));
      return;
    }

    const nextUser = {
      ...user,
      name: name.trim(),
      email: email.trim(),
      phone: phone ? `${COUNTRY_CODE}${phone}` : '',
      avatar: avatar || '',
    };
    try {
      const updatedUser = await apiFetch('/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextUser),
      });
      onUpdateUser(updatedUser);
      setStatus(t('Profile settings saved.'));
    } catch (err) {
      setStatus(err.message);
    }
  };

  if (!user) {
    return (
      <section className="settings-page">
        <h2>{t('Settings')}</h2>
        <p>{t('Please log in to edit your profile settings.')}</p>
      </section>
    );
  }

  return (
    <section className="settings-page">
      <header className="settings-header">
        <h2>{t('Profile Settings')}</h2>
        <p>{t('Update your profile details and profile photo.')}</p>
      </header>

      <form className="settings-form" onSubmit={handleSave}>
        <div className="settings-avatar">
          <div className="avatar-preview">
            {avatarPreview ? (
              <img src={avatarPreview} alt={t('Profile')} />
            ) : (
              <div className="avatar-placeholder">{t('No photo')}</div>
            )}
          </div>
          <div className="avatar-actions">
            <label className="secondary-btn">
              {t('Upload Photo')}
              <input
                type="file"
                accept="image/*"
                onChange={(event) => handleSelectAvatar(event.target.files?.[0])}
              />
            </label>
            <button
              type="button"
              className="text-btn"
              onClick={handleRemoveAvatar}
            >
              {t('Remove')}
            </button>
          </div>
        </div>

        <label>
          {t('Full Name')}
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label>
          {t('Email')}
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label>
          {t('Phone')}
          <div className="phone-input">
            <span className="phone-prefix">{COUNTRY_CODE}</span>
            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={9}
              placeholder={t('9-digit number')}
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, '').slice(0, 9))
              }
            />
          </div>
        </label>

        {status && <p className="settings-status">{status}</p>}

        <button type="submit" className="primary-btn" disabled={isUploadingAvatar}>
          {isUploadingAvatar ? t('Uploading...') : t('Save Changes')}
        </button>
      </form>
    </section>
  );
}

export default Settings;
