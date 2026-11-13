import { Link } from 'react-router-dom';
import { LuBookmark, LuBookmarkCheck, LuCamera, LuStar } from 'react-icons/lu';
import { useI18n } from '../i18n';
import { useBookmarks } from '../context/BookmarkContext';
import { getLocationLabel } from '../constants/locationOptions';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import './PropertyCard.css';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect width="400" height="260" fill="%23f1f5f9"/><path d="M200 70 L280 140 H250 V200 H150 V140 H120 Z" fill="%23cbd5e1"/><circle cx="200" cy="115" r="12" fill="%2394a3b8"/><rect x="180" y="155" width="40" height="45" fill="%2394a3b8"/></svg>';

function PropertyCard({
  property,
  onViewDetails,
  onRequireLogin,
  showBookmark = true,
  showAvailabilityToggle = false,
  onToggleAvailability = null,
  isTogglingAvailability = false,
}) {
  const { t, language } = useI18n();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  if (!property) return null;

  const rawImage =
    property.images?.[0] || property.image || property.imageUrl || '';
  const imageUrl = normalizeImageUrl(rawImage) || PLACEHOLDER_IMAGE;
  const bookmarked = isBookmarked(property._id);
  const canBookmark = showBookmark !== false;

  const handleViewDetails = (e) => {
    if (onViewDetails) {
      e.preventDefault();
      onViewDetails(property);
    }
  };

  const handleBookmarkClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await toggleBookmark(property._id);
    if (result?.requireAuth && onRequireLogin) {
      onRequireLogin(property._id);
    }
  };

  const handleAvailabilityToggleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleAvailability) {
      onToggleAvailability(property);
    }
  };

  return (
    <article className="property-card">
      <div className="property-image">
        <img
          src={imageUrl}
          alt={property.title}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            if (e.currentTarget.src === PLACEHOLDER_IMAGE) return;
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
        />
        {showAvailabilityToggle ? (
          <button
            type="button"
            className={`property-card-availability-toggle ${
              property.isAvailable !== false ? 'is-available' : 'is-unavailable'
            } ${isTogglingAvailability ? 'is-toggling' : ''}`}
            onClick={handleAvailabilityToggleClick}
            disabled={isTogglingAvailability}
            role="switch"
            aria-checked={property.isAvailable !== false}
            title={
              property.isAvailable !== false
                ? t('Click to mark as Unavailable')
                : t('Click to mark as Available')
            }
          >
            <span className="availability-toggle-switch">
              <span className="availability-toggle-thumb" />
            </span>
            <span className="availability-toggle-text">
              {property.isAvailable !== false ? t('Available') : t('Unavailable')}
            </span>
          </button>
        ) : (
          <span
            className={`property-badge ${
              property.isAvailable !== false ? 'available' : 'unavailable'
            }`}
          >
            {property.isAvailable !== false ? t('Available') : t('Unavailable')}
          </span>
        )}
        {property.category && (
          <span className="property-card-category-pill">
            {t(property.category) || property.category}
          </span>
        )}
        {Array.isArray(property.images) && property.images.length > 1 && (
          <span className="property-photos-count" title={`${property.images.length} photos`}>
            <LuCamera size={13} /> {property.images.length}
          </span>
        )}
        {canBookmark && (
          <button
            type="button"
            className={`property-bookmark-btn ${bookmarked ? 'is-bookmarked' : ''}`}
            onClick={handleBookmarkClick}
            aria-label={bookmarked ? t('Remove bookmark') : t('Bookmark property')}
            title={bookmarked ? t('Remove bookmark') : t('Bookmark property')}
          >
            {bookmarked ? <LuBookmarkCheck size={18} /> : <LuBookmark size={18} />}
          </button>
        )}
      </div>

      <div className="property-content">
        <h3 className="property-title">{property.title}</h3>
        <div className="property-card-subrow">
          <p className="property-location">
            {getLocationLabel(property.location, language)}
          </p>
          {property.averageRating > 0 && (
            <span className="property-card-rating" title={`${property.averageRating} average rating`}>
              <LuStar size={13} className="property-card-star" />
              <span>{property.averageRating.toFixed(1)}</span>
              <span className="property-card-reviews-count">({property.totalReviews || 0})</span>
            </span>
          )}
        </div>

        <div className="property-footer">
          <p className="property-price">
            {property.price ? property.price.toLocaleString() : '0'}{' '}
            <span>ETB / mo</span>
          </p>

          <Link
            to={`/property/${property._id}`}
            className="view-btn"
            onClick={handleViewDetails}
          >
            {t('View Details')} →
          </Link>
        </div>
      </div>
    </article>
  );
}

export default PropertyCard;
