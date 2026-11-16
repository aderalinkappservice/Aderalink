import { useEffect, useState, useMemo } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  LuBookmark,
  LuBookmarkCheck,
  LuMapPin,
  LuCalendar,
  LuExternalLink,
  LuLock,
} from 'react-icons/lu';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../context/BookmarkContext';
import { getLocationLabel } from '../constants/locationOptions';
import MapPicker from '../components/MapPicker';
import PropertyGallery from '../components/PropertyGallery';
import ReviewsSection from '../components/ReviewsSection';
import BackToListings from '../components/BackToListings';
import './PropertyDetails.css';

function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { t, language } = useI18n();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const location = useLocation();
  const navigate = useNavigate();

  // Contextual back navigation: automatically returns to the origin page (e.g. My Properties, Bookmarks, Search, Admin)
  const backNavigation = useMemo(() => {
    const stateFrom = location.state?.from;
    let sessionFrom = '';
    try {
      sessionFrom = sessionStorage.getItem('aderalink_last_route') || '';
    } catch {
      sessionFrom = '';
    }

    const effectiveFrom = stateFrom || sessionFrom || '';

    if (effectiveFrom.startsWith('/dashboard')) {
      return {
        to: '/dashboard',
        label: t('Back to my properties'),
      };
    }
    if (effectiveFrom.startsWith('/bookmarks')) {
      return {
        to: '/bookmarks',
        label: t('Back to bookmarks'),
      };
    }
    if (effectiveFrom.startsWith('/messages')) {
      return {
        to: '/messages',
        label: t('Back to messages'),
      };
    }
    if (
      effectiveFrom.startsWith('/profile') ||
      effectiveFrom.startsWith('/user-profile') ||
      effectiveFrom.startsWith('/user/')
    ) {
      return {
        to: effectiveFrom || '/profile',
        label: t('Back to profile'),
      };
    }
    if (effectiveFrom.startsWith('/admin')) {
      return {
        to: effectiveFrom,
        label: t('Back to admin dashboard'),
      };
    }
    if (effectiveFrom.startsWith('/properties') || effectiveFrom.includes('search')) {
      return {
        to: effectiveFrom,
        label: t('Back to search results'),
      };
    }

    return {
      to: '/',
      label: t('Back to Explore'),
    };
  }, [location.state, t]);

  const handleBackClick = (e) => {
    // If browser history has a previous page within our app, navigate back naturally to preserve scroll position
    if (window.history.state && window.history.state.idx > 0) {
      e.preventDefault();
      navigate(-1);
    }
  };

  const isOwner = Boolean(
    user && (
      (property?.owner?._id && String(property.owner._id) === String(user._id)) ||
      (property?.owner && String(property.owner) === String(user._id))
    )
  );

  const formattedCreatedDate = property?.createdAt
    ? new Date(property.createdAt).toLocaleDateString(
        language === 'am' ? 'am-ET' : 'en-US',
        { year: 'numeric', month: 'short', day: 'numeric' }
      )
    : '';

  const hasCoordinates = Boolean(
    property?.coordinates &&
    property.coordinates.lat != null &&
    property.coordinates.lng != null &&
    !isNaN(Number(property.coordinates.lat)) &&
    !isNaN(Number(property.coordinates.lng))
  );

  const googleMapsUrl = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${property.coordinates.lat},${property.coordinates.lng}`
    : null;

  useEffect(() => {
    let isMounted = true;
    const loadProperty = async () => {
      try {
        setError('');
        setIsLoading(true);
        const data = await apiFetch(`/properties/${id}`);
        if (isMounted) setProperty(data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadProperty();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <section className="property-details">
        <p>{t('Loading property...')}</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="property-details">
        <p className="property-details-error">{error}</p>
        <BackToListings
          to={backNavigation.to}
          label={backNavigation.label}
          onClick={handleBackClick}
        />
      </section>
    );
  }

  if (!property) {
    return (
      <section className="property-details">
        <p>{t('Property not found.')}</p>
        <BackToListings
          to={backNavigation.to}
          label={backNavigation.label}
          onClick={handleBackClick}
        />
      </section>
    );
  }

  return (
    <section className="property-details">
      <div className="property-details-header">
        <div>
          <BackToListings
            to={backNavigation.to}
            label={backNavigation.label}
            onClick={handleBackClick}
          />
          <h2>{property.title}</h2>
          <div className="property-header-meta">
            <span className="property-location">
              <LuMapPin size={15} />
              <span>{getLocationLabel(property.location, language)}</span>
            </span>
            {property.category && (
              <span className="property-category-tag">
                {t(property.category) || property.category}
              </span>
            )}
            {formattedCreatedDate && (
              <span className="property-date-meta">
                <LuCalendar size={14} />
                <span>{t('Added on')} {formattedCreatedDate}</span>
              </span>
            )}
          </div>
        </div>
        <div className="property-header-actions">
          {!isOwner && (
            <button
              type="button"
              className={`details-bookmark-btn ${isBookmarked(property._id) ? 'is-bookmarked' : ''}`}
              onClick={() => toggleBookmark(property._id)}
              aria-label={isBookmarked(property._id) ? t('Remove bookmark') : t('Bookmark property')}
              title={isBookmarked(property._id) ? t('Remove bookmark') : t('Bookmark property')}
            >
              {isBookmarked(property._id) ? <LuBookmarkCheck size={18} /> : <LuBookmark size={18} />}
              <span>{isBookmarked(property._id) ? t('Saved') : t('Save')}</span>
            </button>
          )}
          <div className="price-pill">
            {property.price ? property.price.toLocaleString() : '0'} ETB / month
          </div>
        </div>
      </div>

      <div className="property-details-grid">
        <div className="property-image-panel">
          <PropertyGallery
            images={
              Array.isArray(property.images) && property.images.length > 0
                ? property.images
                : property.image
                ? [property.image]
                : property.imageUrl
                ? [property.imageUrl]
                : []
            }
            title={property.title}
            category={property.category}
          />
          <div className="property-meta">
            <span className={`status-pill ${property.isAvailable !== false ? 'is-available' : 'is-unavailable'}`}>
              {property.isAvailable !== false ? `● ${t('Available')}` : `○ ${t('Unavailable')}`}
            </span>
            {formattedCreatedDate && (
              <span className="property-date-tag">
                <LuCalendar size={13} />
                <span>{t('Listed on')} {formattedCreatedDate}</span>
              </span>
            )}
          </div>

          {property.owner && (
            <div className="host-card">
              <div className="host-header">
                <Link to={`/user/${property.owner._id}`} className="host-link">
                  <div className="host-avatar">
                    {property.owner.avatar ? (
                      <img
                        src={property.owner.avatar}
                        alt={property.owner.name}
                        loading="lazy"
                        decoding="async"
                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      property.owner.name ? property.owner.name[0].toUpperCase() : 'H'
                    )}
                  </div>
                </Link>
                <div className="host-info">
                  <Link to={`/user/${property.owner._id}`} className="host-name-link" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <h4 style={{ margin: '0 0 4px' }}>{property.owner.name}</h4>
                  </Link>
                  {property.owner.isIdentityVerified ? (
                    <span className="host-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      🛡️ {t('Verified Host')}
                    </span>
                  ) : (
                    <span className="host-badge" style={{ background: 'var(--bg-surface-subtle)', color: 'var(--text-secondary)' }}>
                      {t('Landlord / Host')}
                    </span>
                  )}
                </div>
              </div>

              <div className="host-profile-link-wrap">
                <Link
                  to={`/user/${property.owner._id}`}
                  className="secondary-btn host-profile-btn"
                >
                  {t('View Host Profile & Listings')} →
                </Link>
              </div>

              <div className="host-actions">
                {user ? (
                  <>
                    {!isOwner && (
                      <Link
                        to={`/messages?user=${property.owner._id}&property=${property._id}`}
                        className="primary-btn chat-host-btn"
                      >
                        💬 {t('Chat with Host')}
                      </Link>
                    )}
                    {property.owner.phone && (
                      <a
                        href={`tel:${property.owner.phone}`}
                        className="secondary-btn call-host-btn"
                      >
                        📞 {t('Call Owner')} ({property.owner.phone})
                      </a>
                    )}
                    {property.owner.email && (
                      <a
                        href={`mailto:${property.owner.email}`}
                        className="secondary-btn email-host-btn"
                      >
                        ✉️ {property.owner.email}
                      </a>
                    )}
                  </>
                ) : (
                  <div className="host-guest-lock">
                    <div className="host-guest-lock-header">
                      <LuLock size={15} />
                      <strong>{t('Contact & In-App Chat')}</strong>
                    </div>
                    <p className="host-guest-lock-desc">
                      {t('Sign in to view host phone number, email address, and chat directly.')}
                    </p>
                    <Link
                      to="/login"
                      state={{ from: `/property/${property._id}` }}
                      className="primary-btn host-signin-prompt-btn"
                    >
                      {t('Sign in to Contact Host')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="property-info-panel">
          <div className="property-description-block">
            <h3>{t('Description')}</h3>
            <p className="property-description-text">{property.description}</p>
          </div>
          <div className="property-map-block">
            <div className="property-map-header">
              <h3>{t('Map Preview')}</h3>
              {user && googleMapsUrl && (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="open-in-maps-btn"
                  title={t('Open location in Google Maps')}
                >
                  <LuMapPin size={14} />
                  <span>{t('Open in Maps')}</span>
                  <LuExternalLink size={13} />
                </a>
              )}
            </div>
            {user ? (
              hasCoordinates ? (
                <MapPicker value={property.coordinates} readOnly height={200} />
              ) : (
                <p className="property-details-muted">
                  {t('No coordinates available for this listing.')}
                </p>
              )
            ) : (
              <div className="property-map-guest-lock">
                <div className="map-lock-card">
                  <div className="map-lock-icon">
                    <LuLock size={22} />
                  </div>
                  <h4>{t('Exact Map Location Protected')}</h4>
                  <p>
                    {t('Sign in to view precise coordinates, interactive map, and directions.')}
                  </p>
                  <Link
                    to="/login"
                    state={{ from: `/property/${property._id}` }}
                    className="secondary-btn map-signin-prompt-btn"
                  >
                    {t('Sign in to View Map')}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ReviewsSection propertyId={property._id} isOwner={isOwner} />
    </section>
  );
}

export default PropertyDetails;
