import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import MapPicker from '../components/MapPicker';
import './PropertyDetails.css';

function PropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useI18n();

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
        <Link className="secondary-btn" to="/">
          {t('Back to listings')}
        </Link>
      </section>
    );
  }

  if (!property) {
    return (
      <section className="property-details">
        <p>{t('Property not found.')}</p>
        <Link className="secondary-btn" to="/">
          {t('Back to listings')}
        </Link>
      </section>
    );
  }

  const imageUrl =
    property.images?.[0] || property.image || property.imageUrl || '';

  return (
    <section className="property-details">
      <div className="property-details-header">
        <div>
          <Link className="back-link" to="/">
            {t('Back to listings')}
          </Link>
          <h2>{property.title}</h2>
          <p className="property-location">{property.location}</p>
        </div>
        <div className="price-pill">
          {property.price ? property.price.toLocaleString() : '0'} ETB / month
        </div>
      </div>

      <div className="property-details-grid">
        <div className="property-image-panel">
          {imageUrl ? (
            <img src={imageUrl} alt={property.title} />
          ) : (
            <div className="property-image-placeholder">{t('No image')}</div>
          )}
          <div className="property-meta">
            <span>
              {t('Status')}: {property.isAvailable ? t('Available') : t('Unavailable')}
            </span>
            {property.owner && (
              <span>
                {t('Listed by')} {property.owner.name} ({property.owner.email}
                {property.owner.phone ? ` • ${property.owner.phone}` : ''})
              </span>
            )}
          </div>
        </div>

        <div className="property-info-panel">
          <h3>{t('Description')}</h3>
          <p>{property.description}</p>
          <h3>{t('Map Preview')}</h3>
          {property.coordinates ? (
            <MapPicker value={property.coordinates} readOnly height={320} />
          ) : (
            <p className="property-details-muted">
              {t('No coordinates available for this listing.')}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default PropertyDetails;
