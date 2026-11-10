import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import locationOptions, { regionalLocations } from '../constants/locationOptions';
import MapLocationModal from '../components/MapLocationModal';
import Modal from '../components/Modal';
import MultiImageUploader from '../components/MultiImageUploader';
import BackToListings from '../components/BackToListings';
import './Dashboard.css';

function PropertyEditor({ property, token, onCancel, onSaved }) {
  const [title, setTitle] = useState(property?.title || '');
  const [description, setDescription] = useState(property?.description || '');
  const [location, setLocation] = useState(property?.location || '');
  const [isCustomLocation, setIsCustomLocation] = useState(false);
  const [customLocationText, setCustomLocationText] = useState('');
  const [category, setCategory] = useState(property?.category || 'Homes');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState('');
  const [coordinates, setCoordinates] = useState(
    property?.coordinates || null
  );
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [price, setPrice] = useState(
    property?.price !== undefined ? String(property.price) : ''
  );
  const [images, setImages] = useState(
    Array.isArray(property?.images) ? property.images : property?.image ? [property.image] : []
  );
  const [isAvailable, setIsAvailable] = useState(
    property?.isAvailable ?? true
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { t, language } = useI18n();

  useEffect(() => {
    setTitle(property?.title || '');
    setDescription(property?.description || '');
    const initialLoc = property?.location || '';
    if (initialLoc) {
      if (locationOptions.includes(initialLoc)) {
        setLocation(initialLoc);
        setIsCustomLocation(false);
        setCustomLocationText('');
      } else {
        setLocation(initialLoc);
        setIsCustomLocation(true);
        setCustomLocationText(initialLoc);
      }
    } else {
      setLocation('');
      setIsCustomLocation(false);
      setCustomLocationText('');
    }
    setCoordinates(property?.coordinates || null);
    const initialCat = property?.category || 'Homes';
    if (['Homes', 'Warehouse', 'Cars', 'Land', 'Commercial'].includes(initialCat)) {
      setCategory(initialCat);
      setIsCustomCategory(false);
      setCustomCategoryText('');
    } else if (initialCat) {
      setCategory(initialCat);
      setIsCustomCategory(true);
      setCustomCategoryText(initialCat);
    } else {
      setCategory('Homes');
      setIsCustomCategory(false);
      setCustomCategoryText('');
    }
    setPrice(property?.price !== undefined ? String(property.price) : '');
    const currentImages = Array.isArray(property?.images)
      ? property.images
      : property?.image
      ? [property.image]
      : [];
    setImages(currentImages);
    setIsAvailable(property?.isAvailable ?? true);
  }, [property]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      const effectiveCategory = isCustomCategory
        ? customCategoryText.trim() || 'Other'
        : category || 'Homes';

      const payload = {
        title: title.trim() || undefined,
        description: description.trim() || undefined,
        location: location.trim() || undefined,
        category: effectiveCategory,
        coordinates: coordinates || undefined,
        price: price !== '' ? Number(price) : undefined,
        images: images.slice(0, 5),
        isAvailable,
      };

      Object.keys(payload).forEach((key) => {
        if (payload[key] === undefined) delete payload[key];
      });

      await apiFetch(`/properties/${property._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (onSaved) onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="property-edit-form" onSubmit={handleSubmit}>
      <div className="property-edit-grid">
        <label>
          {t('Title')}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <label>
          {t('Location')}
          <select
            value={isCustomLocation ? 'Other' : location}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'Other') {
                setIsCustomLocation(true);
                setLocation(customLocationText.trim());
              } else {
                setIsCustomLocation(false);
                setLocation(val);
              }
            }}
          >
            <option value="" disabled>
              {t('Select Location')}
            </option>
            {regionalLocations.map((group) => (
              <optgroup
                key={group.regionAm}
                label={language === 'en' ? group.regionEn : group.regionAm}
              >
                {group.cities.map((city) => (
                  <option key={city.am} value={city.am}>
                    {language === 'en' ? city.en : city.am}
                  </option>
                ))}
              </optgroup>
            ))}
            <option value="Other">✨ {t('Other')}</option>
          </select>
          {isCustomLocation && (
            <input
              type="text"
              value={customLocationText}
              onChange={(e) => {
                const val = e.target.value;
                setCustomLocationText(val);
                setLocation(val);
              }}
              placeholder={t('Enter city or town name')}
              required
              style={{ marginTop: '8px' }}
              autoFocus
            />
          )}
        </label>

        <label>
          {t('Category')}
          <select
            value={isCustomCategory ? 'Other' : category}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'Other') {
                setIsCustomCategory(true);
                setCategory(customCategoryText.trim() || 'Other');
              } else {
                setIsCustomCategory(false);
                setCategory(val);
              }
            }}
          >
            <option value="Homes">{t('Homes')}</option>
            <option value="Warehouse">{t('Warehouse')}</option>
            <option value="Cars">{t('Cars')}</option>
            <option value="Land">{t('Land & Plots')}</option>
            <option value="Commercial">{t('Commercial & Shops')}</option>
            <option value="Other">✨ {t('Other (Write your own)')}</option>
          </select>
          {isCustomCategory && (
            <input
              type="text"
              value={customCategoryText}
              onChange={(e) => {
                const val = e.target.value;
                setCustomCategoryText(val);
                setCategory(val);
              }}
              placeholder={t('Write custom category name...')}
              style={{ marginTop: '8px' }}
              required
            />
          )}
        </label>

        <label>
          {t('Monthly Price')}
          <input
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            min="0"
            step="1"
            value={price}
            onChange={(e) =>
              setPrice(e.target.value.replace(/[^\d]/g, ''))
            }
          />
        </label>

        <label className="property-edit-toggle">
          <span>{t('Available')}</span>
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
          />
        </label>

        <label className="property-map-field">
          <span>{t('Map Location')}</span>
          <div className="map-action-row">
            <button
              type="button"
              className="secondary-btn map-modal-trigger"
              onClick={() => setIsMapOpen(true)}
            >
              {coordinates ? t('Edit Map Location') : t('Pick Location on Map')}
            </button>
          </div>
        </label>

        <MapLocationModal
          open={isMapOpen}
          onClose={() => setIsMapOpen(false)}
          title="Select Property Location"
          value={coordinates}
          onSave={setCoordinates}
          onError={setError}
        />

        <div className="property-full-width">
          <MultiImageUploader
            images={images}
            onChange={setImages}
            token={token}
          />
        </div>

        <label className="property-full-width">
          {t('Description')}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder={t('Add description...')}
          />
        </label>
      </div>

      {error && <p className="property-edit-error">{error}</p>}

      <div className="property-edit-actions">
        <button type="button" className="secondary-btn" onClick={onCancel}>
          {t('Cancel')}
        </button>
        <button type="submit" className="primary-btn save-changes-btn" disabled={isSaving}>
          {isSaving ? t('Saving...') : t('Save Changes')}
        </button>
      </div>
    </form>
  );
}

function Dashboard({ token }) {
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProperty, setEditingProperty] = useState(null);
  const [propertyToDelete, setPropertyToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const { t } = useI18n();

  const loadMyProperties = useCallback(async () => {
    setIsLoading(true);
    try {
      setError('');
      const data = await apiFetch('/properties/my', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProperties(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  const confirmDelete = async () => {
    if (!propertyToDelete) return;

    setDeletingId(propertyToDelete._id);
    setError('');

    try {
      await apiFetch(`/properties/${propertyToDelete._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setPropertyToDelete(null);
      await loadMyProperties();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    loadMyProperties();
  }, [loadMyProperties]);

  return (
    <section className="dashboard-page">
      <BackToListings />
      <div className="dashboard-header">
        <h2>{t('My Properties')}</h2>
        <Link to="/create-listing" className="primary-btn">
          {t('Create Listing')}
        </Link>
      </div>

      <section className="dashboard-section">
        <h3>{t('Your Listings')}</h3>

        {error ? (
          <div className="properties-error-state">
            <p className="properties-error-msg">{error}</p>
            <button
              type="button"
              className="primary-btn retry-btn"
              onClick={loadMyProperties}
            >
              {t('Try Again')}
            </button>
          </div>
        ) : isLoading ? (
          <div className="dashboard-loading-state">
            <div className="dashboard-loading-spinner" />
            <p>{t('Loading listings...')}</p>
          </div>
        ) : properties.length > 0 ? (
          <div className="dashboard-properties">
            {properties.map((property) => (
              <div key={property._id} className="property-manage-item">
                <PropertyCard property={property} showBookmark={false} />
                <div className="property-manage-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => setEditingProperty(property)}
                  >
                    {t('Edit Listing')}
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => setPropertyToDelete(property)}
                    disabled={deletingId === property._id}
                  >
                    {deletingId === property._id ? t('Deleting...') : t('Delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>{t('No listings yet.')}</p>
        )}
      </section>

      {/* Edit Listing Modal Popup */}
      <Modal
        open={Boolean(editingProperty)}
        onClose={() => setEditingProperty(null)}
        title={t('Edit Listing')}
        size="edit"
      >
        {editingProperty && (
          <PropertyEditor
            key={editingProperty._id}
            property={editingProperty}
            token={token}
            onCancel={() => setEditingProperty(null)}
            onSaved={async () => {
              await loadMyProperties();
              setEditingProperty(null);
            }}
          />
        )}
      </Modal>

      {/* Delete Listing Confirmation Modal Popup */}
      <Modal
        open={Boolean(propertyToDelete)}
        onClose={() => {
          if (!deletingId) setPropertyToDelete(null);
        }}
        title={t('Delete Property Listing')}
        size="compact"
      >
        {propertyToDelete && (
          <div className="delete-modal-content">
            <p className="delete-modal-warning">
              ⚠️ {t('Are you sure you want to delete')} <strong>"{propertyToDelete.title}"</strong>?
            </p>
            <p className="delete-modal-subtext">
              {t(
                'This listing, its photos, and saved bookmarks will be permanently removed. This action cannot be undone.'
              )}
            </p>
            <div className="delete-modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setPropertyToDelete(null)}
                disabled={Boolean(deletingId)}
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                className="danger-btn"
                onClick={confirmDelete}
                disabled={Boolean(deletingId)}
              >
                {deletingId ? t('Deleting...') : t('Delete Listing')}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}

export default Dashboard;
