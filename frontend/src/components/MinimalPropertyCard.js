import { Link } from 'react-router-dom';
import { LuBookmark, LuBookmarkCheck } from 'react-icons/lu';
import { useI18n } from '../i18n';
import { useBookmarks } from '../context/BookmarkContext';
import { getLocationLabel } from '../constants/locationOptions';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import './MinimalPropertyCard.css';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280"><rect width="400" height="280" fill="%23f1f5f9"/><path d="M200 80 L270 145 H240 V205 H160 V145 H130 Z" fill="%23cbd5e1"/><circle cx="200" cy="120" r="10" fill="%2394a3b8"/><rect x="185" y="165" width="30" height="40" fill="%2394a3b8"/></svg>';

function MinimalPropertyCard({ property, onRequireLogin, onViewDetails }) {
  const { t, language } = useI18n();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  if (!property) return null;

  const rawImage =
    property.images?.[0] || property.image || property.imageUrl || '';
  const imageUrl = normalizeImageUrl(rawImage) || PLACEHOLDER_IMAGE;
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
              if (e.currentTarget.src === PLACEHOLDER_IMAGE) return;
              e.currentTarget.src = PLACEHOLDER_IMAGE;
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
