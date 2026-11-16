import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  LuShieldCheck,
  LuPhone,
  LuMail,
  LuCalendar,
  LuHouse,
  LuUser,
  LuMessageSquare,
  LuMapPin,
  LuPencil,
} from 'react-icons/lu';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import BackToListings from '../components/BackToListings';
import PropertyCard from '../components/PropertyCard';
import StarRating from '../components/StarRating';
import ReviewsSection from '../components/ReviewsSection';
import './UserProfile.css';

export default function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { t } = useI18n();

  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await apiFetch(`/users/${id}/public`);
      setProfileData(data);
    } catch (err) {
      setError(err.message || t('Failed to load profile'));
    } finally {
      setIsLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (isLoading) {
    return (
      <div className="user-profile-page">
        <div className="user-profile-loading">
          <p>{t('Loading profile...')}</p>
        </div>
      </div>
    );
  }

  if (error || !profileData?.user) {
    return (
      <div className="user-profile-page">
        <div className="user-profile-error">
          <p>{error || t('User not found.')}</p>
          <BackToListings label={t('Back to Explore')} to="/" />
        </div>
      </div>
    );
  }

  const { user, properties } = profileData;
  const isLandlord =
    (user.role || []).includes('landlord') ||
    (Array.isArray(properties) && properties.length > 0);
  const isSelf = Boolean(
    currentUser &&
      (String(currentUser._id || currentUser.id) === String(user._id))
  );
  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
      })
    : '';

  return (
    <div className="user-profile-page">
      <div className="user-profile-nav">
        <BackToListings label={t('Back to Explore')} to="/" />
      </div>

      <header className="user-profile-hero">
        {isSelf && (
          <Link
            to="/settings?section=profile"
            className="user-profile-edit-btn"
            title={t('Edit Profile')}
            aria-label={t('Edit Profile')}
          >
            <LuPencil size={15} />
            <span>{t('Edit Profile')}</span>
          </Link>
        )}

        <div className="user-profile-avatar-wrapper">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="user-profile-avatar-img"
            />
          ) : (
            <div className="user-profile-avatar-fallback">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>
          )}
        </div>

        <div className="user-profile-info">
          <div className="user-profile-title-row">
            <h2>{user.name}</h2>
            {user.isIdentityVerified && (
              <span className="verified-badge-pill" title={t('Identity Verified Landlord')}>
                <LuShieldCheck size={16} />
                <span>{t('Verified Host')}</span>
              </span>
            )}
          </div>

          <div className="user-profile-meta-tags">
            <span className="user-role-tag">
              <LuUser size={14} />
              <span>{isLandlord ? t('Landlord / Host') : t('Tenant')}</span>
            </span>

            {user.location && (user.location.formatted || user.location.city || user.location.region) ? (
              <span className="user-location-tag" title={t('Location')}>
                <LuMapPin size={14} />
                <span>
                  {user.location.formatted ||
                    [user.location.city, user.location.zone, user.location.region]
                      .filter(Boolean)
                      .join(', ')}
                </span>
                {isSelf && (
                  <Link to="/settings" className="user-location-edit-link" title={t('Edit Location')}>
                    ({t('Edit')})
                  </Link>
                )}
              </span>
            ) : isSelf ? (
              <Link to="/settings" className="user-location-add-tag" title={t('Set Location')}>
                <LuMapPin size={14} />
                <span>+ {t('Add Location')}</span>
              </Link>
            ) : null}

            {joinedDate && (
              <span className="user-joined-tag">
                <LuCalendar size={14} />
                <span>
                  {t('Joined')} {joinedDate}
                </span>
              </span>
            )}

            {user.averageRating > 0 && (
              <span className="user-rating-tag">
                <StarRating
                  value={user.averageRating}
                  size={14}
                  showValue
                  totalReviews={user.totalReviews}
                />
              </span>
            )}
          </div>

          {user.bio ? (
            <p className="user-profile-bio">{user.bio}</p>
          ) : (
            <p className="user-profile-bio muted">
              {t('No bio provided yet.')}
            </p>
          )}

          <div className="user-profile-contact-actions">
            {!isSelf && (
              <Link
                to={`/messages?user=${user._id}`}
                className="primary-btn contact-action-btn"
                style={{ textDecoration: 'none' }}
              >
                <LuMessageSquare size={16} />
                <span>{t('Send Message')}</span>
              </Link>
            )}

            {user.phone && (
              <a href={`tel:${user.phone}`} className="secondary-btn contact-action-btn">
                <LuPhone size={16} />
                <span>{t('Call')} ({user.phone})</span>
              </a>
            )}

            {user.email && (
              <a href={`mailto:${user.email}`} className="secondary-btn contact-action-btn">
                <LuMail size={16} />
                <span>{t('Email')}</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* User's Properties Section */}
      <section className="user-profile-listings-section">
        <div className="user-profile-listings-header">
          <div className="section-title-wrap">
            <LuHouse size={22} />
            <h3>
              {isLandlord
                ? `${t('Listings by')} ${user.name}`
                : t('Active Listings')}
            </h3>
          </div>
          <span className="listings-count-badge">
            {properties.length} {t('properties')}
          </span>
        </div>

        {properties.length > 0 ? (
          <div className="properties-grid">
            {properties.map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
                onViewDetails={(prop) =>
                  navigate(`/property/${prop._id}`, {
                    state: { from: `/user/${user._id}` },
                  })
                }
              />
            ))}
          </div>
        ) : (
          <div className="user-empty-listings">
            <p>{t('This host currently has no active property listings.')}</p>
          </div>
        )}
      </section>

      {/* Landlord / User Reviews Section */}
      <section className="user-profile-reviews-section">
        <ReviewsSection
          targetUserId={user._id}
          isOwner={currentUser && String(currentUser._id) === String(user._id)}
        />
      </section>
    </div>
  );
}

