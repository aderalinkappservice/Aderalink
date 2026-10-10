import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import './PropertyCard.css';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect width="400" height="260" fill="%23f1f5f9"/><path d="M200 70 L280 140 H250 V200 H150 V140 H120 Z" fill="%23cbd5e1"/><circle cx="200" cy="115" r="12" fill="%2394a3b8"/><rect x="180" y="155" width="40" height="45" fill="%2394a3b8"/></svg>';

function PropertyCard({ property, onViewDetails }) {
  const { t } = useI18n();
  if (!property) return null;

  const rawImage =
    property.images?.[0] || property.image || property.imageUrl || '';
  const imageUrl = normalizeImageUrl(rawImage) || PLACEHOLDER_IMAGE;

  const handleViewDetails = (e) => {
    if (onViewDetails) {
      e.preventDefault();
      onViewDetails(property);
    }
  };

  return (
    <article className="property-card">
      <div className="property-image">
        <img
          src={imageUrl}
          alt={property.title}
          onError={(e) => {
            if (e.currentTarget.src === PLACEHOLDER_IMAGE) return;
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
        />
        <span
          className={`property-badge ${
            property.isAvailable !== false ? 'available' : 'unavailable'
          }`}
        >
          {property.isAvailable !== false ? t('Available') : t('Unavailable')}
        </span>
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
