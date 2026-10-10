import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { apiFetch, API_BASE_URL } from '../api';
import { useI18n } from '../i18n';
import locationOptions, { getLocationLabel } from '../constants/locationOptions';
import MapLocationModal from '../components/MapLocationModal';
import Modal from '../components/Modal';
import './Dashboard.css';

function PropertyEditor({ property, token, onCancel, onSaved }) {
  const [title, setTitle] = useState(property?.title || '');
  const [description, setDescription] = useState(property?.description || '');
  const [location, setLocation] = useState(property?.location || '');
  const [coordinates, setCoordinates] = useState(
    property?.coordinates || null
  );
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [price, setPrice] = useState(
    property?.price !== undefined ? String(property.price) : ''
  );
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState(
    property?.images?.[0] || ''
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [imageTouched, setImageTouched] = useState(false);
  const [isAvailable, setIsAvailable] = useState(
    property?.isAvailable ?? true
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);
  const { t, language } = useI18n();

  useEffect(() => {
    setTitle(property?.title || '');
    setDescription(property?.description || '');
    setLocation(property?.location || '');
    setCoordinates(property?.coordinates || null);
    setPrice(property?.price !== undefined ? String(property.price) : '');
    setImageFile(null);
    setImagePreview('');
    setUploadedImageUrl(property?.images?.[0] || '');
    setImageTouched(false);
    setIsAvailable(property?.isAvailable ?? true);
  }, [property]);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const uploadImage = async (file) => {
    setIsUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${API_BASE_URL}/properties/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'x-lang': localStorage.getItem('lang') === 'am' ? 'am' : 'en',
        },
        body: formData,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || t('Image upload failed. Please try again.'));
      }

      setUploadedImageUrl(data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelected = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError(t('Please select an image file.'));
      return;
    }

    setError('');
    setImageTouched(true);
    setImageFile(file);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    uploadImage(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    handleFileSelected(file);
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageTouched(true);
    setImageFile(null);
    setImagePreview('');
    setUploadedImageUrl('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isUploading) {
      setError(t('Please wait for the image upload to finish.'));
      return;
    }
    if (imageFile && !uploadedImageUrl) {
      setError(t('Image upload failed. Please try again.'));
      return;
    }
    setIsSaving(true);
    setError('');

    try {
      const payload = {
        title: title.trim() || undefined,
        description: description.trim() || undefined,
        location: location.trim() || undefined,
        coordinates: coordinates || undefined,
        price: price !== '' ? Number(price) : undefined,
        images: imageTouched
          ? uploadedImageUrl
            ? [uploadedImageUrl]
            : []
          : undefined,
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
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            <option value="" disabled>
              {t('Select Location')}
            </option>
            {!locationOptions.includes(location) && location ? (
              <option value={location}>{getLocationLabel(location, language)}</option>
            ) : null}
            {locationOptions.map((locationOption) => (
              <option key={locationOption} value={locationOption}>
                {getLocationLabel(locationOption, language)}
              </option>
            ))}
          </select>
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

        <label className="property-image-field">
          <span>{t('Property Image (optional)')}</span>
          <div
            className={`image-dropzone ${isDragging ? 'is-dragging' : ''}`}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              className="image-input"
              type="file"
              accept="image/*"
              onChange={(event) =>
                handleFileSelected(event.target.files?.[0])
              }
            />
            {imagePreview || uploadedImageUrl ? (
              <div className="image-preview">
                <img
                  src={imagePreview || uploadedImageUrl}
                  alt="Selected property"
                />
              </div>
            ) : (
              <div className="image-placeholder">
                <p>{t('Drag & drop an image here, or click to browse.')}</p>
                <span>{t('PNG, JPG up to 5MB')}</span>
              </div>
            )}
          </div>
          <div className="image-meta">
            {isUploading && <span>{t('Uploading...')}</span>}
            {!isUploading && uploadedImageUrl && <span>{t('Uploaded')}</span>}
            {(imagePreview || uploadedImageUrl) && (
              <button type="button" onClick={handleRemoveImage}>
                {t('Remove image')}
              </button>
            )}
          </div>
        </label>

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
  const [error, setError] = useState('');
  const [editingProperty, setEditingProperty] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const { t } = useI18n();

  const loadMyProperties = useCallback(async () => {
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
    }
  }, [token]);

  const handleDelete = async (propertyId) => {
    const confirmed = window.confirm(
      t('Delete this property? This action cannot be undone.')
    );
    if (!confirmed) return;

    setDeletingId(propertyId);
    setError('');

    try {
      await apiFetch(`/properties/${propertyId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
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
      <div className="dashboard-header">
        <h2>{t('My Properties')}</h2>
        <Link to="/create-listing" className="primary-btn">
          {t('Create Listing')}
        </Link>
      </div>

      <section className="dashboard-section">
        <h3>{t('Your Listings')}</h3>

        {error ? (
          <p>{error}</p>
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
                    onClick={() => handleDelete(property._id)}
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
    </section>
  );
}

export default Dashboard;
