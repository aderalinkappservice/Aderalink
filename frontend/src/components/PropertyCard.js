import { Link } from 'react-router-dom';
import { LuBookmark, LuBookmarkCheck } from 'react-icons/lu';
import { useI18n } from '../i18n';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../context/BookmarkContext';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import './PropertyCard.css';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect width="400" height="260" fill="%23f1f5f9"/><path d="M200 70 L280 140 H250 V200 H150 V140 H120 Z" fill="%23cbd5e1"/><circle cx="200" cy="115" r="12" fill="%2394a3b8"/><rect x="180" y="155" width="40" height="45" fill="%2394a3b8"/></svg>';

function PropertyCard({
  property,
  onViewDetails,
  onRequireLogin,
  showBookmark = true,
}) {
  const { t } = useI18n();
  const { user } = useAuth();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  if (!property) return null;

  const rawImage =
    property.images?.[0] || property.image || property.imageUrl || '';
  const imageUrl = normalizeImageUrl(rawImage) || PLACEHOLDER_IMAGE;
  const bookmarked = isBookmarked(property._id);

  // Do not show bookmark button on properties owned by the current user
  const isOwner = Boolean(
    user && (
      (property?.owner?._id && String(property.owner._id) === String(user._id)) ||
      (property?.owner && String(property.owner) === String(user._id))
    )
  );
  const canBookmark = showBookmark && !isOwner;
  const isMarked = canBookmark && bookmarked;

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

  return (
    <article className={`property-card ${isMarked ? 'is-bookmarked' : ''}`}>
      <div className="property-image">
        <img
          src={imageUrl}
          alt={property.title}
          onError={(e) => {
            if (e.currentTarget.src === PLACEHOLDER_IMAGE) return;
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
        />
        <div className="property-badges">
          <span
            className={`property-badge ${
              property.isAvailable !== false ? 'available' : 'unavailable'
            }`}
          >
            {property.isAvailable !== false ? t('Available') : t('Unavailable')}
          </span>
          {isMarked && (
            <span className="property-badge bookmarked-tag">
              ★ {t('Saved')}
            </span>
          )}
        </div>
        {canBookmark && (
          <button
            type="button"
            className={`property-bookmark-btn ${isMarked ? 'is-bookmarked' : ''}`}
            onClick={handleBookmarkClick}
            aria-label={isMarked ? t('Remove bookmark') : t('Bookmark property')}
            title={isMarked ? t('Remove bookmark') : t('Bookmark property')}
          >
            {isMarked ? <LuBookmarkCheck size={18} /> : <LuBookmark size={18} />}
          </button>
        )}
      </div>

      <div className="property-content">
        <h3 className="property-title">{property.title}</h3>
        <p className="property-location">{property.location}</p>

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
