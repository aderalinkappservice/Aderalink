import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuMapPin, LuCheck } from 'react-icons/lu';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import LocationSetter from '../components/LocationSetter';
import LuxurySelect from '../components/LuxurySelect';
import MapLocationModal from '../components/MapLocationModal';
import MultiImageUploader from '../components/MultiImageUploader';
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

const STANDARD_CATEGORIES = ['Homes', 'Warehouse', 'Cars', 'Land', 'Commercial'];

function PropertyForm({ token, user, onPropertyCreated, heading = 'Add Property' }) {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [locationDetails, setLocationDetails] = useState(null);
  const [category, setCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState('');
  const [coordinates, setCoordinates] = useState(null);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [price, setPrice] = useState('');
  const [phone, setPhone] = useState(() => extractLocalPhone(user?.phone || ''));
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const draftKey = user?._id ? `propertyFormDraft:${user._id}` : 'propertyFormDraft';
  const { t } = useI18n();

  const handleLocationChange = useCallback((locObj) => {
    setLocation(locObj?.formatted || '');
    setLocationDetails(locObj);
  }, []);

  useEffect(() => {
    if (user?.phone) {
      setPhone(extractLocalPhone(user.phone));
    }
  }, [user?.phone]);

  useEffect(() => {
    const raw = localStorage.getItem(draftKey);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw);
      if (draft.title !== undefined) setTitle(draft.title);
      if (draft.description !== undefined) setDescription(draft.description);
      if (draft.location !== undefined) setLocation(draft.location);
      if (draft.locationDetails !== undefined) setLocationDetails(draft.locationDetails);
      if (draft.category !== undefined) {
        const savedCat = draft.category;
        if (savedCat === '' || savedCat === 'unselected') {
          setCategory('');
          setIsCustomCategory(false);
          setCustomCategoryText('');
        } else if (STANDARD_CATEGORIES.includes(savedCat)) {
          setCategory(savedCat);
          setIsCustomCategory(false);
          setCustomCategoryText('');
        } else if (savedCat) {
          setCategory(savedCat);
          setIsCustomCategory(true);
          setCustomCategoryText(savedCat);
        }
      }
      if (draft.coordinates !== undefined) setCoordinates(draft.coordinates);
      if (draft.price !== undefined) setPrice(draft.price);
      if (draft.phone !== undefined && !user?.phone) setPhone(draft.phone);
      if (Array.isArray(draft.images)) {
        setImages(draft.images);
      } else if (draft.uploadedImageUrl) {
        setImages([draft.uploadedImageUrl]);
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
      locationDetails,
      category: isCustomCategory ? customCategoryText : category,
      coordinates,
      price,
      phone,
      images,
    };
    localStorage.setItem(draftKey, JSON.stringify(draft));
  }, [title, description, location, locationDetails, category, isCustomCategory, customCategoryText, coordinates, price, phone, images, draftKey]);

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      if (!location) {
        setError(t('Please select a location for this listing.'));
        return;
      }
      if (!category || category === 'unselected') {
        setError(t('Please select a category for this listing.'));
        return;
      }
      const effectiveCategory = isCustomCategory
        ? customCategoryText.trim() || 'Other'
        : category;

      const payload = {
        title,
        description,
        location,
        locationDetails: locationDetails || undefined,
        category: effectiveCategory,
        coordinates,
        price: Number(price),
        phone: fullPhone,
        images: images.slice(0, 5),
      };

      await apiFetch('/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const currentRoles = Array.isArray(user?.role) ? user.role : (user?.role ? [user.role] : []);
      const updatedRoles = currentRoles.includes('landlord') ? currentRoles : [...currentRoles, 'landlord'];
      if (updateUser && user) {
        updateUser({ ...user, phone: fullPhone, role: updatedRoles });
      }

      setTitle('');
      setDescription('');
      setLocation('');
      setCategory('');
      setIsCustomCategory(false);
      setCustomCategoryText('');
      setCoordinates(null);
      setPrice('');
      if (!user?.phone) setPhone('');
      setImages([]);
      localStorage.removeItem(draftKey);
      if (onPropertyCreated) {
        onPropertyCreated();
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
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

        <div className="property-location-field" id="location">
          <label className="property-field-header-label">
            <span>{t('Property Location')}</span>
            <span className="required-star">*</span>
          </label>
          <p className="property-field-hint">
            {t(
              'Select Region, City/Town, Neighborhood (ሰፈር), and Village (መንደር) for your listing.'
            )}
          </p>
          <LocationSetter
            value={locationDetails || location}
            onChange={handleLocationChange}
            showSummary={true}
          />

          <div className="property-map-section">
            <div className="map-action-row">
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

        <div className="property-category-field">
          <label className="property-category-label" htmlFor="property-category-select">
            <span>{t('Category')}</span>
            <span className="required-star">*</span>
          </label>
          <LuxurySelect
            id="property-category-select"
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
        </div>

        {isCustomCategory && (
          <div style={{ marginTop: '8px' }}>
            <input
              type="text"
              value={customCategoryText}
              onChange={(e) => {
                const val = e.target.value;
                setCustomCategoryText(val);
                setCategory(val);
              }}
              placeholder={t('Write custom category name...')}
              required
              autoFocus
            />
          </div>
        )}

        <label>
          {t('Description')} <span className="required-star">*</span>
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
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

        <MultiImageUploader
          images={images}
          onChange={setImages}
          token={token}
        />

        {error && <p>{error}</p>}

        <button type="submit">
          {t('Save Property')}
        </button>
      </form>
    </section>
  );
}

export default PropertyForm;
