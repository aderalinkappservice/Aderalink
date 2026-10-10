import { useEffect, useRef, useState } from 'react';
import { apiFetch, API_BASE_URL } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import locationOptions, { getLocationLabel } from '../constants/locationOptions';
import MapLocationModal from '../components/MapLocationModal';
import './PropertyForm.css';

const extractLocalPhone = (phoneValue) => {
  if (!phoneValue) return '';
  const digits = String(phoneValue).replace(/\D/g, '');
  if (digits.startsWith('251')) {
    return digits.slice(3, 12);
  }
  if (digits.length > 9) {
    return digits.slice(-9);
  }
  return digits;
};

function PropertyForm({ token, user, onPropertyCreated, heading = 'Add Property' }) {
  const { updateUser } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState(null);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [price, setPrice] = useState('');
  const [phone, setPhone] = useState(() => extractLocalPhone(user?.phone || ''));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const draftKey = user?._id ? `propertyFormDraft:${user._id}` : 'propertyFormDraft';
  const { t, language } = useI18n();

  useEffect(() => {
    if (user?.phone) {
      setPhone(extractLocalPhone(user.phone));
    }
  }, [user?.phone]);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  useEffect(() => {
    const raw = localStorage.getItem(draftKey);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw);
      if (draft.title !== undefined) setTitle(draft.title);
      if (draft.description !== undefined) setDescription(draft.description);
      if (draft.location !== undefined) setLocation(draft.location);
      if (draft.coordinates !== undefined) setCoordinates(draft.coordinates);
      if (draft.price !== undefined) setPrice(draft.price);
      if (draft.phone !== undefined && !user?.phone) setPhone(draft.phone);
      if (draft.uploadedImageUrl !== undefined) {
        setUploadedImageUrl(draft.uploadedImageUrl);
        setImagePreview(draft.uploadedImageUrl);
      }
    } catch {
      localStorage.removeItem(draftKey);
    }
  }, [draftKey, user?.phone]);

  useEffect(() => {
    const draft = {
      title,
      description,
      location,
      coordinates,
      price,
      phone,
      uploadedImageUrl,
    };
    localStorage.setItem(draftKey, JSON.stringify(draft));
  }, [title, description, location, coordinates, price, phone, uploadedImageUrl, draftKey]);

  const uploadImage = async (file) => {
    setIsUploading(true);
    setError('');
    setUploadedImageUrl('');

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
    if (file.size > 5 * 1024 * 1024) {
      setError(t('Image size must be less than 5MB.'));
      return;
    }

    setError('');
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
    if (price === '') {
      setError(t('Please add a price.'));
      return;
    }

    const cleanedPhone = phone.trim().replace(/\D/g, '');
    if (cleanedPhone.length !== 9) {
      setError(t('Phone number must be 9 digits.'));
      return;
    }
    const fullPhone = `+251${cleanedPhone}`;

    try {
      setError('');
      const payload = {
        title,
        description,
        location,
        coordinates,
        price: Number(price),
        phone: fullPhone,
        images: uploadedImageUrl ? [uploadedImageUrl] : [],
      };

      await apiFetch('/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (updateUser && user) {
        updateUser({ ...user, phone: fullPhone });
      }

      setTitle('');
      setDescription('');
      setLocation('');
      setCoordinates(null);
      setPrice('');
      if (!user?.phone) setPhone('');
      handleRemoveImage();
      localStorage.removeItem(draftKey);
      if (onPropertyCreated) onPropertyCreated();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="property-form-wrapper">
      <h3>{t(heading)}</h3>

      <form className="property-form" onSubmit={handleSubmit}>
        <label>
          {t('Title')} <span className="required-star">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>
          {t('Phone')} <span className="required-star">*</span>
        </label>
        <div className="phone-input">
          <span className="phone-prefix">+251</span>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))
            }
            placeholder={t('9-digit number')}
            required
          />
        </div>

        <label>
          {t('Location')} <span className="required-star">*</span>
        </label>
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        >
          <option value="" disabled>
            {t('Select Location')}
          </option>
          {locationOptions.map((locationOption) => (
            <option key={locationOption} value={locationOption}>
              {getLocationLabel(locationOption, language)}
            </option>
          ))}
        </select>

        <label>
          {t('Description')} <span className="required-star">*</span>
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <label>{t('Map Location')}</label>
        <div className="map-action-row">
          <button
            type="button"
            className="secondary-btn map-modal-trigger"
            onClick={() => setIsMapOpen(true)}
          >
            {coordinates ? t('Edit Map Location') : t('Pick Location on Map')}
          </button>
        </div>

        <MapLocationModal
          open={isMapOpen}
          onClose={() => setIsMapOpen(false)}
          title="Select Property Location"
          value={coordinates}
          onSave={setCoordinates}
          onError={setError}
        />

        <label>
          {t('Monthly Price')} <span className="required-star">*</span>
        </label>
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
          required
        />

        <label>{t('Property Image (optional)')}</label>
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
            onChange={(event) => handleFileSelected(event.target.files?.[0])}
          />
          {imagePreview ? (
            <div className="image-preview">
              <img src={imagePreview} alt="Selected property" />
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
          {imagePreview && (
            <button type="button" onClick={handleRemoveImage}>
              {t('Remove image')}
            </button>
          )}
        </div>

        {error && <p>{error}</p>}

        <button type="submit" disabled={isUploading}>
          {isUploading ? t('Uploading...') : t('Save Property')}
        </button>
      </form>
    </section>
  );
}

export default PropertyForm;
