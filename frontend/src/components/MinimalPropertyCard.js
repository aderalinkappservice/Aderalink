import { Link, useLocation } from 'react-router-dom';
import { LuBookmark, LuBookmarkCheck } from 'react-icons/lu';
import { useI18n } from '../i18n';
import { useBookmarks } from '../context/BookmarkContext';
import { getLocationLabel } from '../constants/locationOptions';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import getPropertyPlaceholder from '../utils/propertyPlaceholders';
import './MinimalPropertyCard.css';

function MinimalPropertyCard({ property, onRequireLogin, onViewDetails }) {
  const { t, language } = useI18n();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const location = useLocation();

  if (!property) return null;

  const placeholderImg = getPropertyPlaceholder(property.category, property.title);
  const rawImage =
    property.images?.[0] || property.image || property.imageUrl || '';
  const imageUrl = normalizeImageUrl(rawImage) || placeholderImg;
  const bookmarked = isBookmarked(property._id);

  const handleCardClick = (e) => {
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

  const locationText = getLocationLabel(property.location, language);

  return (
    <article className="minimal-property-card">
      <Link
        to={`/property/${property._id}`}
        state={{ from: location.pathname + location.search }}
        className="minimal-card-link"
        onClick={handleCardClick}
      >
        <div className="minimal-card-media">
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
          <button
            type="button"
            className={`minimal-bookmark-btn ${bookmarked ? 'is-bookmarked' : ''}`}
            onClick={handleBookmarkClick}
            aria-label={bookmarked ? t('Remove bookmark') : t('Bookmark property')}
            title={bookmarked ? t('Remove bookmark') : t('Bookmark property')}
          >
            {bookmarked ? (
              <LuBookmarkCheck size={18} />
            ) : (
              <LuBookmark size={18} />
            )}
          </button>
        </div>

        <div className="minimal-card-info">
          <h4 className="minimal-card-title" title={property.title}>
            {property.title}
          </h4>
          {locationText && (
            <p className="minimal-card-location">{locationText}</p>
          )}
          <p className="minimal-card-price">
            <span className="minimal-price-value">
              {property.price ? Number(property.price).toLocaleString() : '0'} ETB
            </span>
            <span className="minimal-price-unit"> / {t('month')}</span>
          </p>
        </div>
      </Link>
    </article>
  );
}

export default MinimalPropertyCard;
