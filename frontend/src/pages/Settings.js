import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LuTrash2,
  LuShieldCheck,
  LuShieldAlert,
  LuUpload,
  LuExternalLink,
  LuMapPin,
} from 'react-icons/lu';
import { apiFetch, API_BASE_URL } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import Modal from '../components/Modal';
import LocationSetter from '../components/LocationSetter';
import BackToListings from '../components/BackToListings';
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
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [location, setLocation] = useState(
    user?.location || { region: '', zone: '', city: '', formatted: '' }
  );
  const [status, setStatus] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Verification state
  const [verification, setVerification] = useState(
    user?.verification || { status: 'unverified' }
  );
  const [isIdentityVerified, setIsIdentityVerified] = useState(
    Boolean(user?.isIdentityVerified)
  );
  const [docFile, setDocFile] = useState(null);
  const [docType, setDocType] = useState('kebele_id');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [docMessage, setDocMessage] = useState('');
  const [docError, setDocError] = useState('');

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const { t } = useI18n();

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setPhone(extractLocalPhone(user?.phone || ''));
    setBio(user?.bio || '');
    setAvatar(user?.avatar || '');
    setAvatarPreview(user?.avatar || '');
    setLocation(
      user?.location || { region: '', city: '', neighborhood: '', village: '', formatted: '' }
    );
    setVerification(user?.verification || { status: 'unverified' });
    setIsIdentityVerified(Boolean(user?.isIdentityVerified));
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
      bio: bio.trim(),
      avatar: avatar || '',
      location: location || { region: '', zone: '', city: '', formatted: '' },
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

  const handleUploadVerification = async (e) => {
    e.preventDefault();
    if (!docFile) {
      setDocError(t('Please select an ID document file to upload.'));
      return;
    }
    setIsUploadingDoc(true);
    setDocError('');
    setDocMessage('');

    try {
      const formData = new FormData();
      formData.append('document', docFile);
      formData.append('documentType', docType);

      const response = await fetch(`${API_BASE_URL}/users/verification`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || t('Failed to submit verification'));
      }

      setVerification(data.verification);
      setIsIdentityVerified(false);
      setDocFile(null);
      setDocMessage(t('ID document submitted successfully! Our admin team will review it.'));
      if (onUpdateUser && user) {
        onUpdateUser({ ...user, verification: data.verification, isIdentityVerified: false });
      }
    } catch (err) {
      setDocError(err.message);
    } finally {
      setIsUploadingDoc(false);
    }
  };

  if (!user) {
    return (
      <section className="settings-page">
        <BackToListings />
        <h2>{t('Settings')}</h2>
        <p>{t('Please log in to edit your profile settings.')}</p>
      </section>
    );
  }

  return (
    <section className="settings-page">
      <BackToListings />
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

        <label>
          {t('About You / Bio')}
          <textarea
            rows={3}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder={t('Tell renters or landlords a little bit about yourself...')}
            className="settings-bio-textarea"
          />
        </label>

        <div className="settings-location-field" id="location">
          <label className="settings-field-header-label">
            <LuMapPin size={16} />
            <span>{t('Your Location / Address')}</span>
          </label>
          <p className="settings-field-hint">
            {t(
              'Set your region, city/town, neighborhood, and village so neighbors and tenants know where you are located.'
            )}
          </p>
          <LocationSetter
            value={location}
            onChange={setLocation}
            showSummary={true}
          />
        </div>

        {status && <p className="settings-status">{status}</p>}

        <button type="submit" className="primary-btn" disabled={isUploadingAvatar}>
          {isUploadingAvatar ? t('Uploading...') : t('Save Changes')}
        </button>
      </form>

      {/* Identity & Landlord Verification Card */}
      <div className="settings-card verification-card">
        <div className="verification-card-header">
          <div
            className={`verification-badge-icon ${
              isIdentityVerified
                ? 'verified'
                : verification?.status === 'pending'
                ? 'pending'
                : verification?.status === 'rejected'
                ? 'rejected'
                : 'unverified'
            }`}
          >
            {isIdentityVerified ? (
              <LuShieldCheck size={26} />
            ) : (
              <LuShieldAlert size={26} />
            )}
          </div>
          <div>
            <h3>{t('Identity & Landlord Verification')}</h3>
            <p className="verification-card-desc">
              {t(
                'Get a green Verified Host badge on your listings and build trust with renters by submitting your identification.'
              )}
            </p>
          </div>
        </div>

        {isIdentityVerified ? (
          <div className="verification-status-banner verified">
            <LuShieldCheck size={22} />
            <div>
              <strong>{t('Verified Landlord')} 🛡️</strong>
              <p>
                {t(
                  'Your identity document has been approved by the AderaLink team. The verified badge is displayed on your listings and profile.'
                )}
              </p>
            </div>
          </div>
        ) : verification?.status === 'pending' ? (
          <div className="verification-status-banner pending">
            <span style={{ fontSize: '22px' }}>⏳</span>
            <div>
              <strong>{t('Verification Under Review')}</strong>
              <p>
                {t('Your document was submitted on')}{' '}
                {verification.submittedAt
                  ? new Date(verification.submittedAt).toLocaleDateString()
                  : ''}
                . {t('An administrator will review your application shortly.')}
              </p>
              {verification.documentUrl && (
                <a
                  href={verification.documentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="view-doc-link"
                >
                  <LuExternalLink size={14} />
                  <span>{t('View Submitted Document')}</span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <form
            className="verification-upload-form"
            onSubmit={handleUploadVerification}
          >
            {verification?.status === 'rejected' && (
              <div className="verification-status-banner rejected">
                <span style={{ fontSize: '22px' }}>❌</span>
                <div>
                  <strong>{t('Verification Declined')}</strong>
                  <p>
                    {verification.adminFeedback
                      ? `${t('Reason:')} ${verification.adminFeedback}`
                      : t(
                          'Your previous document could not be verified. Please upload a clearer copy.'
                        )}
                  </p>
                </div>
              </div>
            )}

            <div className="verification-form-grid">
              <label>
                {t('Document Type')}
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  disabled={isUploadingDoc}
                >
                  <option value="kebele_id">{t('Kebele ID')}</option>
                  <option value="passport">{t('Passport / National ID')}</option>
                  <option value="ownership_deed">
                    {t('Property Title Deed / Agreement')}
                  </option>
                </select>
              </label>

              <label>
                {t('Upload ID Photo or Scan')}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setDocFile(e.target.files?.[0])}
                  disabled={isUploadingDoc}
                  required
                />
              </label>
            </div>

            {docMessage && <p className="verification-success">{docMessage}</p>}
            {docError && <p className="verification-error">{docError}</p>}

            <button
              type="submit"
              className="primary-btn submit-verification-btn"
              disabled={isUploadingDoc || !docFile}
            >
              <LuUpload size={16} />
              <span>
                {isUploadingDoc
                  ? t('Submitting...')
                  : t('Submit for Verification')}
              </span>
            </button>
          </form>
        )}
      </div>

      {/* Danger Zone: Account Deletion */}
      <div className="settings-danger-card">
        <div className="settings-danger-header">
          <div className="settings-danger-icon">
            <LuTrash2 size={22} />
          </div>
          <div>
            <h3>{t('Delete Account')}</h3>
            <p className="settings-danger-desc">
              {t(
                'Permanently delete your profile, active property listings, saved bookmarks, and all personal data. This action is irreversible.'
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="danger-btn delete-account-btn"
          onClick={() => {
            setDeleteConfirmText('');
            setDeleteError('');
            setIsDeleteModalOpen(true);
          }}
        >
          {t('Delete My Account')}
        </button>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={isDeleteModalOpen}
        onClose={() => {
          if (!isDeleting) setIsDeleteModalOpen(false);
        }}
        title={t('Delete Account Permanently?')}
        size="compact"
      >
        <div className="delete-modal-content">
          <p className="delete-modal-warning">
            ⚠️ {t('Are you sure you want to delete your account?')}{' '}
            <strong>{user.email}</strong>
          </p>
          <p className="delete-modal-subtext">
            {t(
              'All your listings, bookmarks, and uploaded images will be permanently erased. Please type "DELETE" below to confirm.'
            )}
          </p>
          <input
            type="text"
            className="delete-confirm-input"
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder="DELETE"
            disabled={isDeleting}
            autoFocus
          />
          {deleteError && <p className="delete-error-text">{deleteError}</p>}
          <div className="delete-modal-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={isDeleting}
            >
              {t('Cancel')}
            </button>
            <button
              type="button"
              className="danger-btn"
              onClick={async () => {
                const confirmed = ['DELETE', 'ሰርዝ'].includes(deleteConfirmText.trim().toUpperCase());
                if (!confirmed) return;
                setIsDeleting(true);
                setDeleteError('');
                try {
                  await apiFetch('/users/profile', {
                    method: 'DELETE',
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  });
                  setIsDeleteModalOpen(false);
                  logout();
                  navigate('/');
                } catch (err) {
                  setDeleteError(err.message || t('Failed to delete account'));
                  setIsDeleting(false);
                }
              }}
              disabled={isDeleting || !['DELETE', 'ሰርዝ'].includes(deleteConfirmText.trim().toUpperCase())}
            >
              {isDeleting ? t('Deleting...') : t('Permanently Delete')}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
}

export default Settings;
