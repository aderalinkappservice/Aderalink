import { Link, useLocation } from 'react-router-dom';
import { LuBookmark, LuBookmarkCheck, LuCamera, LuStar } from 'react-icons/lu';
import { useI18n } from '../i18n';
import { useBookmarks } from '../context/BookmarkContext';
import { getLocationLabel } from '../constants/locationOptions';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import getPropertyPlaceholder from '../utils/propertyPlaceholders';
import './PropertyCard.css';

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
  const location = useLocation();
  if (!property) return null;

  const placeholderImg = getPropertyPlaceholder(property.category, property.title);
  const rawImage =
    property.images?.[0] || property.image || property.imageUrl || '';
  const imageUrl = normalizeImageUrl(rawImage) || placeholderImg;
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
        <Link
          to={`/property/${property._id}`}
          state={{ from: location.pathname + location.search }}
          onClick={handleViewDetails}
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={imageUrl}
            alt={property.title}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              if (e.currentTarget.src !== placeholderImg) {
                e.currentTarget.src = placeholderImg;
              }
            }}
          />
        </Link>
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
        <h3 className="property-title">
          <Link
            to={`/property/${property._id}`}
            state={{ from: location.pathname + location.search }}
            onClick={handleViewDetails}
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            {property.title}
          </Link>
        </h3>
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
            state={{ from: location.pathname + location.search }}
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
