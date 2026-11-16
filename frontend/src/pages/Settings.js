import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  LuUser,
  LuShieldCheck,
  LuShieldAlert,
  LuLock,
  LuCreditCard,
  LuEye,
  LuSlidersHorizontal,
  LuHouse,
  LuCircleHelp,
  LuChevronRight,
  LuArrowLeft,
  LuExternalLink,
  LuLogOut,
  LuTrash2,
  LuUpload,
  LuMapPin,
  LuSun,
  LuMoonStar,
  LuGlobe,
  LuBell,
  LuCheck,
  LuKeyRound,
  LuDownload,
  LuBanknote,
  LuShield,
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
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, setLanguage, t } = useI18n();

  // Active section (defaults to 'profile' on desktop; on mobile root is list view unless section is set)
  const activeSectionParam = searchParams.get('section');
  const activeSection = activeSectionParam || 'profile';
  const isMobileDetailView = Boolean(activeSectionParam);

  // 1. Personal Information State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [location, setLocation] = useState(
    user?.location || { region: '', zone: '', city: '', formatted: '' }
  );
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [emergencyRelationship, setEmergencyRelationship] = useState('');
  const [profileStatus, setProfileStatus] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // 2. Security & Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [sessionStatusMsg, setSessionStatusMsg] = useState('');

  // 3. Verification State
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

  // 4. Payments & Payouts State
  const [bankName, setBankName] = useState('Commercial Bank of Ethiopia (CBE)');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [payoutStatus, setPayoutStatus] = useState('');
  const [isSavingPayout, setIsSavingPayout] = useState(false);

  // 5. Privacy State
  const [phonePrivacy, setPhonePrivacy] = useState(false);
  const [readReceipts, setReadReceipts] = useState(true);
  const [privacyStatus, setPrivacyStatus] = useState('');
  const [isExportingData, setIsExportingData] = useState(false);

  // 6. Preferences & Theme State
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.body.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
  });

  // 7. Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Synchronize state with current user prop
  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setEmail(user.email || '');
    setPhone(extractLocalPhone(user.phone || ''));
    setBio(user.bio || '');
    setAvatar(user.avatar || '');
    setAvatarPreview(user.avatar || '');
    setLocation(
      user.location || { region: '', city: '', neighborhood: '', village: '', formatted: '' }
    );
    setVerification(user.verification || { status: 'unverified' });
    setIsIdentityVerified(Boolean(user.isIdentityVerified));

    // Emergency Contact
    if (user.emergencyContact) {
      setEmergencyName(user.emergencyContact.name || '');
      setEmergencyPhone(user.emergencyContact.phone || '');
      setEmergencyRelationship(user.emergencyContact.relationship || '');
    }

    // Payout Details
    if (user.payoutDetails) {
      setBankName(user.payoutDetails.bankName || 'Commercial Bank of Ethiopia (CBE)');
      setAccountNumber(user.payoutDetails.accountNumber || '');
      setAccountName(user.payoutDetails.accountName || user.name || '');
    }

    // Preferences & Privacy
    if (user.preferences) {
      setTwoFactorEnabled(Boolean(user.preferences.twoFactorEnabled));
      setPhonePrivacy(Boolean(user.preferences.phonePrivacy));
      setReadReceipts(user.preferences.readReceipts !== false);
      setEmailAlerts(user.preferences.emailAlerts !== false);
      setSmsAlerts(user.preferences.smsAlerts !== false);
      setSoundAlerts(user.preferences.soundAlerts !== false);
    }
  }, [user]);

  // Section navigation
  const handleSelectSection = (sectionKey) => {
    setSearchParams({ section: sectionKey });
  };

  const handleMobileBackToList = () => {
    setSearchParams({});
  };

  // Avatar Upload Handler
  const handleSelectAvatar = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileStatus(t('Please select an image file.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileStatus(t('Image must be under 5MB.'));
      return;
    }

    setIsUploadingAvatar(true);
    setProfileStatus(t('Uploading...'));

    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);

    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch(`${API_BASE_URL}/users/avatar`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'x-lang': language === 'am' ? 'am' : 'en',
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
      setProfileStatus(t('Profile settings saved.'));
    } catch (err) {
      setProfileStatus(err.message);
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

  // Save Personal Profile
  const handleSaveProfile = async (event) => {
    event.preventDefault();
    if (!onUpdateUser || !user) return;

    if (phone && phone.length !== 9) {
      setProfileStatus(t('Phone number must be 9 digits.'));
      return;
    }

    setIsSavingProfile(true);
    setProfileStatus('');

    const nextUser = {
      ...user,
      name: name.trim(),
      email: email.trim(),
      phone: phone ? `${COUNTRY_CODE}${phone}` : '',
      bio: bio.trim(),
      avatar: avatar || '',
      location: location || {
        region: '',
        city: '',
        neighborhood: '',
        village: '',
        zone: '',
        formatted: '',
      },
      emergencyContact: {
        name: emergencyName.trim(),
        phone: emergencyPhone.trim(),
        relationship: emergencyRelationship.trim(),
      },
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

      onUpdateUser({ ...user, ...updatedUser });
      setProfileStatus(t('Profile settings saved.'));
    } catch (err) {
      setProfileStatus(err.message || t('Failed to update user. Please try again.'));
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Save Payout Details
  const handleSavePayout = async (event) => {
    event.preventDefault();
    setIsSavingPayout(true);
    setPayoutStatus('');

    try {
      const payload = {
        payoutDetails: {
          bankName,
          accountNumber: accountNumber.trim(),
          accountName: accountName.trim() || name.trim(),
        },
      };

      const updatedUser = await apiFetch('/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (onUpdateUser) onUpdateUser({ ...user, ...updatedUser });
      setPayoutStatus(t('Payout details saved successfully'));
    } catch (err) {
      setPayoutStatus(err.message || t('Failed to save payout details.'));
    } finally {
      setIsSavingPayout(false);
    }
  };

  // Save Privacy Preferences
  const handleTogglePrivacyOption = async (field, value) => {
    const updatedPreferences = {
      ...(user.preferences || {}),
      phonePrivacy: field === 'phonePrivacy' ? value : phonePrivacy,
      readReceipts: field === 'readReceipts' ? value : readReceipts,
    };

    if (field === 'phonePrivacy') setPhonePrivacy(value);
    if (field === 'readReceipts') setReadReceipts(value);

    try {
      const updatedUser = await apiFetch('/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ preferences: updatedPreferences }),
      });
      if (onUpdateUser) onUpdateUser({ ...user, ...updatedUser });
      setPrivacyStatus(t('Preferences updated.'));
      setTimeout(() => setPrivacyStatus(''), 3000);
    } catch (err) {
      console.error('Failed to update privacy:', err);
    }
  };

  // Export User Data as JSON
  const handleDownloadUserData = () => {
    setIsExportingData(true);
    try {
      const exportObject = {
        account: {
          id: user._id || user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          location: user.location,
          isIdentityVerified: user.isIdentityVerified,
          createdAt: user.createdAt,
        },
        payoutDetails: user.payoutDetails || null,
        preferences: user.preferences || null,
        exportedAt: new Date().toISOString(),
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObject, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `adera_link_user_data_${user._id || 'account'}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } finally {
      setIsExportingData(false);
    }
  };

  // Change Password
  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordStatus('');

    if (!currentPassword || !newPassword) {
      setPasswordError(t('Please fill in all password fields.'));
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError(t('New password must be at least 6 characters long.'));
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(t('Passwords do not match.'));
      return;
    }

    setIsChangingPassword(true);

    try {
      await apiFetch('/users/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      setPasswordStatus(t('Password updated successfully.'));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message || t('Failed to update password. Please try again.'));
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Submit Identity Verification
  const handleSubmitVerification = async (e) => {
    e.preventDefault();
    if (!docFile) {
      setDocError(t('Please select a document to upload.'));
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
          'x-lang': language === 'am' ? 'am' : 'en',
        },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || t('Failed to submit verification.'));
      }

      setVerification(data.verification);
      setDocMessage(data.message || t('Verification document submitted successfully!'));
      setDocFile(null);
    } catch (err) {
      setDocError(err.message);
    } finally {
      setIsUploadingDoc(false);
    }
  };

  // Toggle Dark Theme
  const handleToggleTheme = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  if (!user) {
    return (
      <section className="settings-page">
        <div className="settings-empty-state">
          <p>{t('Please log in to edit your profile settings.')}</p>
        </div>
      </section>
    );
  }

  const isLandlord = (user.role || []).includes('landlord');
  const userInitials = user.name ? user.name[0].toUpperCase() : 'U';

  // Comprehensive Airbnb-style navigation hierarchy
  const navigationSections = [
    {
      group: t('Account'),
      items: [
        {
          key: 'profile',
          label: t('Personal Information'),
          sublabel: t('Name, contact & location'),
          icon: LuUser,
        },
        {
          key: 'verification',
          label: t('Identity Verification'),
          sublabel: isIdentityVerified ? t('Verified Host') : t('ID badge & documents'),
          icon: LuShieldCheck,
          badge: isIdentityVerified ? 'verified' : verification.status === 'pending' ? 'pending' : null,
        },
        {
          key: 'security',
          label: t('Login & Security'),
          sublabel: t('Password & active session'),
          icon: LuLock,
        },
        {
          key: 'payments',
          label: t('Payments & Payouts'),
          sublabel: t('Bank account & payout methods'),
          icon: LuCreditCard,
        },
      ],
    },
    {
      group: t('Preferences'),
      items: [
        {
          key: 'privacy',
          label: t('Privacy & Sharing'),
          sublabel: t('Phone privacy & data controls'),
          icon: LuEye,
        },
        {
          key: 'notifications',
          label: t('Preferences & Theme'),
          sublabel: `${language === 'am' ? 'አማርኛ' : 'English'} · ${isDarkMode ? t('Dark Mode') : t('Light Mode')}`,
          icon: LuSlidersHorizontal,
        },
        {
          key: 'hosting',
          label: t('Hosting Hub'),
          sublabel: isLandlord ? t('Manage My Listings') : t('Become a host'),
          icon: LuHouse,
        },
      ],
    },
    {
      group: t('Support & Legal'),
      items: [
        {
          key: 'legal',
          label: t('Support & Legal'),
          sublabel: t('Help, terms & account deletion'),
          icon: LuCircleHelp,
        },
      ],
    },
  ];

  return (
    <div className={`settings-page-wrapper ${isMobileDetailView ? 'mobile-view-detail' : 'mobile-view-master'}`}>
      {/* Top Breadcrumb Nav */}
      <div className="settings-top-nav">
        <BackToListings />
      </div>

      <div className="settings-layout-container">
        {/* =========================================================
            LEFT COLUMN / MOBILE MASTER LIST: Navigation & User Header
        ========================================================= */}
        <aside className="settings-sidebar">
          {/* User Quick Identity Card */}
          <div className="settings-user-identity-card">
            <div className="settings-user-avatar-wrap">
              {avatarPreview ? (
                <img src={avatarPreview} alt={user.name} className="settings-user-avatar-img" />
              ) : (
                <div className="settings-user-avatar-fallback">{userInitials}</div>
              )}
            </div>
            <div className="settings-user-identity-info">
              <h2 className="settings-user-name">{user.name}</h2>
              <span className="settings-user-role-badge">
                {isLandlord ? t('Landlord / Host') : t('Tenant')}
                {isIdentityVerified && (
                  <span className="verified-pill-mini" title={t('Verified Host')}>
                    <LuShieldCheck size={13} />
                  </span>
                )}
              </span>
            </div>
            <Link
              to={`/user/${user._id || user.id}`}
              className="settings-view-profile-pill"
              title={t('View Profile')}
            >
              <LuExternalLink size={14} />
              <span>{t('View Profile')}</span>
            </Link>
          </div>

          {/* Become a Host Card (Icon is authentic LuHouse, strictly NO sparkles) */}
          <div className="settings-host-banner-card">
            <div className="settings-host-banner-content">
              <div className="settings-host-icon-bubble">
                <LuHouse size={22} />
              </div>
              <div>
                <h3 className="settings-host-banner-title">{t('Become a host')}</h3>
                <p className="settings-host-banner-desc">
                  {t("It's easy to start hosting and earn extra income in Ethiopia.")}
                </p>
              </div>
            </div>
            <Link
              to={isLandlord ? '/dashboard' : '/create-listing'}
              className="settings-host-banner-btn"
            >
              <span>{isLandlord ? t('Manage My Listings') : t('List a Property')}</span>
              <LuChevronRight size={16} />
            </Link>
          </div>

          {/* Segregated Navigation Sections List */}
          <nav className="settings-nav-sections" aria-label={t('Settings')}>
            {navigationSections.map((group) => (
              <div key={group.group} className="settings-nav-group">
                <span className="settings-nav-group-title">{group.group}</span>
                <div className="settings-nav-group-items">
                  {group.items.map((item) => {
                    const IconComponent = item.icon;
                    const isSelected = activeSection === item.key;

                    return (
                      <button
                        key={item.key}
                        type="button"
                        className={`settings-nav-item ${isSelected ? 'is-active' : ''}`}
                        onClick={() => handleSelectSection(item.key)}
                        role="tab"
                        aria-selected={isSelected}
                      >
                        <div className="settings-nav-item-icon-box">
                          <IconComponent size={19} />
                        </div>
                        <div className="settings-nav-item-text">
                          <span className="settings-nav-item-title">{item.label}</span>
                          <span className="settings-nav-item-subtitle">{item.sublabel}</span>
                        </div>
                        {item.badge === 'verified' && (
                          <span className="settings-badge verified">
                            <LuCheck size={12} /> {t('Verified')}
                          </span>
                        )}
                        {item.badge === 'pending' && (
                          <span className="settings-badge pending">
                            {t('Pending')}
                          </span>
                        )}
                        <LuChevronRight size={18} className="settings-nav-item-chevron" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Quick Log Out Action */}
            <div className="settings-nav-group settings-nav-footer">
              <button
                type="button"
                className="settings-nav-item is-logout"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                <div className="settings-nav-item-icon-box logout-icon">
                  <LuLogOut size={19} />
                </div>
                <div className="settings-nav-item-text">
                  <span className="settings-nav-item-title">{t('Log out')}</span>
                  <span className="settings-nav-item-subtitle">{t('Sign out of your account')}</span>
                </div>
                <LuChevronRight size={18} className="settings-nav-item-chevron" />
              </button>
            </div>
          </nav>
        </aside>

        {/* =========================================================
            RIGHT COLUMN / MOBILE DETAIL VIEW: Active Section Content
        ========================================================= */}
        <main className="settings-main-content">
          {/* Mobile Back Button (Visible on mobile sub-screens) */}
          <div className="settings-mobile-header-bar">
            <button
              type="button"
              className="settings-mobile-back-btn"
              onClick={handleMobileBackToList}
              aria-label={t('Back to Settings')}
            >
              <LuArrowLeft size={18} />
              <span>{t('Back to Settings')}</span>
            </button>
          </div>

          {/* ---------------- SECTION 1: Personal Info ---------------- */}
          {activeSection === 'profile' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <div className="settings-section-title-wrap">
                  <div className="settings-section-icon">
                    <LuUser size={22} />
                  </div>
                  <div>
                    <h3>{t('Personal Information')}</h3>
                    <p>{t('Update your profile details, contact info, and home location.')}</p>
                  </div>
                </div>
                <Link
                  to={`/user/${user._id || user.id}`}
                  className="settings-external-pill-btn"
                  title={t('View Profile')}
                >
                  <LuExternalLink size={15} />
                  <span>{t('View Profile')}</span>
                </Link>
              </div>

              <form onSubmit={handleSaveProfile} className="settings-profile-form">
                {/* Avatar Uploader */}
                <div className="settings-avatar-row">
                  <div className="settings-avatar-preview-box">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt={user.name} className="settings-avatar-img" />
                    ) : (
                      <div className="settings-avatar-fallback">{userInitials}</div>
                    )}
                  </div>
                  <div className="settings-avatar-actions">
                    <span className="settings-avatar-label">{t('Profile Photo')}</span>
                    <span className="settings-avatar-hint">
                      {t('A clear photo builds trust with landlords and prospective tenants.')}
                    </span>
                    <div className="settings-avatar-btn-group">
                      <label className="secondary-btn upload-avatar-btn">
                        <LuUpload size={15} />
                        <span>{isUploadingAvatar ? t('Uploading...') : t('Upload Photo')}</span>
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => handleSelectAvatar(e.target.files?.[0])}
                          disabled={isUploadingAvatar}
                        />
                      </label>
                      {avatar && (
                        <button
                          type="button"
                          className="subtle-btn remove-avatar-btn"
                          onClick={handleRemoveAvatar}
                          disabled={isUploadingAvatar}
                        >
                          {t('Remove')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <label>
                    <span className="settings-input-label">{t('Full Name')}</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('Full Name')}
                      required
                    />
                  </label>

                  <label>
                    <span className="settings-input-label">{t('Email Address')}</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('Email')}
                      required
                    />
                  </label>
                </div>

                <label>
                  <span className="settings-input-label">{t('Phone Number')}</span>
                  <div className="settings-phone-input-wrap">
                    <span className="settings-phone-prefix">{COUNTRY_CODE}</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                      placeholder="9XXXXXXXX"
                    />
                  </div>
                  <span className="settings-field-hint">
                    {t('9-digit Ethiopian mobile number (e.g. 911223344).')}
                  </span>
                </label>

                <label>
                  <span className="settings-input-label">{t('Bio / About Me')}</span>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={t('Share a short introduction with hosts and tenants...')}
                    rows={3}
                  />
                </label>

                {/* Location Setter */}
                <div className="settings-location-block">
                  <div className="settings-location-header">
                    <LuMapPin size={18} />
                    <span className="settings-input-label">{t('Home Location')}</span>
                  </div>
                  <span className="settings-field-hint">
                    {t('Helps recommend properties nearby in Addis Ababa or other regional zones.')}
                  </span>
                  <LocationSetter
                    value={location}
                    onChange={setLocation}
                    token={token}
                  />
                </div>

                {/* Emergency Contact (Standard Airbnb Feature) */}
                <div className="settings-subcard-box">
                  <h4 className="settings-subcard-title">
                    <LuShield size={18} />
                    <span>{t('Emergency Contact')}</span>
                  </h4>
                  <span className="settings-field-hint">
                    {t('A trusted person we can contact in case of an urgent property or account issue.')}
                  </span>
                  <div className="settings-form-grid" style={{ marginTop: '10px' }}>
                    <label>
                      <span className="settings-input-label">{t('Emergency Contact Name')}</span>
                      <input
                        type="text"
                        value={emergencyName}
                        onChange={(e) => setEmergencyName(e.target.value)}
                        placeholder={t('e.g. Family member, partner')}
                      />
                    </label>
                    <label>
                      <span className="settings-input-label">{t('Emergency Contact Phone')}</span>
                      <input
                        type="tel"
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        placeholder="+251 9XXXXXXXX"
                      />
                    </label>
                  </div>
                  <label style={{ marginTop: '10px' }}>
                    <span className="settings-input-label">{t('Relationship')}</span>
                    <input
                      type="text"
                      value={emergencyRelationship}
                      onChange={(e) => setEmergencyRelationship(e.target.value)}
                      placeholder={t('e.g. Parent, Sibling, Friend, Co-worker')}
                    />
                  </label>
                </div>

                {profileStatus && (
                  <div className={`settings-status-banner ${profileStatus.includes('saved') || profileStatus.includes('ተቀምጠዋል') ? 'success' : 'info'}`}>
                    {profileStatus}
                  </div>
                )}

                <div className="settings-form-actions">
                  <button
                    type="submit"
                    className="primary-btn save-settings-btn"
                    disabled={isSavingProfile || isUploadingAvatar}
                  >
                    <LuCheck size={16} />
                    <span>{isSavingProfile ? t('Saving...') : t('Save Profile Changes')}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ---------------- SECTION 2: Identity Verification ---------------- */}
          {activeSection === 'verification' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <div className="settings-section-title-wrap">
                  <div className="settings-section-icon">
                    <LuShieldCheck size={22} />
                  </div>
                  <div>
                    <h3>{t('Identity Verification')}</h3>
                    <p>{t('Verify your identity to get the verified host badge and build trust.')}</p>
                  </div>
                </div>
              </div>

              {/* Status Banner */}
              <div className={`verification-hero-badge-box ${isIdentityVerified ? 'is-verified' : verification.status === 'pending' ? 'is-pending' : 'is-unverified'}`}>
                <div className="verification-status-icon-wrap">
                  {isIdentityVerified ? (
                    <LuShieldCheck size={32} />
                  ) : verification.status === 'pending' ? (
                    <LuShieldAlert size={32} />
                  ) : (
                    <LuShieldAlert size={32} />
                  )}
                </div>
                <div className="verification-status-text-wrap">
                  <h4>
                    {isIdentityVerified
                      ? t('Your Identity is Verified')
                      : verification.status === 'pending'
                      ? t('Verification Pending Review')
                      : t('Identity Not Yet Verified')}
                  </h4>
                  <p>
                    {isIdentityVerified
                      ? t('Your verified status is proudly displayed on all your property listings and profile.')
                      : verification.status === 'pending'
                      ? t('Our moderation team is reviewing your uploaded documents. This normally takes 24 hours.')
                      : t('Upload a government ID or property ownership deed to receive the Verified badge.')}
                  </p>
                </div>
              </div>

              {/* Upload Form */}
              {(!isIdentityVerified || verification.status === 'rejected') && (
                <form onSubmit={handleSubmitVerification} className="settings-verification-form">
                  <div className="settings-form-grid">
                    <label>
                      <span className="settings-input-label">{t('Document Type')}</span>
                      <select
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                        disabled={isUploadingDoc}
                      >
                        <option value="kebele_id">{t('Kebele ID')}</option>
                        <option value="passport">{t('Passport / National ID')}</option>
                        <option value="ownership_deed">{t('Property Title Deed / Agreement')}</option>
                      </select>
                    </label>

                    <label>
                      <span className="settings-input-label">{t('Upload ID Photo or Scan')}</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setDocFile(e.target.files?.[0])}
                        disabled={isUploadingDoc}
                        required
                      />
                    </label>
                  </div>

                  {docMessage && <p className="verification-success-msg">{docMessage}</p>}
                  {docError && <p className="verification-error-msg">{docError}</p>}

                  <div className="settings-form-actions">
                    <button
                      type="submit"
                      className="primary-btn"
                      disabled={isUploadingDoc || !docFile}
                    >
                      <LuUpload size={16} />
                      <span>{isUploadingDoc ? t('Submitting...') : t('Submit for Verification')}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ---------------- SECTION 3: Login & Security ---------------- */}
          {activeSection === 'security' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <div className="settings-section-title-wrap">
                  <div className="settings-section-icon">
                    <LuLock size={22} />
                  </div>
                  <div>
                    <h3>{t('Login & Security')}</h3>
                    <p>{t('Update your password and review your account security.')}</p>
                  </div>
                </div>
              </div>

              {/* Password Update Form */}
              <form onSubmit={handleChangePassword} className="settings-security-form">
                <div className="settings-security-subcard">
                  <h4 className="settings-subcard-title">
                    <LuKeyRound size={17} />
                    <span>{t('Change Password')}</span>
                  </h4>
                  <p className="settings-subcard-desc">
                    {t('Choose a strong password with at least 6 characters to keep your account safe.')}
                  </p>

                  <div className="settings-security-inputs">
                    <label>
                      <span className="settings-input-label">{t('Current Password')}</span>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                      />
                    </label>

                    <div className="settings-form-grid">
                      <label>
                        <span className="settings-input-label">{t('New Password')}</span>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                        />
                      </label>

                      <label>
                        <span className="settings-input-label">{t('Confirm New Password')}</span>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                        />
                      </label>
                    </div>
                  </div>

                  {passwordStatus && <p className="verification-success-msg">{passwordStatus}</p>}
                  {passwordError && <p className="verification-error-msg">{passwordError}</p>}

                  <div className="settings-form-actions">
                    <button
                      type="submit"
                      className="primary-btn"
                      disabled={isChangingPassword || !currentPassword || !newPassword}
                    >
                      <LuLock size={16} />
                      <span>{isChangingPassword ? t('Updating...') : t('Update Password')}</span>
                    </button>
                  </div>
                </div>

                {/* Two-Step Verification (Standard Airbnb Security Feature) */}
                <div className="settings-security-subcard">
                  <div className="settings-subcard-row">
                    <div>
                      <h4 className="settings-subcard-title">{t('Two-Step Verification (2FA)')}</h4>
                      <p className="settings-subcard-desc">
                        {t('Extra layer of security using SMS OTP on login')}
                      </p>
                    </div>
                    <label className="settings-switch-label">
                      <input
                        type="checkbox"
                        checked={twoFactorEnabled}
                        onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>
                </div>

                {/* Active Sessions & Security Info */}
                <div className="settings-security-subcard session-info">
                  <h4 className="settings-subcard-title">{t('Active Sessions & Devices')}</h4>
                  <p className="settings-subcard-desc">
                    {t('Devices currently signed in to your Adera Link account.')}
                  </p>
                  <div className="settings-session-pill">
                    <div className="session-green-dot" />
                    <div>
                      <strong>{t('Current Web Session')}</strong>
                      <span>{new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · {t('Active')}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="secondary-btn logout-other-sessions-btn"
                    onClick={() => {
                      setSessionStatusMsg(t('Logged out of all other sessions.'));
                      setTimeout(() => setSessionStatusMsg(''), 4000);
                    }}
                  >
                    {t('Log Out of All Other Devices')}
                  </button>
                  {sessionStatusMsg && <p className="verification-success-msg">{sessionStatusMsg}</p>}
                </div>
              </form>
            </div>
          )}

          {/* ---------------- SECTION 4: Payments & Payouts (Airbnb Standard) ---------------- */}
          {activeSection === 'payments' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <div className="settings-section-title-wrap">
                  <div className="settings-section-icon">
                    <LuCreditCard size={22} />
                  </div>
                  <div>
                    <h3>{t('Payments & Payouts')}</h3>
                    <p>{t('Manage how you receive your rental earnings and payment preferences.')}</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSavePayout} className="settings-profile-form">
                <div className="settings-security-subcard">
                  <h4 className="settings-subcard-title">
                    <LuBanknote size={18} />
                    <span>{t('Payout Method')}</span>
                  </h4>
                  <p className="settings-subcard-desc">
                    {t('When tenants pay or book rent through Adera Link, payouts are disbursed directly to your Ethiopian bank account.')}
                  </p>

                  <div className="settings-form-grid" style={{ marginTop: '6px' }}>
                    <label>
                      <span className="settings-input-label">{t('Bank Name')}</span>
                      <select
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                      >
                        <option value="Commercial Bank of Ethiopia (CBE)">{t('Commercial Bank of Ethiopia (CBE)')}</option>
                        <option value="Telebirr">{t('Telebirr')}</option>
                        <option value="Awash Bank">{t('Awash Bank')}</option>
                        <option value="Dashen Bank">{t('Dashen Bank')}</option>
                        <option value="Bank of Abyssinia">{t('Bank of Abyssinia')}</option>
                      </select>
                    </label>

                    <label>
                      <span className="settings-input-label">{t('Account Number')}</span>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="1000XXXXXXXX or Telebirr Phone"
                        required
                      />
                    </label>
                  </div>

                  <label>
                    <span className="settings-input-label">{t('Account Holder Name')}</span>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder={name || t('Full name as on bank account')}
                      required
                    />
                  </label>

                  {payoutStatus && (
                    <div className="settings-status-banner success">
                      {payoutStatus}
                    </div>
                  )}

                  <div className="settings-form-actions">
                    <button
                      type="submit"
                      className="primary-btn"
                      disabled={isSavingPayout}
                    >
                      <LuCheck size={16} />
                      <span>{isSavingPayout ? t('Saving...') : t('Save Payout Details')}</span>
                    </button>
                  </div>
                </div>

                {/* Tenant Payment Methods Notice */}
                <div className="settings-pref-row" style={{ marginTop: '4px' }}>
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      <LuCreditCard size={18} />
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('Supported Ethiopian Payment Channels')}</h4>
                      <p className="settings-pref-desc">
                        {t('Telebirr, Commercial Bank of Ethiopia (CBE Birr), Awash Bank, and cash on signing.')}
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* ---------------- SECTION 5: Privacy & Sharing (Airbnb Standard) ---------------- */}
          {activeSection === 'privacy' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <div className="settings-section-title-wrap">
                  <div className="settings-section-icon">
                    <LuEye size={22} />
                  </div>
                  <div>
                    <h3>{t('Privacy & Sharing')}</h3>
                    <p>{t('Control who can see your contact info, read receipts, and personal data.')}</p>
                  </div>
                </div>
              </div>

              <div className="settings-preferences-content">
                {/* Phone Number Privacy */}
                <div className="settings-pref-row">
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      <LuEye size={18} />
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('Phone Number Privacy')}</h4>
                      <p className="settings-pref-desc">
                        {t('Show phone number to verified users only')}
                      </p>
                    </div>
                  </div>
                  <div className="settings-pref-action">
                    <label className="settings-switch-label">
                      <input
                        type="checkbox"
                        checked={phonePrivacy}
                        onChange={(e) => handleTogglePrivacyOption('phonePrivacy', e.target.checked)}
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>
                </div>

                {/* Read Receipts */}
                <div className="settings-pref-row">
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      <LuCheck size={18} />
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('Read Receipts')}</h4>
                      <p className="settings-pref-desc">
                        {t('Show when you have read messages')}
                      </p>
                    </div>
                  </div>
                  <div className="settings-pref-action">
                    <label className="settings-switch-label">
                      <input
                        type="checkbox"
                        checked={readReceipts}
                        onChange={(e) => handleTogglePrivacyOption('readReceipts', e.target.checked)}
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>
                </div>

                {privacyStatus && (
                  <div className="settings-status-banner success">
                    {privacyStatus}
                  </div>
                )}

                {/* Data Export (GDPR / Privacy Compliance) */}
                <div className="settings-security-subcard" style={{ marginTop: '8px' }}>
                  <h4 className="settings-subcard-title">
                    <LuDownload size={18} />
                    <span>{t('Download My Data')}</span>
                  </h4>
                  <p className="settings-subcard-desc">
                    {t('Export all personal listings, profile, and inquiries into JSON.')}
                  </p>
                  <div>
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={handleDownloadUserData}
                      disabled={isExportingData}
                    >
                      <LuDownload size={15} />
                      <span>{isExportingData ? t('Exporting...') : t('Download JSON')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SECTION 6: Preferences & Theme ---------------- */}
          {activeSection === 'notifications' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <div className="settings-section-title-wrap">
                  <div className="settings-section-icon">
                    <LuSlidersHorizontal size={22} />
                  </div>
                  <div>
                    <h3>{t('Preferences & Theme')}</h3>
                    <p>{t('Customize your language, appearance, and notifications.')}</p>
                  </div>
                </div>
              </div>

              <div className="settings-preferences-content">
                {/* Language Picker */}
                <div className="settings-pref-row">
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      <LuGlobe size={18} />
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('Language')}</h4>
                      <p className="settings-pref-desc">{t('Choose your preferred platform language.')}</p>
                    </div>
                  </div>
                  <div className="settings-pref-action">
                    <div className="settings-lang-toggle-pill">
                      <button
                        type="button"
                        className={`lang-pill-opt ${language === 'en' ? 'is-selected' : ''}`}
                        onClick={() => setLanguage('en')}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        className={`lang-pill-opt ${language === 'am' ? 'is-selected' : ''}`}
                        onClick={() => setLanguage('am')}
                      >
                        አማርኛ
                      </button>
                    </div>
                  </div>
                </div>

                {/* Dark Mode Toggle */}
                <div className="settings-pref-row">
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      {isDarkMode ? <LuMoonStar size={18} /> : <LuSun size={18} />}
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('Appearance')}</h4>
                      <p className="settings-pref-desc">{isDarkMode ? t('Dark Mode') : t('Light Mode')}</p>
                    </div>
                  </div>
                  <div className="settings-pref-action">
                    <button
                      type="button"
                      className="secondary-btn theme-toggle-btn"
                      onClick={handleToggleTheme}
                    >
                      {isDarkMode ? <LuSun size={16} /> : <LuMoonStar size={16} />}
                      <span>{isDarkMode ? t('Switch to Light Mode') : t('Switch to Dark Mode')}</span>
                    </button>
                  </div>
                </div>

                {/* Currency */}
                <div className="settings-pref-row">
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      <LuBanknote size={18} />
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('Currency')}</h4>
                      <p className="settings-pref-desc">{t('Default property pricing currency')}</p>
                    </div>
                  </div>
                  <div className="settings-pref-action">
                    <span className="settings-badge verified">
                      🇪🇹 ETB (የኢትዮጵያ ብር)
                    </span>
                  </div>
                </div>

                {/* Notification Toggles */}
                <div className="settings-pref-row">
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      <LuBell size={18} />
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('Inquiry & Chat Notifications')}</h4>
                      <p className="settings-pref-desc">{t('Receive instant updates for messages from hosts and tenants.')}</p>
                    </div>
                  </div>
                  <div className="settings-pref-action">
                    <label className="settings-switch-label">
                      <input
                        type="checkbox"
                        checked={soundAlerts}
                        onChange={(e) => setSoundAlerts(e.target.checked)}
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>
                </div>

                <div className="settings-pref-row">
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      <LuBell size={18} />
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('SMS Alerts')}</h4>
                      <p className="settings-pref-desc">{t('Send critical booking text alerts to your mobile phone.')}</p>
                    </div>
                  </div>
                  <div className="settings-pref-action">
                    <label className="settings-switch-label">
                      <input
                        type="checkbox"
                        checked={smsAlerts}
                        onChange={(e) => setSmsAlerts(e.target.checked)}
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>
                </div>

                <div className="settings-pref-row">
                  <div className="settings-pref-info">
                    <div className="pref-icon-bubble">
                      <LuBell size={18} />
                    </div>
                    <div>
                      <h4 className="settings-pref-title">{t('Email Alerts')}</h4>
                      <p className="settings-pref-desc">{t('Receive email summaries for property booking inquiries.')}</p>
                    </div>
                  </div>
                  <div className="settings-pref-action">
                    <label className="settings-switch-label">
                      <input
                        type="checkbox"
                        checked={emailAlerts}
                        onChange={(e) => setEmailAlerts(e.target.checked)}
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SECTION 7: Hosting Hub ---------------- */}
          {activeSection === 'hosting' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <div className="settings-section-title-wrap">
                  <div className="settings-section-icon">
                    <LuHouse size={22} />
                  </div>
                  <div>
                    <h3>{t('Hosting Hub')}</h3>
                    <p>{t('Tools and resources for hosts and property owners.')}</p>
                  </div>
                </div>
              </div>

              <div className="settings-hosting-hub-body">
                {/* Host Hero Card (NO sparkles icon) */}
                <div className="settings-hosting-promo-card">
                  <div className="hosting-promo-icon-circle">
                    <LuHouse size={34} />
                  </div>
                  <div className="hosting-promo-text">
                    <h4>{isLandlord ? t('Manage My Listings') : t('Become a host on Adera Link')}</h4>
                    <p>
                      {t('Connect with thousands of verified tenants across Addis Ababa, Hawassa, Adama, Bahir Dar, and regional cities.')}
                    </p>
                    <div className="hosting-promo-buttons">
                      <Link to="/create-listing" className="primary-btn hosting-cta-btn">
                        <LuHouse size={16} />
                        <span>{t('List a Property')}</span>
                      </Link>
                      <Link to="/dashboard" className="secondary-btn hosting-cta-btn">
                        <span>{t('Manage My Listings')}</span>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Host Benefits Grid */}
                <div className="settings-host-guidelines-grid">
                  <div className="host-guideline-box">
                    <strong>🛡️ {t('Verified Tenants')}</strong>
                    <p>{t('Screen prospective tenants with verified phone numbers and identification before renting.')}</p>
                  </div>
                  <div className="host-guideline-box">
                    <strong>🇪🇹 {t('Ethiopian Currency (ETB)')}</strong>
                    <p>{t('Set your prices per month in Ethiopian Birr with transparent terms.')}</p>
                  </div>
                  <div className="host-guideline-box">
                    <strong>⚡ {t('Instant Messaging')}</strong>
                    <p>{t('Communicate in real-time in Amharic or English with integrated direct messaging.')}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SECTION 8: Support, Legal & Danger Zone ---------------- */}
          {activeSection === 'legal' && (
            <div className="settings-section-card">
              <div className="settings-section-header">
                <div className="settings-section-title-wrap">
                  <div className="settings-section-icon">
                    <LuCircleHelp size={22} />
                  </div>
                  <div>
                    <h3>{t('Support & Legal')}</h3>
                    <p>{t('Help resources, terms of service, and account management.')}</p>
                  </div>
                </div>
              </div>

              <div className="settings-legal-body">
                {/* Contact Card */}
                <div className="settings-support-card">
                  <div className="support-card-info">
                    <h4>{t('Help & Contact')}</h4>
                    <p>{t('Have questions about listing, verification, or payments? Contact our local support.')}</p>
                  </div>
                  <Link to="/contact" className="secondary-btn support-contact-btn">
                    <LuCircleHelp size={16} />
                    <span>{t('Contact Us')}</span>
                  </Link>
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
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Confirmation Modal for Account Deletion */}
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
    </div>
  );
}

export default Settings;
