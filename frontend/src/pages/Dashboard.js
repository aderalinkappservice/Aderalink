import { useCallback, useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LuMapPin, LuCheck, LuPlus } from 'react-icons/lu';
import PropertyCard from '../components/PropertyCard';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import LocationSetter from '../components/LocationSetter';
import LuxurySelect from '../components/LuxurySelect';
import MapLocationModal from '../components/MapLocationModal';
import Modal from '../components/Modal';
import MultiImageUploader from '../components/MultiImageUploader';
import BackToListings from '../components/BackToListings';
import './Dashboard.css';

function PropertyEditor({ property, token, onCancel, onSaved }) {
  const [title, setTitle] = useState(property?.title || '');
  const [description, setDescription] = useState(property?.description || '');
  const [location, setLocation] = useState(property?.location || '');
  const [locationDetails, setLocationDetails] = useState(property?.locationDetails || null);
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
  const { t } = useI18n();

  useEffect(() => {
    setTitle(property?.title || '');
    setDescription(property?.description || '');
    setLocation(property?.location || '');
    setLocationDetails(property?.locationDetails || null);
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
      if (!category || category === 'unselected') {
        setError(t('Please select a category for this listing.'));
        setIsSaving(false);
        return;
      }

      const effectiveCategory = isCustomCategory
        ? customCategoryText.trim() || 'Other'
        : category || 'Homes';

      const payload = {
        title: title.trim() || undefined,
        description: description.trim() || undefined,
        location: location.trim() || undefined,
        locationDetails: locationDetails || undefined,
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

  const categoryOptions = useMemo(
    () => [
      { value: '', label: `-- ${t('Unselected')} --` },
      { value: 'Homes', label: t('Homes') },
      { value: 'Warehouse', label: t('Warehouse') },
      { value: 'Cars', label: t('Cars') },
      { value: 'Land', label: t('Land & Plots') },
      { value: 'Commercial', label: t('Commercial & Shops') },
      { value: 'Other', label: `✨ ${t('Other (Write your own)')}` },
    ],
    [t]
  );

  return (
    <form className="property-edit-form" onSubmit={handleSubmit}>
      <div className="property-edit-grid">
        {/* Row 1, Col 1: Title */}
        <div className="property-edit-field">
          <label className="property-edit-field-label" htmlFor="property-edit-title">
            {t('Title')}
          </label>
          <input
            id="property-edit-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('Listing title...')}
            required
          />
        </div>

        {/* Row 1, Col 2: Category */}
        <div className="property-edit-field dashboard-category-field">
          <label className="property-edit-field-label" htmlFor="dashboard-category-select">
            {t('Category')}
          </label>
          <LuxurySelect
            id="dashboard-category-select"
            value={isCustomCategory ? 'Other' : category}
            placeholder={t('-- Unselected --')}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'Other') {
                setIsCustomCategory(true);
                setCategory(customCategoryText.trim() || 'Other');
              } else if (val === '' || val === 'unselected') {
                setIsCustomCategory(false);
                setCategory('');
              } else {
                setIsCustomCategory(false);
                setCategory(val);
              }
            }}
            options={categoryOptions}
            enableSearch={false}
          />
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
        </div>

        {/* Row 2: Property Location (Full Width) */}
        <div className="property-full-width dashboard-location-field">
          <label className="property-edit-field-label">
            {t('Property Location')}
          </label>
          <LocationSetter
            value={locationDetails || location}
            onChange={(locObj) => {
              setLocation(locObj.formatted || '');
              setLocationDetails(locObj);
            }}
            showSummary={true}
          />

          <div className="property-map-field" style={{ marginTop: '10px' }}>
            <div className="map-action-row" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="map-modal-trigger highlighted"
                onClick={() => setIsMapOpen(true)}
              >
                <LuMapPin size={17} className="map-btn-icon" />
                <span>{coordinates ? t('Edit Map Location') : t('Pick Location on Map')}</span>
              </button>
              {coordinates && (
                <span className="map-coords-badge">
                  <LuCheck size={14} />
                  {t('Location Pinned')}: {Number(coordinates.lat).toFixed(4)}, {Number(coordinates.lng).toFixed(4)}
                </span>
              )}
            </div>
          </div>
        </div>

        <MapLocationModal
          open={isMapOpen}
          onClose={() => setIsMapOpen(false)}
          title="Select Property Location"
          value={coordinates}
          onSave={setCoordinates}
          onError={setError}
        />

        {/* Row 3, Col 1: Monthly Price */}
        <div className="property-edit-field">
          <label className="property-edit-field-label" htmlFor="property-edit-price">
            {t('Monthly Price')}
          </label>
          <input
            id="property-edit-price"
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            min="0"
            step="1"
            value={price}
            onChange={(e) =>
              setPrice(e.target.value.replace(/[^\d]/g, ''))
            }
            placeholder={t('Price in ETB...')}
          />
        </div>

        {/* Row 3, Col 2: Availability Status Toggle */}
        <div className="property-edit-field">
          <label className="property-edit-field-label">
            {t('Availability Status')}
          </label>
          <button
            type="button"
            role="switch"
            aria-checked={isAvailable}
            className={`property-edit-availability-btn ${isAvailable ? 'is-available' : 'is-unavailable'}`}
            onClick={() => setIsAvailable((prev) => !prev)}
          >
            <span className="property-edit-availability-indicator">
              <span className="availability-dot" />
              <span>{isAvailable ? t('Available') : t('Unavailable')}</span>
            </span>
            <div className="property-edit-switch-track">
              <span className="property-edit-switch-thumb" />
            </div>
          </button>
        </div>

        {/* Row 4: Photos (Full Width) */}
        <div className="property-full-width">
          <MultiImageUploader
            images={images}
            onChange={setImages}
            token={token}
          />
        </div>

        {/* Row 5: Description (Full Width) */}
        <div className="property-full-width property-edit-field">
          <label className="property-edit-field-label" htmlFor="property-edit-description">
            {t('Description')}
          </label>
          <textarea
            id="property-edit-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder={t('Add description...')}
          />
        </div>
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
  const { user, updateUser } = useAuth();
  const [properties, setProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProperty, setEditingProperty] = useState(null);
  const [propertyToDelete, setPropertyToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const { t } = useI18n();

  const handleToggleAvailability = async (property) => {
    const nextStatus = property.isAvailable === false ? true : false;
    setTogglingId(property._id);
    setError('');

    // Optimistic UI update
    setProperties((prev) =>
      prev.map((p) =>
        p._id === property._id ? { ...p, isAvailable: nextStatus } : p
      )
    );

    try {
      await apiFetch(`/properties/${property._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isAvailable: nextStatus }),
      });
    } catch (err) {
      // Revert if error
      setProperties((prev) =>
        prev.map((p) =>
          p._id === property._id ? { ...p, isAvailable: !nextStatus } : p
        )
      );
      setError(err.message || t('Failed to update availability'));
    } finally {
      setTogglingId(null);
    }
  };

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
      if (Array.isArray(data) && data.length > 0 && user && !user.role?.includes('landlord')) {
        const currentRoles = Array.isArray(user.role) ? user.role : (user.role ? [user.role] : []);
        if (updateUser) {
          updateUser({ ...user, role: [...currentRoles, 'landlord'] });
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [token, user, updateUser]);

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
      <BackToListings label={t('Back to Explore')} to="/" />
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
                <PropertyCard
                  property={property}
                  showBookmark={false}
                  showAvailabilityToggle={true}
                  onToggleAvailability={handleToggleAvailability}
                  isTogglingAvailability={togglingId === property._id}
                />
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

            {/* Add New Property Card (Matching platform screenshot) */}
            <Link
              to="/create-listing"
              className="property-add-card"
              aria-label={t('Add Property')}
              title={t('Add Property')}
            >
              <div className="property-add-card-inner">
                <LuPlus size={52} strokeWidth={1.8} className="property-add-icon" />
              </div>
            </Link>
          </div>
        ) : (
          <div className="dashboard-empty-state">
            <Link
              to="/create-listing"
              className="property-add-card is-empty-state"
              aria-label={t('Add Property')}
              title={t('Add Property')}
            >
              <div className="property-add-card-inner">
                <LuPlus size={52} strokeWidth={1.8} className="property-add-icon" />
              </div>
            </Link>
          </div>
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
